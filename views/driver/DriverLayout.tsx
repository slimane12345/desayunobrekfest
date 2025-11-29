import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Package, Wallet, Bell, Settings } from 'lucide-react';
import DriverHome from './DriverHome';
import DriverDeliveries from './DriverDeliveries';
import DriverWallet from './DriverWallet';
import DriverNotifications from './DriverNotifications';
import DriverSettings from './DriverSettings';
import OrderDetails from './OrderDetails';
import { NotificationContainer } from '../../components/Notification';

const BottomNavigation = () => {
    const location = useLocation();

    const isActive = (path: string) => {
        return location.pathname === path || (path !== '/driver' && location.pathname.startsWith(path));
    };

    // Hide nav on order details page
    if (location.pathname.includes('/order/')) return null;

    const navItems = [
        { icon: Home, label: 'الرئيسية', path: '/driver' },
        { icon: Package, label: 'توصيلاتي', path: '/driver/deliveries' },
        { icon: Wallet, label: 'المحفظة', path: '/driver/wallet' },
        { icon: Bell, label: 'الإشعارات', path: '/driver/notifications' },
        { icon: Settings, label: 'الإعدادات', path: '/driver/settings' },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] z-40 max-w-md mx-auto">
            <div className="flex justify-around items-center h-16">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`flex flex-col items-center justify-center w-full h-full transition-colors ${isActive(item.path)
                                ? 'text-primary'
                                : 'text-stone-400 hover:text-stone-600'
                            }`}
                    >
                        <item.icon size={20} className={isActive(item.path) ? 'fill-current' : ''} />
                        <span className="text-[10px] font-medium mt-1">{item.label}</span>
                    </Link>
                ))}
            </div>
        </div>
    );
};

const DriverLayout = () => {
    return (
        <div className="max-w-md mx-auto bg-stone-50 min-h-screen shadow-2xl relative">
            <Routes>
                <Route path="/" element={<DriverHome />} />
                <Route path="/deliveries" element={<DriverDeliveries />} />
                <Route path="/wallet" element={<DriverWallet />} />
                <Route path="/notifications" element={<DriverNotifications />} />
                <Route path="/settings" element={<DriverSettings />} />
                <Route path="/order/:orderId" element={<OrderDetails />} />
            </Routes>

            <BottomNavigation />

            {/* Global Notification Container if needed, though DriverHome has its own logic, 
                we might want a global one for background notifications if we lift state. 
                For now, we keep it simple. */}
        </div>
    );
};

export default DriverLayout;
