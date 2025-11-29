import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase';
import { Button, Card } from '../../components/ui/UIComponents';
import { User, Truck, Bell, Globe, LogOut, ChevronLeft, Shield, FileText, Wallet, MapPin, Calendar, MessageCircle, AlertTriangle } from 'lucide-react';

const DriverSettings = () => {
    const navigate = useNavigate();
    const [driverData, setDriverData] = useState<any>(null);

    useEffect(() => {
        const savedDriver = localStorage.getItem('driverData');
        if (savedDriver) {
            setDriverData(JSON.parse(savedDriver));
        }
    }, []);

    const handleLogout = async () => {
        try {
            await signOut(auth);
            localStorage.removeItem('currentDriverId');
            localStorage.removeItem('driverData');
            navigate('/driver/auth');
        } catch (error) {
            console.error('Logout error:', error);
            localStorage.removeItem('currentDriverId');
            localStorage.removeItem('driverData');
            navigate('/driver/auth');
        }
    };

    if (!driverData) return null;

    return (
        <div className="min-h-screen bg-[#FDFBF7] pb-24">
            {/* Header Profile */}
            <div className="bg-white p-6 pb-8 shadow-sm text-center">
                <div className="relative inline-block mb-3">
                    <img
                        src={driverData.avatar || `https://ui-avatars.com/api/?name=${driverData.name}&background=random`}
                        className="w-24 h-24 rounded-full object-cover border-4 border-stone-100 shadow-md"
                        alt="Profile"
                    />
                    <div className="absolute bottom-1 right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-white"></div>
                </div>
                <h1 className="text-xl font-bold text-secondary">{driverData.name}</h1>
                <p className="text-stone-500 text-sm">{driverData.phone}</p>
                <div className="flex justify-center gap-2 mt-3">
                    <span className="bg-primary/10 text-primary text-xs font-bold px-3 py-1 rounded-full">سائق معتمد</span>
                    <span className="bg-stone-100 text-stone-500 text-xs font-bold px-3 py-1 rounded-full">ID: {driverData.id.slice(0, 6)}</span>
                </div>
            </div>

            <div className="p-4 space-y-4 -mt-4">
                {/* Account Section */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-3 bg-stone-50 border-b border-stone-100 font-bold text-sm text-stone-500">الحساب</div>
                    <div className="divide-y divide-stone-100">
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <User size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">تعديل الملف الشخصي</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Truck size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">معلومات المركبة</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                    </div>
                </div>

                {/* App Settings */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-3 bg-stone-50 border-b border-stone-100 font-bold text-sm text-stone-500">التطبيق</div>
                    <div className="divide-y divide-stone-100">
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Bell size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">الإشعارات</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-stone-400">مفعل</span>
                                <ChevronLeft size={16} className="text-stone-300" />
                            </div>
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Globe size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">اللغة</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs text-stone-400">العربية</span>
                                <ChevronLeft size={16} className="text-stone-300" />
                            </div>
                        </button>
                    </div>
                </div>

                {/* Finance Section */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-3 bg-stone-50 border-b border-stone-100 font-bold text-sm text-stone-500">المالية</div>
                    <div className="divide-y divide-stone-100">
                        <button onClick={() => navigate('/driver/wallet')} className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Wallet size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">مدفوعاتي</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                    </div>
                </div>

                {/* Tools Section */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-3 bg-stone-50 border-b border-stone-100 font-bold text-sm text-stone-500">الأدوات</div>
                    <div className="divide-y divide-stone-100">
                        <button onClick={() => window.open('https://maps.google.com', '_blank')} className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <MapPin size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">الخريطة</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Calendar size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">جدولي</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <MessageCircle size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">المحادثات</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <AlertTriangle size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">بلاغ</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                    </div>
                </div>

                {/* Support */}
                <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                    <div className="p-3 bg-stone-50 border-b border-stone-100 font-bold text-sm text-stone-500">الدعم</div>
                    <div className="divide-y divide-stone-100">
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <Shield size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">مركز المساعدة</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                        <button className="w-full flex items-center justify-between p-4 hover:bg-stone-50 transition-colors">
                            <div className="flex items-center gap-3">
                                <FileText size={20} className="text-stone-400" />
                                <span className="text-sm font-medium text-stone-700">الشروط والأحكام</span>
                            </div>
                            <ChevronLeft size={16} className="text-stone-300" />
                        </button>
                    </div>
                </div>

                <Button
                    variant="outline"
                    className="w-full border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 mt-4"
                    onClick={handleLogout}
                >
                    <LogOut size={18} className="mr-2" />
                    تسجيل الخروج
                </Button>

                <p className="text-center text-[10px] text-stone-400 mt-4">
                    الإصدار 1.0.0 • Desayuno Driver App
                </p>
            </div>
        </div>
    );
};

export default DriverSettings;
