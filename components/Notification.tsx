import React, { useEffect, useState } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export interface NotificationProps {
    id: string;
    type: 'success' | 'error' | 'info' | 'warning';
    title: string;
    message: string;
    duration?: number;
    onClose: (id: string) => void;
}

export const Notification: React.FC<NotificationProps> = ({
    id,
    type,
    title,
    message,
    duration = 5000,
    onClose,
}) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Trigger animation
        setTimeout(() => setIsVisible(true), 10);

        // Auto dismiss
        if (duration > 0) {
            const timer = setTimeout(() => {
                handleClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [duration]);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(() => onClose(id), 300);
    };

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle className="text-green-500" size={20} />;
            case 'error':
                return <AlertCircle className="text-red-500" size={20} />;
            case 'warning':
                return <AlertCircle className="text-yellow-500" size={20} />;
            default:
                return <Info className="text-blue-500" size={20} />;
        }
    };

    const getBgColor = () => {
        switch (type) {
            case 'success':
                return 'bg-green-50 border-green-200';
            case 'error':
                return 'bg-red-50 border-red-200';
            case 'warning':
                return 'bg-yellow-50 border-yellow-200';
            default:
                return 'bg-blue-50 border-blue-200';
        }
    };

    return (
        <div
            className={`
        ${getBgColor()}
        border rounded-lg shadow-lg p-4 mb-3 min-w-[300px] max-w-md
        transition-all duration-300 transform
        ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'}
      `}
        >
            <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">{getIcon()}</div>
                <div className="flex-1">
                    <h4 className="font-bold text-sm text-secondary mb-1">{title}</h4>
                    <p className="text-xs text-stone-600">{message}</p>
                </div>
                <button
                    onClick={handleClose}
                    className="shrink-0 text-stone-400 hover:text-stone-600 transition-colors"
                >
                    <X size={16} />
                </button>
            </div>
        </div>
    );
};

export const NotificationContainer: React.FC<{ notifications: NotificationProps[] }> = ({
    notifications,
}) => {
    return (
        <div className="fixed top-4 right-4 z-[9999] pointer-events-none">
            <div className="pointer-events-auto">
                {notifications.map((notification) => (
                    <Notification key={notification.id} {...notification} />
                ))}
            </div>
        </div>
    );
};
