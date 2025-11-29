import React, { useState, useEffect } from 'react';
import { useStore } from '../../store';
import { OrderStatus } from '../../types';
import { Card, Badge } from '../../components/ui/UIComponents';
import { Calendar, Clock, MapPin, DollarSign } from 'lucide-react';

const DriverDeliveries = () => {
    const { orders } = useStore();
    const [currentDriverId, setCurrentDriverId] = useState<string | null>(null);

    useEffect(() => {
        const savedDriver = localStorage.getItem('driverData');
        if (savedDriver) {
            const parsedDriver = JSON.parse(savedDriver);
            setCurrentDriverId(parsedDriver.id);
        }
    }, []);

    if (!currentDriverId) return null;

    const completedOrders = orders
        .filter(o => o.driverId === currentDriverId && o.status === OrderStatus.DELIVERED)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 pb-24">
            <h1 className="text-xl font-bold mb-4 text-secondary">سجل التوصيلات</h1>

            <div className="space-y-3">
                {completedOrders.length === 0 ? (
                    <div className="text-center py-10 text-stone-400">
                        <p>لا توجد توصيلات سابقة</p>
                    </div>
                ) : (
                    completedOrders.map(order => (
                        <Card key={order.id} className="p-4 bg-white shadow-sm border border-stone-100">
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <p className="font-bold text-stone-800">طلب #{order.id.slice(-4)}</p>
                                    <div className="flex items-center gap-1 text-xs text-stone-400 mt-1">
                                        <Calendar size={12} />
                                        <span>{new Date(order.createdAt).toLocaleDateString('ar-MA')}</span>
                                        <span className="mx-1">•</span>
                                        <Clock size={12} />
                                        <span>{new Date(order.createdAt).toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                </div>
                                <Badge variant="success" className="text-xs">مكتمل</Badge>
                            </div>

                            <div className="flex items-center gap-2 mb-3 bg-stone-50 p-2 rounded-lg">
                                <MapPin size={16} className="text-primary" />
                                <p className="text-sm text-stone-600 truncate">{order.address}</p>
                            </div>

                            <div className="flex justify-between items-center pt-2 border-t border-stone-100">
                                <div className="text-xs text-stone-500">
                                    <p>العميل: {order.customerName}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-stone-400">أرباحك</p>
                                    <p className="font-bold text-green-600 text-lg">+{order.driverEarnings || 0} DH</p>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default DriverDeliveries;
