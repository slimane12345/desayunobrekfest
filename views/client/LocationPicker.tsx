import React, { useState } from 'react';
import { Navigation, X, MapPin } from 'lucide-react';
import { useStore } from '../../store';
import { Button } from '../../components/ui/UIComponents';

export const LocationPicker = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
    const { setUserAddress } = useStore();
    const [manualAddress, setManualAddress] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCurrentLocation = () => {
        setLoading(true);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const { latitude, longitude } = position.coords;
                    try {
                        // Attempt to reverse geocode using OpenStreetMap Nominatim API
                        // Note: In a high-traffic production app, you should use your own backend or a paid API key.
                        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
                        const data = await response.json();

                        if (data && data.address) {
                            const addr = data.address;
                            // Construct a readable address string
                            const parts = [
                                addr.road,
                                addr.suburb || addr.neighbourhood,
                                addr.city || addr.town || addr.state
                            ].filter(Boolean);

                            const shortAddr = parts.length > 0 ? parts.join(', ') : data.display_name.split(',').slice(0, 2).join(',');
                            setUserAddress(shortAddr);
                        } else {
                            setUserAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
                        }
                    } catch (e) {
                        console.error("Reverse geocoding failed", e);
                        setUserAddress(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
                    }
                    setLoading(false);
                    onClose();
                },
                (error) => {
                    console.error(error);
                    setLoading(false);
                    alert("Could not get location. Please enter manually.");
                }
            );
        } else {
            setLoading(false);
            alert("Geolocation is not supported by this browser.");
        }
    };

    const handleManualSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (manualAddress.trim()) {
            setUserAddress(manualAddress);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 duration-300">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-serif font-bold text-secondary">Select Location</h3>
                    <button onClick={onClose} className="p-2 hover:bg-stone-100 rounded-full transition-colors">
                        <X size={20} className="text-stone-400" />
                    </button>
                </div>

                <div className="space-y-4">
                    <button
                        onClick={handleCurrentLocation}
                        disabled={loading}
                        className="w-full flex items-center gap-4 p-4 bg-primary/5 border border-primary/20 rounded-xl text-primary hover:bg-primary/10 transition-colors"
                    >
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                            {loading ? <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" /> : <Navigation size={20} />}
                        </div>
                        <div className="text-left">
                            <p className="font-bold text-sm">Use Current Location</p>
                            <p className="text-xs opacity-80">Enable GPS for accurate delivery</p>
                        </div>
                    </button>

                    <div className="relative flex items-center gap-4 py-2">
                        <div className="h-px bg-stone-200 flex-1"></div>
                        <span className="text-xs text-stone-400 font-medium">OR ENTER MANUALLY</span>
                        <div className="h-px bg-stone-200 flex-1"></div>
                    </div>

                    <form onSubmit={handleManualSubmit} className="flex gap-2">
                        <div className="relative flex-1">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                            <input
                                type="text"
                                value={manualAddress}
                                onChange={(e) => setManualAddress(e.target.value)}
                                placeholder="Street name, Area..."
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                autoFocus
                            />
                        </div>
                        <Button type="submit" disabled={!manualAddress.trim()}>
                            Set
                        </Button>
                    </form>

                    <div className="pt-4">
                        <p className="text-xs text-stone-400 font-medium mb-3">SAVED ADDRESSES</p>
                        <div className="space-y-2">
                            {['Home - Maarif', 'Work - Technopark', 'Parents - California'].map((addr, i) => (
                                <button key={i} onClick={() => { setUserAddress(addr.split(' - ')[1]); onClose(); }} className="w-full flex items-center gap-3 p-3 hover:bg-stone-50 rounded-xl transition-colors text-left group">
                                    <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-400 group-hover:bg-white group-hover:shadow-sm transition-all">
                                        <MapPin size={14} />
                                    </div>
                                    <span className="text-sm text-stone-600 font-medium">{addr}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
