import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { OrderStatus } from '../../types';
import { Card } from '../../components/ui/UIComponents';
import { Wallet, TrendingUp, Calendar, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const DriverWallet = () => {
    const { orders, drivers } = useStore();
    const [currentDriverId, setCurrentDriverId] = useState<string | null>(null);

    useEffect(() => {
        const savedDriver = localStorage.getItem('driverData');
        if (savedDriver) {
            const parsedDriver = JSON.parse(savedDriver);
            setCurrentDriverId(parsedDriver.id);
        }
    }, []);

    if (!currentDriverId) return null;

    const driverOrders = orders.filter(o => o.driverId === currentDriverId && o.status === OrderStatus.DELIVERED);
    const currentDriver = drivers.find(d => d.id === currentDriverId);

    // Calculate weekly earnings
    const today = new Date();
    const startOfWeek = new Date(today.setDate(today.getDate() - today.getDay()));
    startOfWeek.setHours(0, 0, 0, 0);

    const weeklyEarnings = driverOrders
        .filter(o => new Date(o.createdAt) >= startOfWeek)
        .reduce((acc, curr) => acc + (curr.driverEarnings || 0), 0);

    // Calculate daily earnings for the last 7 days for the graph
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        return d;
    }).reverse();

    const chartData = last7Days.map(date => {
        const dayEarnings = driverOrders
            .filter(o => {
                const orderDate = new Date(o.createdAt);
                orderDate.setHours(0, 0, 0, 0);
                return orderDate.getTime() === date.getTime();
            })
            .reduce((acc, curr) => acc + (curr.driverEarnings || 0), 0);
        return { date, amount: dayEarnings };
    });

    const maxEarnings = Math.max(...chartData.map(d => d.amount), 100); // Avoid division by zero, min scale 100

    return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 pb-24">
            <h1 className="text-xl font-bold mb-6 text-secondary">المحفظة والأرباح</h1>

            {/* Total Balance Card */}
            <div className="bg-gradient-to-br from-stone-900 to-stone-800 rounded-2xl p-6 text-white shadow-xl mb-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -mr-10 -mt-10 blur-3xl"></div>
                <p className="text-stone-400 text-sm mb-1">الرصيد الحالي</p>
                <div className="flex items-baseline gap-1">
                    <h2 className="text-4xl font-bold text-primary">{currentDriver?.earnings || 0}</h2>
                    <span className="text-lg text-stone-400">DH</span>
                </div>
                <div className="mt-6 flex gap-4">
                    <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                        <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                            <ArrowUpRight size={14} />
                        </div>
                        <div>
                            <p className="text-[10px] text-stone-400">أرباح الأسبوع</p>
                            <p className="text-sm font-bold">{weeklyEarnings} DH</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-white/10 px-3 py-1.5 rounded-lg backdrop-blur-sm">
                        <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center text-red-400">
                            <ArrowDownLeft size={14} />
                        </div>
                        <div>
                            <p className="text-[10px] text-stone-400">مسحوبات</p>
                            <p className="text-sm font-bold">0 DH</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Weekly Chart */}
            <Card className="p-5 bg-white shadow-sm border border-stone-100 mb-6">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-stone-800 flex items-center gap-2">
                        <TrendingUp size={18} className="text-primary" />
                        أداء الأسبوع
                    </h3>
                    <span className="text-xs text-stone-400">آخر 7 أيام</span>
                </div>
                <div className="flex items-end justify-between h-32 gap-2">
                    {chartData.map((data, idx) => (
                        <div key={idx} className="flex flex-col items-center gap-1 flex-1">
                            <div
                                className="w-full bg-primary/20 rounded-t-md relative group transition-all hover:bg-primary/40"
                                style={{ height: `${(data.amount / maxEarnings) * 100}%`, minHeight: '4px' }}
                            >
                                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-stone-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                    {data.amount} DH
                                </div>
                            </div>
                            <span className="text-[10px] text-stone-400 font-medium">
                                {data.date.toLocaleDateString('ar-MA', { weekday: 'short' })}
                            </span>
                        </div>
                    ))}
                </div>
            </Card>

            {/* Recent Transactions (Simplified) */}
            <div>
                <h3 className="font-bold text-lg mb-3 text-secondary">آخر العمليات</h3>
                <div className="space-y-3">
                    {driverOrders.slice(0, 5).map(order => (
                        <div key={order.id} className="flex justify-between items-center p-3 bg-white rounded-xl border border-stone-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                    <Wallet size={20} />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-stone-800">توصيل طلب</p>
                                    <p className="text-[10px] text-stone-400">{new Date(order.createdAt).toLocaleDateString('ar-MA')}</p>
                                </div>
                            </div>
                            <span className="font-bold text-green-600">+{order.driverEarnings} DH</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DriverWallet;
