import React from 'react';
import { Bell, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { Card } from '../../components/ui/UIComponents';

const DriverNotifications = () => {
    // Mock notifications for now as we don't store them in DB yet
    const notifications = [
        {
            id: 1,
            title: 'مرحباً بك في تطبيق السائقين',
            message: 'تم تفعيل حسابك بنجاح. يمكنك الآن استقبال الطلبات.',
            type: 'info',
            time: 'منذ ساعتين',
            read: true
        },
        {
            id: 2,
            title: 'تحديث سياسة الخصوصية',
            message: 'قمنا بتحديث سياسة الخصوصية وشروط الاستخدام.',
            type: 'warning',
            time: 'أمس',
            read: true
        }
    ];

    return (
        <div className="min-h-screen bg-[#FDFBF7] p-4 pb-24">
            <h1 className="text-xl font-bold mb-4 text-secondary">الإشعارات</h1>

            <div className="space-y-3">
                {notifications.length === 0 ? (
                    <div className="text-center py-10 text-stone-400">
                        <Bell size={48} className="mx-auto mb-2 opacity-20" />
                        <p>لا توجد إشعارات جديدة</p>
                    </div>
                ) : (
                    notifications.map(notif => (
                        <Card key={notif.id} className={`p-4 bg-white shadow-sm border-r-4 ${notif.type === 'info' ? 'border-r-blue-500' : notif.type === 'success' ? 'border-r-green-500' : 'border-r-yellow-500'}`}>
                            <div className="flex gap-3">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notif.type === 'info' ? 'bg-blue-50 text-blue-500' : notif.type === 'success' ? 'bg-green-50 text-green-500' : 'bg-yellow-50 text-yellow-500'}`}>
                                    {notif.type === 'info' ? <Info size={20} /> : notif.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="font-bold text-sm text-stone-800">{notif.title}</h3>
                                        <span className="text-[10px] text-stone-400">{notif.time}</span>
                                    </div>
                                    <p className="text-xs text-stone-600 leading-relaxed">{notif.message}</p>
                                </div>
                            </div>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
};

export default DriverNotifications;
