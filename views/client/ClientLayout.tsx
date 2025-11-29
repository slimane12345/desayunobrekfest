import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Link, useLocation, useParams } from 'react-router-dom';
import { Home, Search, ShoppingCart, Clock, User, ChevronLeft, MapPin, Plus, Minus, CheckCircle, X, UtensilsCrossed, Bike, Star, Phone } from 'lucide-react';
import { useStore } from '../../store';
import { cn, Card, Badge, Button } from '../../components/ui/UIComponents';
import { Product, Order, OrderStatus } from '../../types';
import { LocationPicker } from './LocationPicker';
import { RestaurantDetails } from './RestaurantDetails';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';
import { useTranslation } from 'react-i18next';

// --- COMPONENTS ---

const BottomNav = () => {
    const { cart } = useStore();
    const { t } = useTranslation();
    const location = useLocation();
    const isActive = (p: string) => location.pathname === p;

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 py-3 px-6 flex justify-between items-center z-50 md:max-w-md md:mx-auto md:bottom-4 md:rounded-full md:shadow-xl">
            <Link to="/client" className={cn("flex flex-col items-center gap-1", isActive('/client') ? "text-primary" : "text-stone-400")}>
                <Home size={24} />
                <span className="text-[10px] font-medium">{t('common.home')}</span>
            </Link>
            <Link to="/client/search" className={cn("flex flex-col items-center gap-1", isActive('/client/search') ? "text-primary" : "text-stone-400")}>
                <Search size={24} />
                <span className="text-[10px] font-medium">{t('common.search')}</span>
            </Link>
            <Link to="/client/cart" className={cn("relative flex flex-col items-center gap-1", isActive('/client/cart') ? "text-primary" : "text-stone-400")}>
                <div className="relative">
                    <ShoppingCart size={24} />
                    {cart.length > 0 && (
                        <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                            {cart.length}
                        </span>
                    )}
                </div>
                <span className="text-[10px] font-medium">{t('common.cart')}</span>
            </Link>
            <Link to="/client/orders" className={cn("flex flex-col items-center gap-1", isActive('/client/orders') ? "text-primary" : "text-stone-400")}>
                <Clock size={24} />
                <span className="text-[10px] font-medium">{t('common.orders')}</span>
            </Link>
            <Link to="/client/profile" className={cn("flex flex-col items-center gap-1", isActive('/client/profile') ? "text-primary" : "text-stone-400")}>
                <User size={24} />
                <span className="text-[10px] font-medium">{t('common.account')}</span>
            </Link>
        </div>
    );
};

// --- HOME VIEW ---
const ClientHome = () => {
    const { restaurants, products, categories, userAddress, banners, settings } = useStore();
    const { t } = useTranslation();
    const [activeCat, setActiveCat] = useState('all');
    const [isLocationPickerOpen, setIsLocationPickerOpen] = useState(false);

    const activeBanners = banners.filter(b => b.isActive).sort((a, b) => a.order - b.order);
    const topBanners = activeBanners.filter(b => !b.position || b.position === 'TOP');
    const middleBanners = activeBanners.filter(b => b.position === 'MIDDLE');

    // Filter products based on category and visibility
    const filteredProducts = products.filter(p => {
        const matchesCategory = activeCat === 'all' || p.category === activeCat;
        // Ensure we show visible products and not deleted ones
        const isVisible = p.isVisible !== false && !p.isDeleted;
        return matchesCategory && isVisible;
    });

    const displayCategories = [{ id: 'all', name: t('home.all') }, ...categories];

    return (
        <div className="pb-24">
            {/* Header */}
            <div className="bg-white p-6 pb-4 shadow-sm sticky top-0 z-10">
                {/* Top Row: Logo & User */}
                <div className="flex justify-between items-center mb-4">
                    <h1 className="font-serif text-3xl font-bold tracking-tight" style={{ color: settings.branding.primaryColor }}>
                        {settings.branding.logoText || 'Desayuno'}
                    </h1>

                    <Link to="/client/profile">
                        <div className="w-10 h-10 rounded-full bg-stone-50 flex items-center justify-center border border-stone-100 shadow-sm hover:bg-stone-100 transition-colors">
                            <User size={20} className="text-secondary" />
                        </div>
                    </Link>
                </div>

                {/* Address Bar */}
                <div
                    className="bg-stone-50 rounded-xl p-3 flex items-center gap-3 cursor-pointer border border-transparent hover:border-primary/20 transition-all mb-3"
                    onClick={() => setIsLocationPickerOpen(true)}
                >
                    <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-primary shadow-sm">
                        <MapPin size={16} />
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-[10px] text-stone-400 font-medium leading-none mb-1">{t('home.deliverTo')}</p>
                        <p className="font-bold text-secondary text-sm truncate leading-none">{userAddress}</p>
                    </div>
                    <ChevronLeft className="rotate-[-90deg] text-stone-300" size={16} />
                </div>

                {/* Search */}
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                    <input className="w-full bg-stone-50 border-none rounded-xl py-3 pl-10 pr-4 text-sm focus:ring-1 focus:ring-primary transition-shadow" placeholder={t('home.searchPlaceholder')} />
                </div>
            </div>

            <div className="p-6 space-y-8">
                {/* Dynamic Top Banners */}
                {topBanners.length > 0 ? (
                    <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar snap-x">
                        {topBanners.map(banner => (
                            <div key={banner.id} className="relative rounded-2xl overflow-hidden h-40 bg-stone-900 min-w-[300px] w-full snap-center shrink-0">
                                <img src={banner.image} className="w-full h-full object-cover opacity-60" onError={(e) => e.currentTarget.src = 'https://placehold.co/800x400?text=Banner'} />
                                <div className="absolute inset-0 flex flex-col justify-center px-6">
                                    <h2 className="text-white font-serif text-2xl font-bold drop-shadow-md">{banner.title}</h2>
                                    {banner.link && (
                                        <Link to={banner.link} className="mt-2 text-xs font-bold bg-white text-secondary px-3 py-1.5 rounded-full w-fit hover:bg-primary hover:text-white transition-colors">
                                            Order Now
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    /* Fallback if no banners */
                    <div className="relative rounded-2xl overflow-hidden h-40 bg-stone-900">
                        <img src="https://picsum.photos/800/400?random=88" className="w-full h-full object-cover opacity-60" />
                        <div className="absolute inset-0 flex flex-col justify-center px-6">
                            <Badge variant="warning" className="w-fit mb-2">Welcome</Badge>
                            <h2 className="font-serif text-2xl font-bold" style={{ color: settings.branding.logoColor || '#FFFFFF' }}>
                                {settings.branding.logoText || 'Desayuno'}
                            </h2>
                            <p className="text-white/80 text-sm">Best Moroccan Breakfast</p>
                        </div>
                    </div>
                )}

                {/* Categories */}
                <div>
                    <h3 className="font-bold text-lg mb-4 text-secondary">Categories</h3>
                    <div className="flex gap-3 overflow-x-auto pb-2 -mx-6 px-6 no-scrollbar">
                        {displayCategories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setActiveCat(cat.id)}
                                className={cn(
                                    "whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors flex-shrink-0",
                                    activeCat === cat.id ? "bg-primary text-white shadow-md" : "bg-white border border-stone-200 text-stone-600"
                                )}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Products Grid */}
                <div>
                    <h3 className="font-bold text-lg mb-4 text-secondary">
                        {activeCat === 'all' ? 'Our Menu' : (categories.find(c => c.id === activeCat)?.name || 'Menu')}
                    </h3>
                    <div className="grid grid-cols-2 gap-4">
                        {filteredProducts.map(p => (
                            <Link to={`/client/product/${p.id}`} key={p.id}>
                                <div className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden h-full flex flex-col hover:shadow-md transition-shadow">
                                    <div className="h-32 bg-stone-100 relative">
                                        <img src={p.image} className="w-full h-full object-cover" alt={p.name} onError={(e) => e.currentTarget.src = 'https://placehold.co/400x300?text=No+Image'} />
                                        {(!p.inStock || (p.stockCount !== undefined && p.stockCount <= 0)) && (
                                            <div className="absolute inset-0 bg-white/70 flex items-center justify-center text-xs font-bold text-stone-500">OUT OF STOCK</div>
                                        )}
                                        {p.isPopular && (
                                            <div className="absolute top-2 right-2 bg-primary text-white text-[10px] font-bold px-2 py-1 rounded-full">
                                                POPULAR
                                            </div>
                                        )}
                                    </div>
                                    <div className="p-3 flex flex-col flex-1">
                                        <h4 className="font-bold text-sm text-secondary line-clamp-1">{p.name}</h4>
                                        <p className="text-xs text-stone-400 mt-1 line-clamp-1">{categories.find(c => c.id === p.category)?.name}</p>
                                        <div className="mt-auto pt-2 flex justify-between items-center">
                                            <span className="font-bold text-primary">{p.price} DH</span>
                                            <div className="w-6 h-6 rounded-full bg-stone-100 flex items-center justify-center text-primary font-bold shadow-sm hover:bg-primary hover:text-white transition-colors">+</div>
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        ))}
                        {filteredProducts.length === 0 && (
                            <div className="col-span-2 text-center py-10 bg-stone-50 rounded-xl border border-dashed border-stone-200">
                                <p className="text-stone-400 text-sm">No products found in this category.</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Middle Banners */}
                {middleBanners.length > 0 && (
                    <div className="flex gap-4 overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar snap-x">
                        {middleBanners.map(banner => (
                            <div key={banner.id} className="relative rounded-2xl overflow-hidden h-32 bg-stone-900 min-w-[280px] w-full snap-center shrink-0">
                                <img src={banner.image} className="w-full h-full object-cover opacity-60" onError={(e) => e.currentTarget.src = 'https://placehold.co/800x300?text=Promo'} />
                                <div className="absolute inset-0 flex flex-col justify-center px-6">
                                    <h2 className="text-white font-serif text-xl font-bold drop-shadow-md">{banner.title}</h2>
                                    {banner.link && (
                                        <Link to={banner.link} className="mt-2 text-[10px] font-bold bg-white text-secondary px-3 py-1 rounded-full w-fit hover:bg-primary hover:text-white transition-colors">
                                            Check it out
                                        </Link>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Restaurants */}
                {activeCat === 'all' && (
                    <div>
                        <h3 className="font-bold text-lg mb-4 text-secondary">Featured Restaurants</h3>
                        <div className="space-y-4">
                            {restaurants.map(r => (
                                <Link to={`/client/restaurant/${r.id}`} key={r.id}>
                                    <div className="bg-white rounded-xl shadow-sm border border-stone-100 overflow-hidden hover:shadow-md transition-shadow">
                                        <div className="h-32 bg-stone-100 relative">
                                            <img src={r.image} className="w-full h-full object-cover" alt={r.name} onError={(e) => e.currentTarget.src = 'https://placehold.co/400x300?text=Restaurant'} />
                                            <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-lg flex items-center gap-1 text-xs font-bold shadow-sm">
                                                <span className="text-yellow-500">★</span> {r.rating}
                                            </div>
                                        </div>
                                        <div className="p-3">
                                            <h4 className="font-bold text-secondary">{r.name}</h4>
                                            <p className="text-xs text-stone-400 mt-1 line-clamp-1">{r.description}</p>
                                            <div className="flex items-center gap-3 mt-3 text-xs text-stone-500">
                                                <div className="flex items-center gap-1">
                                                    <Clock size={12} /> {r.deliveryTime} min
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    <MapPin size={12} /> {r.address?.split(',')[0] || r.address || 'N/A'}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                            {restaurants.length === 0 && (
                                <p className="text-stone-400 text-sm italic">No restaurants available.</p>
                            )}
                        </div>
                    </div>
                )}
            </div>
            <LocationPicker isOpen={isLocationPickerOpen} onClose={() => setIsLocationPickerOpen(false)} />
        </div>
    );
};

// --- PRODUCT DETAILS ---
const ProductDetails = () => {
    const { id } = useParams<{ id: string }>();
    const { products, addToCart } = useStore();
    const navigate = useNavigate();
    const product = products.find(p => p.id === id);
    const [qty, setQty] = useState(1);
    const [selectedOptions, setSelectedOptions] = useState<Record<string, string[]>>({});

    // Initialize default selections for required single-select groups
    useEffect(() => {
        if (product?.variantGroups) {
            const defaults: Record<string, string[]> = {};
            product.variantGroups.forEach(g => {
                if (g.required && !g.allowMultiple && g.options.length > 0) {
                    defaults[g.id] = [g.options[0].name];
                }
            });
            setSelectedOptions(defaults);
        }
    }, [product]);

    if (!product) return <div className="flex h-screen items-center justify-center text-stone-400">Product not found</div>;

    const handleOptionSelect = (groupId: string, optionName: string, isMulti: boolean) => {
        setSelectedOptions(prev => {
            const current = prev[groupId] || [];
            if (isMulti) {
                if (current.includes(optionName)) {
                    return { ...prev, [groupId]: current.filter(o => o !== optionName) };
                } else {
                    return { ...prev, [groupId]: [...current, optionName] };
                }
            } else {
                return { ...prev, [groupId]: [optionName] };
            }
        });
    };

    const calculateTotal = () => {
        let total = product.price;
        product.variantGroups?.forEach(g => {
            const selected = selectedOptions[g.id] || [];
            selected.forEach(optName => {
                const opt = g.options.find(o => o.name === optName);
                if (opt) total += opt.price;
            });
        });
        return total * qty;
    };

    const handleAdd = () => {
        // Validation
        const groups = product.variantGroups || [];
        const missingRequired = groups.filter(g => g.required && (!selectedOptions[g.id] || (selectedOptions[g.id] || []).length === 0));

        if (missingRequired.length > 0) {
            alert(`Please make a selection for: ${missingRequired.map(g => g.name).join(', ')} `);
            return;
        }

        // Create a custom product object with the selected options embedded in the name or description for the cart
        // For simplicity in this demo, we'll append options to the name
        let optionsString = '';
        Object.entries(selectedOptions).forEach(([gId, opts]: [string, string[]]) => {
            if (opts.length > 0) {
                optionsString += ` [${opts.join(', ')}]`;
            }
        });

        addToCart({ ...product, name: product.name + optionsString, price: calculateTotal() / qty }, qty);
        navigate('/client/cart');
    };

    const isOutOfStock = !product.inStock || (product.stockCount !== undefined && product.stockCount <= 0);

    return (
        <div className="min-h-screen bg-white pb-24 relative">
            <button onClick={() => navigate(-1)} className="absolute top-4 left-4 z-10 w-10 h-10 bg-white/80 backdrop-blur rounded-full flex items-center justify-center shadow-sm">
                <ChevronLeft size={24} />
            </button>
            <div className="h-72 w-full bg-stone-200">
                <img src={product.image} className="w-full h-full object-cover" onError={(e) => e.currentTarget.src = 'https://placehold.co/800x600?text=No+Image'} />
            </div>
            <div className="p-6 -mt-6 bg-white rounded-t-3xl relative z-0">
                <div className="w-12 h-1 bg-stone-200 rounded-full mx-auto mb-6"></div>
                <div className="flex justify-between items-start mb-2">
                    <h1 className="text-2xl font-serif font-bold text-secondary max-w-[70%]">{product.name}</h1>
                    <span className="text-2xl font-bold text-primary">{product.price} DH</span>
                </div>
                <p className="text-stone-500 leading-relaxed mb-8">{product.description}</p>

                {/* Variant Groups */}
                {product.variantGroups?.map(group => (
                    <div key={group.id} className="mb-8 border-b border-stone-100 pb-6 last:border-0">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="font-bold text-secondary">{group.name}</h3>
                            {group.required ? (
                                <span className="text-[10px] font-bold bg-stone-100 text-stone-500 px-2 py-1 rounded uppercase">Required</span>
                            ) : (
                                <span className="text-[10px] font-bold bg-stone-50 text-stone-400 px-2 py-1 rounded uppercase">Optional</span>
                            )}
                        </div>
                        <div className="space-y-3">
                            {group.options.map((opt, idx) => {
                                const isSelected = (selectedOptions[group.id] || []).includes(opt.name);
                                return (
                                    <label
                                        key={idx}
                                        className={cn(
                                            "flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all",
                                            isSelected ? "border-primary bg-primary/5" : "border-stone-200 hover:border-primary/30"
                                        )}
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn(
                                                "w-5 h-5 rounded-full border flex items-center justify-center",
                                                isSelected ? "border-primary bg-primary text-white" : "border-stone-300"
                                            )}>
                                                {isSelected && <CheckCircle size={12} />}
                                            </div>
                                            <span className="text-sm font-medium text-secondary">{opt.name}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            {opt.price > 0 && <span className="text-xs font-bold text-stone-500">+{opt.price} DH</span>}
                                            <input
                                                type={group.allowMultiple ? "checkbox" : "radio"}
                                                name={group.id}
                                                className="hidden"
                                                checked={isSelected}
                                                onChange={() => handleOptionSelect(group.id, opt.name, group.allowMultiple)}
                                            />
                                        </div>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                ))}

                {/* Legacy Variants Support (Fallback) */}
                {(!product.variantGroups || product.variantGroups.length === 0) && product.variants && product.variants.length > 0 && (
                    <div className="mb-8">
                        <h3 className="font-bold mb-3 text-sm">Choose Option</h3>
                        <div className="flex flex-wrap gap-2">
                            {product.variants.map(v => (
                                <button
                                    key={v}
                                    onClick={() => setSelectedOptions({ 'legacy': [v] })}
                                    className={cn(
                                        "px-4 py-2 rounded-lg text-sm font-medium border transition-all",
                                        (selectedOptions['legacy'] || []).includes(v) ? "border-primary bg-primary/5 text-primary" : "border-stone-200 text-stone-500"
                                    )}
                                >
                                    {v}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div className="flex items-center justify-between gap-6">
                    <div className="flex items-center gap-4 bg-stone-50 rounded-full px-4 py-2 border border-stone-200">
                        <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-secondary"><Minus size={16} /></button>
                        <span className="font-bold w-4 text-center">{qty}</span>
                        <button onClick={() => setQty(qty + 1)} className="w-8 h-8 rounded-full bg-primary text-white shadow-sm flex items-center justify-center"><Plus size={16} /></button>
                    </div>
                    <Button
                        className="flex-1 py-3.5 shadow-xl shadow-primary/30"
                        onClick={handleAdd}
                        disabled={isOutOfStock}
                    >
                        {isOutOfStock ? 'Out of Stock' : `Add to Order • ${calculateTotal()} DH`}
                    </Button>
                </div>
            </div>
        </div>
    );
};

// --- CART ---
const CartView = () => {
    const { cart, removeFromCart, placeOrder, userAddress, settings, currentUser, loginClient } = useStore();
    const navigate = useNavigate();
    const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const deliveryFee = settings.delivery.baseFee;
    const total = subtotal + deliveryFee;

    // Checkout State
    const [name, setName] = useState(currentUser?.name || '');
    const [phone, setPhone] = useState(currentUser?.phone || '');
    const [apartmentNumber, setApartmentNumber] = useState('');
    const [notes, setNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleCheckout = async () => {
        if (!name || !phone) {
            alert("Please enter your name and phone number.");
            return;
        }

        setIsSubmitting(true);

        // Auto-register/login if not logged in
        if (!currentUser) {
            await loginClient(phone, name);
        }

        placeOrder({
            address: userAddress,
            name,
            phone,
            apartmentNumber,
            notes
        });

        setIsSubmitting(false);
        navigate('/client/orders');
    };

    if (cart.length === 0) return (
        <div className="h-screen flex flex-col items-center justify-center p-6 text-center">
            <div className="w-20 h-20 bg-stone-100 rounded-full flex items-center justify-center mb-4 text-stone-400"><ShoppingCart size={32} /></div>
            <h2 className="text-xl font-bold mb-2">Your cart is empty</h2>
            <p className="text-stone-500 mb-6">Add some delicious breakfast items to get started.</p>
            <Button onClick={() => navigate('/client')}>Browse Menu</Button>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FDFBF7] p-6 pb-32">
            <h1 className="text-2xl font-serif font-bold mb-6">Checkout</h1>

            {/* Delivery Details Form */}
            <div className="bg-white p-5 rounded-xl shadow-sm mb-6 space-y-4">
                <h3 className="font-bold text-secondary flex items-center gap-2">
                    <User size={18} className="text-primary" /> Contact Info
                </h3>
                <div className="space-y-3">
                    <div>
                        <label className="text-xs font-medium text-stone-500 ml-1">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g. Karim Benali"
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-medium text-stone-500 ml-1">Phone Number</label>
                        <input
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            placeholder="e.g. 06 61 23 45 67"
                            className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="bg-white p-5 rounded-xl shadow-sm mb-6 space-y-4">
                <h3 className="font-bold text-secondary flex items-center gap-2">
                    <MapPin size={18} className="text-primary" /> Delivery Location
                </h3>
                <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 flex items-start gap-3">
                    <MapPin size={20} className="text-primary mt-0.5 shrink-0" />
                    <div>
                        <p className="font-bold text-sm text-secondary">{userAddress}</p>
                        <p className="text-xs text-stone-400 mt-1">Delivery to this address</p>
                    </div>
                </div>
                <div>
                    <label className="text-xs font-medium text-stone-500 ml-1">Apartment / Building Number (Optional)</label>
                    <input
                        type="text"
                        value={apartmentNumber}
                        onChange={(e) => setApartmentNumber(e.target.value)}
                        placeholder="e.g. Building 5, Apt 12 or Floor 3"
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none"
                    />
                </div>
                <div>
                    <label className="text-xs font-medium text-stone-500 ml-1">Delivery Notes (Optional)</label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="e.g. Ring the doorbell, leave at reception..."
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm focus:ring-1 focus:ring-primary outline-none min-h-[80px]"
                    />
                </div>
            </div>

            <h3 className="font-bold text-secondary mb-3">Order Summary</h3>
            <div className="space-y-4 mb-8">
                {cart.map(item => (
                    <div key={item.id} className="flex gap-4 bg-white p-4 rounded-xl shadow-sm">
                        <div className="w-16 h-16 bg-stone-100 rounded-lg overflow-hidden">
                            <img src={item.image} className="w-full h-full object-cover" onError={(e) => e.currentTarget.src = 'https://placehold.co/100x100?text=No+Image'} />
                        </div>
                        <div className="flex-1">
                            <div className="flex justify-between">
                                <h4 className="font-bold text-sm">{item.name}</h4>
                                <span className="font-bold text-sm">{item.price * item.quantity} DH</span>
                            </div>
                            <p className="text-xs text-stone-400 mt-1">{item.quantity}x {item.price} DH</p>
                            <button onClick={() => removeFromCart(item.id)} className="text-xs text-red-500 font-medium mt-2">Remove</button>
                        </div>
                    </div>
                ))}
            </div>

            <div className="bg-white p-4 rounded-xl shadow-sm mb-6 space-y-3">
                <div className="flex justify-between text-sm">
                    <span className="text-stone-500">Subtotal</span>
                    <span className="font-medium">{subtotal} DH</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-stone-500">Delivery Fee</span>
                    <span className="font-medium">{deliveryFee} DH</span>
                </div>
                <div className="border-t border-stone-100 pt-3 flex justify-between text-lg font-bold text-primary">
                    <span>Total</span>
                    <span>{total} DH</span>
                </div>
            </div>

            <Button
                className="w-full py-4 text-lg shadow-xl shadow-primary/20"
                onClick={handleCheckout}
                disabled={isSubmitting}
            >
                {isSubmitting ? 'Processing...' : 'Checkout (Cash)'}
            </Button>
        </div>
    );
};

// --- ORDER TRACKING ---
const OrdersList = () => {
    const { orders, drivers, userId } = useStore();
    const { t } = useTranslation();
    const navigate = useNavigate();
    // Filter orders for the current user (or guest)
    const myOrders = orders.filter(o => o.customerId === (userId || 'guest'));
    const [trackingOrder, setTrackingOrder] = useState<Order | null>(null);

    // Separate active and past orders
    const activeOrders = myOrders.filter(o =>
        o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.CANCELLED
    );
    const pastOrders = myOrders.filter(o =>
        o.status === OrderStatus.DELIVERED || o.status === OrderStatus.CANCELLED
    );

    const getStatusInfo = (status: OrderStatus) => {
        switch (status) {
            case OrderStatus.PENDING:
                return {
                    label: 'En attente',
                    color: 'bg-yellow-100 text-yellow-700 border-yellow-300',
                    icon: Clock,
                    progress: 25
                };
            case OrderStatus.PREPARING:
                return {
                    label: 'En préparation',
                    color: 'bg-orange-100 text-orange-700 border-orange-300',
                    icon: UtensilsCrossed,
                    progress: 50
                };
            case OrderStatus.READY:
                return {
                    label: 'Prêt',
                    color: 'bg-blue-100 text-blue-700 border-blue-300',
                    icon: CheckCircle,
                    progress: 75
                };
            case OrderStatus.ON_THE_WAY:
                return {
                    label: 'En route',
                    color: 'bg-purple-100 text-purple-700 border-purple-300',
                    icon: Bike,
                    progress: 90
                };
            case OrderStatus.DELIVERED:
                return {
                    label: 'Livré',
                    color: 'bg-green-100 text-green-700 border-green-300',
                    icon: CheckCircle,
                    progress: 100
                };
            case OrderStatus.CANCELLED:
                return {
                    label: 'Annulé',
                    color: 'bg-red-100 text-red-700 border-red-300',
                    icon: X,
                    progress: 0
                };
            default:
                return {
                    label: status,
                    color: 'bg-stone-100 text-stone-700 border-stone-300',
                    icon: Clock,
                    progress: 0
                };
        }
    };

    const OrderCard: React.FC<{ order: Order; isActive: boolean }> = ({ order, isActive }) => {
        const statusInfo = getStatusInfo(order.status);
        const StatusIcon = statusInfo.icon;
        const driver = drivers.find(d => d.id === order.driverId);

        // Calculate ETA (Mock calculation)
        const createdAt = new Date(order.createdAt);
        const eta = new Date(createdAt.getTime() + 45 * 60000); // +45 mins
        const timeRemaining = Math.max(0, Math.round((eta.getTime() - new Date().getTime()) / 60000));

        return (
            <Card className="overflow-hidden hover:shadow-lg transition-shadow border-stone-100">
                {/* Status Progress Bar */}
                <div className="h-1.5 bg-stone-100">
                    <div
                        className="h-full bg-gradient-to-r from-primary to-yellow-500 transition-all duration-500"
                        style={{ width: `${statusInfo.progress}%` }}
                    />
                </div>

                <div className="p-5">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-lg text-secondary">
                                Commande #{order.id.slice(-4)}
                            </h3>
                            <p className="text-xs text-stone-500 mt-1 flex items-center gap-1">
                                <Clock size={12} />
                                {new Date(order.createdAt).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </p>
                        </div>
                        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border ${statusInfo.color}`}>
                            <StatusIcon size={14} />
                            <span className="text-xs font-bold">{statusInfo.label}</span>
                        </div>
                    </div>

                    {/* ETA Display for Active Orders */}
                    {isActive && order.status !== OrderStatus.DELIVERED && (
                        <div className="mb-6 bg-primary/5 border border-primary/10 rounded-xl p-4 flex items-center justify-between">
                            <div>
                                <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Temps estimé</p>
                                <p className="text-xl font-bold text-primary">{timeRemaining} min</p>
                            </div>
                            <div className="text-right">
                                <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">Arrivée prévue</p>
                                <p className="text-lg font-bold text-secondary">
                                    {eta.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Visual Timeline for Active Orders */}
                    {isActive && (
                        <div className="mb-6 relative px-2">
                            <div className="flex items-center justify-between relative z-10">
                                {/* Progress Line Background */}
                                <div className="absolute top-4 left-0 right-0 h-0.5 bg-stone-200 -z-10" />
                                {/* Active Progress Line */}
                                <div
                                    className="absolute top-4 left-0 h-0.5 bg-primary -z-10 transition-all duration-1000"
                                    style={{ width: `${statusInfo.progress}%` }}
                                />

                                {[
                                    { status: OrderStatus.PENDING, icon: Clock, label: 'Reçu', time: new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
                                    { status: OrderStatus.PREPARING, icon: UtensilsCrossed, label: 'Cuisine', time: new Date(createdAt.getTime() + 10 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
                                    { status: OrderStatus.ON_THE_WAY, icon: Bike, label: 'En route', time: new Date(createdAt.getTime() + 30 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
                                    { status: OrderStatus.DELIVERED, icon: CheckCircle, label: 'Livré', time: new Date(createdAt.getTime() + 45 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
                                ].map((step, idx) => {
                                    const isCompleted = statusInfo.progress >= (idx + 1) * 25;
                                    const isCurrent = order.status === step.status;
                                    const StepIcon = step.icon;

                                    return (
                                        <div key={idx} className="flex flex-col items-center">
                                            <div className={`
                                                w-8 h-8 rounded-full flex items-center justify-center mb-2 transition-all duration-500 border-2
                                                ${isCompleted ? 'bg-primary border-primary text-white shadow-md scale-110' :
                                                    isCurrent ? 'bg-white border-primary text-primary shadow-md scale-110' :
                                                        'bg-white border-stone-200 text-stone-300'
                                                }
                                            `}>
                                                <StepIcon size={14} />
                                            </div>
                                            <span className={`text-[10px] font-bold ${isCompleted || isCurrent ? 'text-secondary' : 'text-stone-300'}`}>
                                                {step.label}
                                            </span>
                                            <span className="text-[9px] text-stone-400 mt-0.5">{step.time}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Driver Info Card (If Assigned) */}
                    {isActive && driver && (order.status === OrderStatus.ON_THE_WAY || order.status === OrderStatus.DELIVERED) && (
                        <div className="mb-6 bg-white border border-stone-100 rounded-xl p-3 shadow-sm flex items-center gap-4">
                            <div className="relative">
                                <img
                                    src={driver.avatar}
                                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
                                    onError={(e) => e.currentTarget.src = 'https://ui-avatars.com/api/?name=Driver&background=random'}
                                />
                                <div className="absolute -bottom-1 -right-1 bg-green-500 w-4 h-4 rounded-full border-2 border-white"></div>
                            </div>
                            <div className="flex-1">
                                <h4 className="font-bold text-sm text-secondary">{driver.name}</h4>
                                <div className="flex items-center gap-2 text-xs text-stone-500">
                                    <span className="flex items-center gap-0.5 text-yellow-500 font-bold">
                                        <Star size={10} fill="currentColor" /> 4.9
                                    </span>
                                    <span>• {driver.vehicleType} ({driver.vehicleNumber})</span>
                                </div>
                            </div>
                            <a href={`tel:${driver.phone}`} className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center hover:bg-green-100 transition-colors">
                                <Phone size={20} />
                            </a>
                        </div>
                    )}

                    {/* Items Summary */}
                    <div className="bg-stone-50 rounded-xl p-4 mb-4 space-y-3">
                        {order.items?.slice(0, 2).map((item, idx) => (
                            <div key={idx} className="flex justify-between text-sm">
                                <span className="text-stone-600 flex items-center gap-2">
                                    <span className="w-5 h-5 bg-white border border-stone-200 rounded flex items-center justify-center text-xs font-bold text-secondary">
                                        {item.quantity}
                                    </span>
                                    {item.name}
                                </span>
                                <span className="font-medium text-stone-800">{item.price * item.quantity} DH</span>
                            </div>
                        ))}
                        {order.items && order.items.length > 2 && (
                            <p className="text-xs text-stone-400 italic pl-7">
                                +{order.items.length - 2} autres articles
                            </p>
                        )}
                        <div className="border-t border-stone-200 pt-3 flex justify-between items-center mt-2">
                            <p className="text-xs font-bold text-stone-500 uppercase">Total</p>
                            <p className="font-bold text-lg text-primary">{order.total} DH</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        {isActive && (
                            <Button
                                className="flex-1 bg-secondary hover:bg-secondary/90 text-white shadow-lg shadow-secondary/20"
                                onClick={() => setTrackingOrder(order)}
                            >
                                <MapPin size={16} className="mr-2" />
                                Suivre sur la carte
                            </Button>
                        )}
                        {!isActive && order.status === OrderStatus.DELIVERED && (
                            <Button
                                variant="outline"
                                className="flex-1"
                                onClick={() => navigate('/client')}
                            >
                                Commander à nouveau
                            </Button>
                        )}
                    </div>
                </div>
            </Card>
        );
    };

    return (
        <div className="min-h-screen bg-[#FDFBF7] pb-24">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-yellow-600 text-white p-6 shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                <h1 className="text-2xl font-serif font-bold mb-1 relative z-10">Mes Commandes</h1>
                <p className="text-sm text-white/80 relative z-10">Suivez vos commandes en temps réel</p>
            </div>

            <div className="p-6 space-y-8">
                {/* Active Orders Section */}
                {activeOrders.length > 0 && (
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            <h2 className="font-bold text-lg text-secondary">
                                Commandes actives ({activeOrders.length})
                            </h2>
                        </div>
                        <div className="space-y-6">
                            {activeOrders.map(order => (
                                <OrderCard key={order.id} order={order} isActive={true} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Past Orders Section */}
                {pastOrders.length > 0 && (
                    <div>
                        <h2 className="font-bold text-lg text-secondary mb-4 flex items-center gap-2">
                            <Clock size={18} className="text-stone-400" />
                            Historique ({pastOrders.length})
                        </h2>
                        <div className="space-y-4">
                            {pastOrders.map(order => (
                                <OrderCard key={order.id} order={order} isActive={false} />
                            ))}
                        </div>
                    </div>
                )}

                {/* Empty State */}
                {myOrders.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-24 h-24 bg-stone-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <ShoppingCart size={40} className="text-stone-300" />
                        </div>
                        <h3 className="font-bold text-xl mb-2 text-secondary">Aucune commande</h3>
                        <p className="text-stone-500 mb-8 max-w-xs mx-auto">Vous n'avez pas encore passé de commande. Découvrez nos délicieux petits-déjeuners !</p>
                        <Button onClick={() => navigate('/client')} className="px-8 py-3 shadow-xl shadow-primary/20">
                            Parcourir le menu
                        </Button>
                    </div>
                )}
            </div>

            {/* Map Tracking Modal */}
            {trackingOrder && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-end md:items-center justify-center p-0 md:p-4">
                    <div className="bg-white w-full md:max-w-lg md:rounded-3xl rounded-t-3xl h-[85vh] md:h-[600px] flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
                        {/* Map Header */}
                        <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-white z-10">
                            <div>
                                <h3 className="font-bold text-secondary">Suivi de commande</h3>
                                <p className="text-xs text-stone-500">#{trackingOrder.id.slice(-4)} • En route</p>
                            </div>
                            <button
                                onClick={() => setTrackingOrder(null)}
                                className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center hover:bg-stone-200"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {/* Map Area (Mock) */}
                        <div className="flex-1 bg-stone-100 relative">
                            <img
                                src="https://api.mapbox.com/styles/v1/mapbox/streets-v11/static/-7.5898,33.5731,13,0/800x600?access_token=YOUR_TOKEN"
                                className="w-full h-full object-cover opacity-50"
                                onError={(e) => e.currentTarget.src = 'https://placehold.co/800x600/e5e7eb/a3a3a3?text=Map+View'}
                            />

                            {/* Driver Marker */}
                            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
                                <div className="w-12 h-12 rounded-full bg-white p-1 shadow-xl animate-bounce">
                                    <img
                                        src={drivers.find(d => d.id === trackingOrder.driverId)?.avatar || 'https://ui-avatars.com/api/?name=Driver'}
                                        className="w-full h-full rounded-full object-cover"
                                    />
                                </div>
                                <div className="bg-white px-3 py-1 rounded-full shadow-md mt-2 text-xs font-bold text-secondary">
                                    {drivers.find(d => d.id === trackingOrder.driverId)?.name || 'Chauffeur'}
                                </div>
                            </div>
                        </div>

                        {/* Bottom Sheet Info */}
                        <div className="p-6 bg-white border-t border-stone-100">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                    <Clock size={24} />
                                </div>
                                <div>
                                    <p className="text-xs text-stone-500 font-medium uppercase">Temps estimé</p>
                                    <h4 className="text-2xl font-bold text-secondary">15-20 min</h4>
                                </div>
                            </div>
                            <Button className="w-full py-4 text-lg" onClick={() => setTrackingOrder(null)}>
                                Fermer
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- LOGIN VIEW ---
const ClientLogin = () => {
    const { loginClient, settings } = useStore();
    const navigate = useNavigate();
    const [phone, setPhone] = useState('');
    const [name, setName] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!phone || !name) return;

        setIsLoading(true);
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        await loginClient(phone, name);
        setIsLoading(false);
        navigate('/client/profile');
    };

    return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-primary/10 to-transparent rounded-b-[50%] scale-150 -translate-y-20 z-0"></div>

            <div className="w-full max-w-sm relative z-10">
                <div className="text-center mb-10">
                    <h1 className="font-serif text-4xl font-bold mb-2" style={{ color: settings.branding.primaryColor }}>
                        {settings.branding.logoText || 'Desayuno'}
                    </h1>
                    <p className="text-stone-400">Login to access your account</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold text-secondary ml-1">Full Name</label>
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={20} />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                placeholder="Enter your name"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold text-secondary ml-1">Phone Number</label>
                        <div className="relative">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={20} />
                            <input
                                type="tel"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                className="w-full bg-stone-50 border border-stone-200 rounded-xl py-4 pl-12 pr-4 font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none"
                                placeholder="06 00 00 00 00"
                                required
                            />
                        </div>
                    </div>

                    <Button
                        type="submit"
                        className="w-full py-4 text-lg shadow-xl shadow-primary/20 mt-4"
                        disabled={isLoading}
                    >
                        {isLoading ? 'Logging in...' : 'Continue'}
                    </Button>
                </form>

                <p className="text-center text-xs text-stone-400 mt-8">
                    By continuing, you agree to our Terms of Service and Privacy Policy.
                </p>
            </div>
        </div>
    );
};

// --- PROFILE VIEW ---
const ClientProfile = () => {
    const { userAddress, currentUser, logoutClient } = useStore();
    const { t } = useTranslation();
    const navigate = useNavigate();

    if (!currentUser) {
        return <ClientLogin />;
    }

    return (
        <div className="min-h-screen bg-[#FDFBF7] pb-24">
            <div className="bg-white p-6 shadow-sm mb-6">
                <h1 className="text-2xl font-serif font-bold mb-1">{t('common.account')}</h1>
                <p className="text-sm text-stone-400">Manage your preferences</p>
            </div>

            <div className="px-6 space-y-6">
                {/* User Info Card */}
                <div className="bg-white p-5 rounded-2xl shadow-sm flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-stone-100 flex items-center justify-center text-stone-300">
                        <User size={32} />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-secondary">{currentUser.name}</h3>
                        <p className="text-sm text-stone-400">{currentUser.phone}</p>
                    </div>
                </div>

                {/* Settings Section */}
                <div>
                    <h3 className="font-bold text-secondary mb-3 ml-1">Settings</h3>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-stone-100 flex justify-between items-center">
                            <div className="flex items-center gap-3 text-stone-600">
                                <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center">
                                    <span className="text-xs font-bold">Aa</span>
                                </div>
                                <span className="font-medium">Language</span>
                            </div>
                            <LanguageSwitcher />
                        </div>
                        <div className="p-4 flex justify-between items-center">
                            <div className="flex items-center gap-3 text-stone-600">
                                <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center">
                                    <MapPin size={16} />
                                </div>
                                <span className="font-medium">Addresses</span>
                            </div>
                            <ChevronLeft className="rotate-180 text-stone-300" size={20} />
                        </div>
                    </div>
                </div>

                {/* Support Section */}
                <div>
                    <h3 className="font-bold text-secondary mb-3 ml-1">Support</h3>
                    <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-stone-100 flex justify-between items-center">
                            <div className="flex items-center gap-3 text-stone-600">
                                <div className="w-8 h-8 rounded-full bg-stone-50 flex items-center justify-center">
                                    <Phone size={16} />
                                </div>
                                <span className="font-medium">Contact Support</span>
                            </div>
                            <ChevronLeft className="rotate-180 text-stone-300" size={20} />
                        </div>
                    </div>
                </div>

                <Button
                    variant="outline"
                    className="w-full border-red-100 text-red-500 hover:bg-red-50 hover:text-red-600"
                    onClick={() => {
                        logoutClient();
                        navigate('/client');
                    }}
                >
                    Log Out
                </Button>

                <div className="text-center mt-8">
                    <p className="text-xs text-stone-300">Version 1.0.0</p>
                </div>
            </div>
        </div>
    );
};

const ClientLayout = () => {
    const params = useLocation();
    const isProductPage = params.pathname.includes('/product/');

    return (
        <div className="max-w-md mx-auto bg-stone-50 min-h-screen shadow-2xl overflow-hidden relative">
            <Routes>
                <Route path="/" element={<ClientHome />} />
                <Route path="/cart" element={<CartView />} />
                <Route path="/orders" element={<OrdersList />} />
                <Route path="/profile" element={<ClientProfile />} />
                <Route path="/login" element={<ClientLogin />} />
                <Route path="/product/:id" element={<ProductDetails />} />
                <Route path="/restaurant/:id" element={<RestaurantDetails />} />
                <Route path="*" element={<ClientHome />} />
            </Routes>
            {!isProductPage && !params.pathname.includes('/restaurant/') && <BottomNav />}
        </div>
    );
};

export default ClientLayout;
