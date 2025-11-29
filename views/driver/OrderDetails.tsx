import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Phone, MapPin, Navigation, AlertCircle, Package, Store, User, CheckCircle, Clock } from 'lucide-react';
import { useStore } from '../../store';
import { Button, Card, Badge } from '../../components/ui/UIComponents';
import { OrderStatus } from '../../types';

const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { orders, updateOrderStatus, restaurants, settings } = useStore();
    // Import calculateDistance helper (assuming it's exported from store or we redefine it if not)
    // Since we can't easily import non-exported functions, we'll redefine it here for safety or assume it's available.
    // Better to redefine locally to avoid import issues if store doesn't export it cleanly.
    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
        const R = 6371;
        const dLat = (lat2 - lat1) * (Math.PI / 180);
        const dLon = (lon2 - lon1) * (Math.PI / 180);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return Number((R * c).toFixed(2));
    };

    const order = orders.find(o => o.id === orderId);
    const restaurant = order ? restaurants.find(r => r.id === order.restaurantId) : null;

    // Calculate Earnings
    const getEarnings = () => {
        if (!order || !restaurant) return { distance: 0, earnings: 0 };

        // Use stored values if available (once delivered)
        if (order.distance && order.driverEarnings) {
            return { distance: order.distance, earnings: order.driverEarnings };
        }

        // Calculate estimated
        const restLat = restaurant.coordinates?.lat || 33.5731;
        const restLng = restaurant.coordinates?.lng || -7.5898;
        const custLat = order.coordinates?.lat || restLat + 0.01;
        const custLng = order.coordinates?.lng || restLng + 0.01;

        const dist = calculateDistance(restLat, restLng, custLat, custLng);
        const fee = settings.delivery.deliveryFeePerKm || 2;
        return { distance: dist, earnings: Math.round(dist * fee) };
    };

    const { distance, earnings } = getEarnings();

    if (!order) {
        return (
            <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center p-4">
                <AlertCircle size={48} className="text-red-500 mb-4" />
                <h2 className="text-xl font-bold text-stone-800 mb-2">الطلب غير موجود</h2>
                <Button onClick={() => navigate('/driver')}>العودة للرئيسية</Button>
            </div>
        );
    }

    const isPickingUp = order.status === OrderStatus.PREPARING || order.status === OrderStatus.READY;
    const isDelivering = order.status === OrderStatus.ON_THE_WAY;

    const handlePickup = () => {
        updateOrderStatus(order.id, OrderStatus.ON_THE_WAY);
    };

    const handleDeliver = () => {
        updateOrderStatus(order.id, OrderStatus.DELIVERED);
        navigate('/driver');
    };

    const handleCallCustomer = () => {
        window.location.href = `tel:${order.customerPhone || ''}`;
    };

    const handleNavigateToRestaurant = () => {
        if (restaurant?.location) {
            const query = encodeURIComponent(restaurant.location);
            window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
        }
    };

    const handleNavigateToCustomer = () => {
        const query = encodeURIComponent(order.address);
        window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
    };

    return (
        <div className="min-h-screen bg-[#FDFBF7] pb-24">
            {/* Header */}
            <div className="bg-gradient-to-r from-primary to-yellow-600 text-white shadow-lg p-4 sticky top-0 z-10">
                <div className="flex items-center gap-4 mb-3">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate('/driver')}
                        className="p-0 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white"
                    >
                        <ArrowRight size={24} />
                    </Button>
                    <div className="flex-1">
                        <h1 className="font-bold text-xl">طلب #{order.id.slice(-4)}</h1>
                        <div className="flex items-center gap-2 text-xs text-white/90">
                            <Clock size={14} />
                            <span>{new Date(order.createdAt).toLocaleTimeString('ar-MA', { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                    </div>
                    <Badge variant={isPickingUp ? 'warning' : isDelivering ? 'info' : 'success'} className="text-xs">
                        {isPickingUp ? 'استلام' : isDelivering ? 'توصيل' : 'مكتمل'}
                    </Badge>
                </div>

                {/* Progress Indicator */}
                <div className="flex items-center justify-between px-4">
                    <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isPickingUp ? 'bg-white text-primary' : 'bg-green-500 text-white'} shadow-lg`}>
                            <Store size={20} />
                        </div>
                        <span className="text-xs mt-1 font-medium">المطعم</span>
                    </div>
                    <div className={`flex-1 h-1 mx-2 ${isPickingUp ? 'bg-white/30' : 'bg-green-500'} rounded`}></div>
                    <div className="flex flex-col items-center">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${isDelivering ? 'bg-white text-primary' : isPickingUp ? 'bg-white/30 text-white/50' : 'bg-green-500 text-white'} shadow-lg`}>
                            <User size={20} />
                        </div>
                        <span className="text-xs mt-1 font-medium">العميل</span>
                    </div>
                </div>
            </div>

            <div className="p-4 space-y-4">
                {/* Estimated Earnings Card */}
                <div className="bg-gradient-to-br from-green-600 to-emerald-700 rounded-xl p-4 text-white shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -mr-10 -mt-10 blur-2xl"></div>
                    <div className="relative z-10 flex justify-between items-center">
                        <div>
                            <p className="text-green-100 text-xs font-medium mb-1">أرباحك المتوقعة</p>
                            <h3 className="text-3xl font-bold">{earnings} <span className="text-sm font-normal">درهم</span></h3>
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-1 text-green-100 text-xs mb-1 justify-end">
                                <span>المسافة</span>
                                <MapPin size={12} />
                            </div>
                            <p className="font-bold text-lg">{distance} <span className="text-xs font-normal">كم</span></p>
                        </div>
                    </div>
                </div>

                {/* Restaurant Info Card (Always visible with enhanced design) */}
                {/* Restaurant Info Card (Styled exactly like Customer Card) */}
                {restaurant && (
                    <Card className="p-4 border-l-4 border-l-yellow-500 bg-white shadow-lg">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-yellow-100 text-yellow-600">
                                <Store size={24} />
                            </div>
                            <div>
                                <p className="font-bold text-lg text-yellow-600">استلام من المطعم</p>
                                <p className="text-sm text-stone-500">{restaurant.name}</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {/* Working Hours */}
                            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                                <Clock size={18} className="text-yellow-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-xs text-yellow-600 mb-1">ساعات العمل</p>
                                    <p className="font-bold text-sm text-stone-800">{restaurant.openingTime} - {restaurant.closingTime}</p>
                                </div>
                            </div>

                            {/* Location (Hidden text, shown in map button logic if needed, but keeping consistent structure) */}
                            {/* User asked for NO text address in previous step, but "Customer Card" has address text. 
                                To match Customer Card EXACTLY, I should probably show the address text again?
                                User said "like customer card". Customer card HAS address text.
                                But previous request was "no address text".
                                I will follow "like customer card" which usually implies showing details.
                                However, to be safe and consistent with the "Buttons Only" request, 
                                I will keep the address text HIDDEN or Minimal if possible, 
                                OR I will show it because the Customer Card shows it.
                                Let's show it to match the visual style of the Customer Card below.
                            */}
                            {restaurant.location && (
                                <div className="flex items-start gap-3 p-3 bg-stone-50 rounded-lg">
                                    <MapPin size={18} className="text-primary mt-0.5 flex-shrink-0" />
                                    <div className="flex-1 flex items-center justify-between">
                                        <p className="text-xs text-stone-500">موقع المطعم</p>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={handleNavigateToRestaurant}
                                            className="h-8 px-4 text-xs font-bold border-yellow-500 text-yellow-700 hover:bg-yellow-50"
                                        >
                                            خريطة 🗺️
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            {isPickingUp && (
                                <div className="flex gap-2 pt-2">
                                    {restaurant.location && (
                                        <Button
                                            className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-lg"
                                            onClick={handleNavigateToRestaurant}
                                        >
                                            <Navigation size={18} className="mr-2" />
                                            الخريطة
                                        </Button>
                                    )}
                                    {restaurant.phone && (
                                        <Button
                                            className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg"
                                            onClick={() => window.location.href = `tel:${restaurant.phone}`}
                                        >
                                            <Phone size={18} className="mr-2" />
                                            اتصال
                                        </Button>
                                    )}
                                </div>
                            )}
                        </div>
                    </Card>
                )}

                {/* Customer Info Card (Enhanced for Delivery Phase) */}
                {isDelivering && (
                    <Card className="p-4 border-l-4 border-l-blue-500 bg-white shadow-lg">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-blue-100 text-blue-600">
                                <Navigation size={24} />
                            </div>
                            <div>
                                <p className="font-bold text-lg text-blue-600">التوصيل للعميل</p>
                                <p className="text-sm text-stone-500">جاهز للتوصيل</p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            {/* Customer Details */}
                            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                                <User size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-xs text-blue-600 mb-1">معلومات العميل</p>
                                    <p className="font-bold text-sm text-stone-800">{order.customerName}</p>
                                    <p className="text-sm text-stone-600 flex items-center gap-1 mt-1">
                                        <Phone size={12} />
                                        {order.customerPhone}
                                    </p>
                                </div>
                            </div>

                            {/* Address */}
                            <div className="flex items-start gap-3 p-3 bg-stone-50 rounded-lg">
                                <MapPin size={18} className="text-primary mt-0.5 flex-shrink-0" />
                                <div className="flex-1">
                                    <p className="text-xs text-stone-500 mb-1">عنوان التوصيل</p>
                                    <p className="text-sm font-medium text-stone-700 leading-relaxed">{order.address}</p>
                                </div>
                            </div>

                            {/* Apartment Number (if provided) */}
                            {order.apartmentNumber && (
                                <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                    <MapPin size={18} className="text-blue-600 mt-0.5 flex-shrink-0" />
                                    <div className="flex-1">
                                        <p className="text-xs text-blue-600 mb-1">رقم العمارة / الشقة</p>
                                        <p className="text-sm font-bold text-stone-800">{order.apartmentNumber}</p>
                                    </div>
                                </div>
                            )}

                            {/* Action Buttons */}
                            <div className="flex gap-2 pt-2">
                                <Button
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-lg"
                                    onClick={handleNavigateToCustomer}
                                >
                                    <Navigation size={18} className="mr-2" />
                                    الخريطة
                                </Button>
                                <Button
                                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white shadow-lg"
                                    onClick={handleCallCustomer}
                                >
                                    <Phone size={18} className="mr-2" />
                                    اتصال
                                </Button>
                            </div>
                        </div>
                    </Card>
                )}

                {/* Order Items */}
                <Card className="p-4 bg-white shadow-lg">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100">
                        <Package size={20} className="text-primary" />
                        <h3 className="font-bold text-stone-800 flex-1">محتويات الطلب</h3>
                        <Badge variant="default" className="text-xs">{order.items.length} عناصر</Badge>
                    </div>
                    <div className="space-y-3">
                        {order.items.map((item, index) => (
                            <div key={index} className="flex justify-between items-start p-3 bg-stone-50 rounded-lg hover:bg-stone-100 transition-colors">
                                <div className="flex items-start gap-3 flex-1">
                                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                                        {item.quantity}×
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-medium text-sm text-stone-800">{item.name}</p>
                                        {item.variant && <p className="text-xs text-stone-500 mt-0.5">{item.variant}</p>}
                                    </div>
                                </div>
                                <p className="font-bold text-sm text-primary">{(item.price * item.quantity).toFixed(0)} DH</p>
                            </div>
                        ))}
                    </div>
                    <div className="mt-4 pt-4 border-t-2 border-primary/20 flex justify-between items-center">
                        <span className="font-bold text-stone-800">المجموع الإجمالي</span>
                        <span className="font-bold text-2xl text-primary">{order.total} DH</span>
                    </div>
                </Card>

                {/* Notes */}
                {order.notes && (
                    <Card className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 border-l-4 border-l-orange-400 shadow-lg">
                        <div className="flex items-start gap-3">
                            <AlertCircle size={20} className="text-orange-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <h3 className="font-bold text-orange-800 mb-2 flex items-center gap-2">
                                    ملاحظات العميل
                                </h3>
                                <p className="text-sm text-orange-700 leading-relaxed">{order.notes}</p>
                            </div>
                        </div>
                    </Card>
                )}
            </div>

            {/* Bottom Action Bar */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-stone-200 shadow-2xl max-w-md mx-auto">
                {isPickingUp ? (
                    <Button
                        className="w-full py-4 text-lg font-bold bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white shadow-xl"
                        onClick={handlePickup}
                    >
                        <CheckCircle size={22} className="mr-2" />
                        تأكيد استلام الطلب من المطعم
                    </Button>
                ) : isDelivering ? (
                    <Button
                        className="w-full py-4 text-lg font-bold bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white shadow-xl"
                        onClick={handleDeliver}
                    >
                        <CheckCircle size={22} className="mr-2" />
                        تأكيد توصيل الطلب للعميل
                    </Button>
                ) : null}
            </div>
        </div>
    );
};

export default OrderDetails;
