import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MapPin, Navigation, Phone, CheckCircle, XCircle, LogOut,
    TrendingUp, Package, Trophy, Bell, Wallet, Circle, Volume2,
    MessageCircle, HelpCircle, Calendar, Truck, AlertTriangle, Settings
} from 'lucide-react';
import { useStore } from '../../store';
import { cn, Button, Card, Badge } from '../../components/ui/UIComponents';
import { OrderStatus, Order } from '../../types';
import { playNotificationSound } from '../../utils/notifications';

const DriverHome = () => {
    const { orders, updateOrderStatus, assignDriver, updateDriverStatus, drivers } = useStore();
    const navigate = useNavigate();

    // Get driver data from localStorage
    const [driverData, setDriverData] = useState<any>(null);
    const [currentDriverId, setCurrentDriverId] = useState<string | null>(null);
    const [status, setStatus] = useState<'ONLINE' | 'OFFLINE' | 'BUSY'>('ONLINE');

    useEffect(() => {
        const savedDriver = localStorage.getItem('driverData');
        if (!savedDriver) {
            navigate('/driver/auth');
        } else {
            const parsedDriver = JSON.parse(savedDriver);
            setDriverData(parsedDriver);
            setCurrentDriverId(parsedDriver.id);
            setStatus(parsedDriver.status || 'ONLINE');
        }
    }, [navigate]);

    // Sync status
    const handleStatusChange = (newStatus: 'ONLINE' | 'OFFLINE' | 'BUSY') => {
        setStatus(newStatus);
        if (currentDriverId) {
            updateDriverStatus(currentDriverId, newStatus);
            const updatedDriver = { ...driverData, status: newStatus };
            setDriverData(updatedDriver);
            localStorage.setItem('driverData', JSON.stringify(updatedDriver));
        }
    };

    // Filter orders
    const activeOrders = orders.filter(o => o.driverId === currentDriverId && o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.CANCELLED);
    const availableOrders = orders.filter(o => (o.status === OrderStatus.PREPARING || o.status === OrderStatus.READY) && !o.driverId);
    const completedToday = orders.filter(o => o.driverId === currentDriverId && o.status === OrderStatus.DELIVERED && new Date(o.createdAt).toDateString() === new Date().toDateString());

    // Notifications logic (simplified for Home, full list in Notifications page)
    const prevAssignedOrdersRef = useRef(activeOrders.length);
    useEffect(() => {
        if (currentDriverId && activeOrders.length > prevAssignedOrdersRef.current) {
            playNotificationSound();
        }
        prevAssignedOrdersRef.current = activeOrders.length;
    }, [activeOrders, currentDriverId]);

    const handleAccept = (orderId: string) => {
        if (currentDriverId) {
            assignDriver(orderId, currentDriverId);
        }
    };

    if (!currentDriverId || !driverData) return null;

    return (
        <div className="min-h-screen bg-[#FDFBF7] pb-24">
            {/* Header */}
            <header className="bg-white p-4 shadow-sm sticky top-0 z-50">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <img
                                src={driverData.avatar || `https://ui-avatars.com/api/?name=${driverData.name}&background=random`}
                                className="w-12 h-12 rounded-full object-cover border-2 border-stone-100"
                                alt="Profile"
                            />
                            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${status === 'ONLINE' ? 'bg-green-500' : status === 'BUSY' ? 'bg-red-500' : 'bg-stone-400'}`}></div>
                        </div>
                        <div>
                            <h1 className="font-bold text-lg text-secondary">{driverData.name}</h1>
                            <div className="flex items-center gap-2">
                                <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${status === 'ONLINE' ? 'bg-green-100 text-green-700' : status === 'BUSY' ? 'bg-red-100 text-red-700' : 'bg-stone-100 text-stone-500'}`}>
                                    {status === 'ONLINE' ? 'متاح' : status === 'BUSY' ? 'مشغول' : 'غير متصل'}
                                </span>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => navigate('/driver/notifications')} className="relative">
                            <Bell size={24} className="text-stone-600" />
                            {/* Badge would go here if we had unread count in global state */}
                        </Button>
                    </div>
                </div>

                {/* Status Toggle */}
                <div className="flex bg-stone-100 p-1 rounded-lg">
                    <button onClick={() => handleStatusChange('ONLINE')} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${status === 'ONLINE' ? 'bg-white text-green-600 shadow-sm' : 'text-stone-500'}`}>متاح</button>
                    <button onClick={() => handleStatusChange('BUSY')} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${status === 'BUSY' ? 'bg-white text-red-600 shadow-sm' : 'text-stone-500'}`}>مشغول</button>
                    <button onClick={() => handleStatusChange('OFFLINE')} className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${status === 'OFFLINE' ? 'bg-white text-stone-600 shadow-sm' : 'text-stone-500'}`}>غير متصل</button>
                </div>
            </header>

            <div className="p-4 space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-3">
                    {/* Cash Collected Card */}
                    <div className="col-span-2 bg-gradient-to-r from-stone-900 to-stone-800 rounded-2xl p-5 text-white relative overflow-hidden shadow-lg">
                        <div className="absolute right-0 top-0 w-24 h-24 bg-primary/10 rounded-full -mr-8 -mt-8 blur-2xl"></div>
                        <div className="relative z-10 flex justify-between items-center">
                            <div>
                                <p className="text-stone-400 text-xs font-medium mb-1">النقد المحصل (اليوم)</p>
                                <h2 className="text-3xl font-bold text-primary">
                                    {(() => {
                                        const today = new Date().toDateString();
                                        const currentDriver = drivers.find(d => d.id === currentDriverId);
                                        let cashAmount = completedToday.reduce((acc, curr) => acc + curr.total, 0);
                                        if (currentDriver?.todayCashAdjustment !== undefined && currentDriver?.todayCashAdjustmentDate === today) {
                                            cashAmount = currentDriver.todayCashAdjustment;
                                        }
                                        return cashAmount;
                                    })()} <span className="text-sm text-stone-400 font-normal">DH</span>
                                </h2>
                            </div>
                            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center backdrop-blur-sm">
                                <Wallet size={20} className="text-primary" />
                            </div>
                        </div>
                    </div>

                    {/* Earnings Card */}
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-100">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                                <TrendingUp size={14} />
                            </div>
                            <span className="text-xs font-bold text-stone-500">أرباحي اليوم</span>
                        </div>
                        <p className="text-xl font-bold text-secondary">
                            {completedToday.reduce((acc, curr) => acc + (curr.driverEarnings || 0), 0)} <span className="text-xs">DH</span>
                        </p>
                    </div>

                    {/* Orders Count Card */}
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-100">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                <Package size={14} />
                            </div>
                            <span className="text-xs font-bold text-stone-500">الطلبات</span>
                        </div>
                        <p className="text-xl font-bold text-secondary">
                            {completedToday.length} <span className="text-xs font-normal text-stone-400">اليوم</span>
                        </p>
                    </div>
                </div>

                {/* Active Orders Section */}
                {activeOrders.length > 0 && (
                    <div>
                        <h2 className="font-bold text-lg mb-3 flex items-center gap-2">
                            <span className="relative flex h-3 w-3">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                            </span>
                            الطلبات النشطة ({activeOrders.length})
                        </h2>
                        <div className="space-y-4">
                            {activeOrders.map(order => (
                                <Card
                                    key={order.id}
                                    className="p-4 border-l-4 border-l-green-500 bg-white shadow-md cursor-pointer hover:shadow-lg transition-shadow"
                                    onClick={() => navigate(`/driver/order/${order.id}`)}
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <Badge variant="info" className="mb-1">
                                                {order.status === OrderStatus.ON_THE_WAY ? 'جاري التوصيل' : 'جاري الاستلام'}
                                            </Badge>
                                            <h3 className="font-bold text-lg">{order.customerName}</h3>
                                        </div>
                                        <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-600 animate-pulse">
                                            <Navigation size={20} />
                                        </div>
                                    </div>
                                    <div className="space-y-2 mb-4">
                                        {/* Map Preview Placeholder */}
                                        <div className="h-24 bg-stone-100 rounded-lg w-full overflow-hidden relative">
                                            <img
                                                src="https://maps.googleapis.com/maps/api/staticmap?center=33.5731,-7.5898&zoom=13&size=600x300&maptype=roadmap&markers=color:red%7C33.5731,-7.5898&key=YOUR_API_KEY"
                                                alt="Map Preview"
                                                className="w-full h-full object-cover opacity-80"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Open_Street_Map_Casablanca.png/640px-Open_Street_Map_Casablanca.png';
                                                }}
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/5">
                                                <div className="bg-white/90 p-1 rounded-full shadow-sm">
                                                    <MapPin size={16} className="text-red-500" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-stone-600">
                                            <MapPin size={14} className="text-primary" />
                                            <span className="truncate font-medium">{order.address}</span>
                                        </div>
                                    </div>
                                    <Button className="w-full bg-secondary text-white hover:bg-secondary/90 shadow-lg shadow-secondary/20">
                                        متابعة الطلب
                                    </Button>
                                </Card>
                            ))}
                        </div>
                    </div>
                )}

                {/* Available Orders */}
                <div>
                    <h2 className="font-bold text-lg mb-3">الطلبات المتاحة</h2>
                    <div className="space-y-3">
                        {availableOrders.length === 0 ? (
                            <div className="text-center py-8 bg-white rounded-xl border border-dashed border-stone-200">
                                <div className="w-12 h-12 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-2">
                                    <Volume2 size={20} className="text-stone-400" />
                                </div>
                                <p className="text-sm text-stone-500">جاري البحث عن طلبات قريبة...</p>
                            </div>
                        ) : (
                            availableOrders.map(order => (
                                <Card key={order.id} className="p-4 border-l-4 border-l-primary hover:bg-stone-50 transition-colors">
                                    <div className="flex justify-between mb-2">
                                        <Badge variant="warning">طلب جديد</Badge>
                                        <span className="font-bold text-lg text-primary">{(order.total * 0.15).toFixed(0)} DH</span>
                                    </div>
                                    <div className="flex gap-3 items-center mb-4">
                                        <div className="flex flex-col items-center gap-1">
                                            <div className="w-2 h-2 rounded-full bg-stone-400"></div>
                                            <div className="w-0.5 h-8 bg-stone-200"></div>
                                            <div className="w-2 h-2 rounded-full bg-primary"></div>
                                        </div>
                                        <div className="flex-1 space-y-2">
                                            <div>
                                                <p className="text-xs text-stone-400">المطعم</p>
                                                <p className="font-medium text-sm">Dar Naji Breakfast</p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-stone-400">التوصيل إلى</p>
                                                <p className="font-medium text-sm">{order.address}</p>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex gap-3">
                                        <Button variant="ghost" size="sm" className="flex-1 text-stone-400">تجاهل</Button>
                                        <Button size="sm" className="flex-1 shadow-md" onClick={() => handleAccept(order.id)}>قبول الطلب</Button>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </div>


            </div>
        </div>
    );
};

export default DriverHome;
