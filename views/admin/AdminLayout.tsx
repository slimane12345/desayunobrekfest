
import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Users, Bike, Settings, LogOut, Bell, Search, Map as MapIcon, ChevronRight, UtensilsCrossed, Coffee, Plus, Edit, Trash2, X, Check, Eye, EyeOff, ToggleLeft, ToggleRight, Clock, CreditCard, Phone, BadgePercent, Upload, Layers, Database, AlertTriangle, WifiOff, MapPin, Image as ImageIcon, User, Circle, Package } from 'lucide-react';
import { BannersView } from './Banners';
import { useStore } from '../../store';
import { cn, Card, Badge, Button, Input } from '../../components/ui/UIComponents';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import { OrderStatus, Restaurant, Product, PlatformSettings, PromoCode } from '../../types';
import { NotificationContainer, NotificationProps } from '../../components/Notification';
import { playNotificationSound } from '../../utils/notifications';

// --- COMPONENTS FOR ADMIN ---

const SidebarItem = ({ icon: Icon, label, path, active }: any) => (
  <Link to={path}>
    <div className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all mb-1",
      active ? "bg-primary text-white shadow-lg shadow-primary/20" : "text-stone-500 hover:bg-stone-100 hover:text-secondary"
    )}>
      <Icon size={20} />
      <span className="font-medium">{label}</span>
      {active && <ChevronRight size={16} className="ml-auto" />}
    </div>
  </Link>
);

const AdminSidebar = () => {
  const location = useLocation();
  const isActive = (p: string) => location.pathname === p;

  return (
    <div className="w-64 bg-white border-r border-stone-100 h-screen fixed left-0 top-0 flex flex-col z-20 hidden md:flex">
      <div className="p-8">
        <h1 className="text-2xl font-serif font-bold text-primary">Desayuno<span className="text-secondary text-xs block font-sans font-light tracking-widest mt-1">ADMIN</span></h1>
      </div>

      <div className="flex-1 px-4 overflow-y-auto">
        <p className="px-4 text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2 mt-2">Overview</p>
        <SidebarItem icon={LayoutDashboard} label="Dashboard" path="/admin" active={location.pathname === '/admin'} />
        <SidebarItem icon={MapIcon} label="Live Map" path="/admin/map" active={isActive('/admin/map')} />

        <p className="px-4 text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2 mt-6">Management</p>
        <SidebarItem icon={ShoppingBag} label="Orders" path="/admin/orders" active={isActive('/admin/orders')} />
        <SidebarItem icon={UtensilsCrossed} label="Restaurants" path="/admin/restaurants" active={isActive('/admin/restaurants')} />
        <SidebarItem icon={Coffee} label="Menu & Products" path="/admin/products" active={isActive('/admin/products')} />
        <SidebarItem icon={ImageIcon} label="Banners" path="/admin/banners" active={isActive('/admin/banners')} />
        <SidebarItem icon={Users} label="Clients" path="/admin/clients" active={isActive('/admin/clients')} />
        <SidebarItem icon={Bike} label="Drivers" path="/admin/drivers" active={isActive('/admin/drivers')} />

        <p className="px-4 text-xs font-semibold text-stone-400 uppercase tracking-wider mb-2 mt-6">System</p>
        <SidebarItem icon={Settings} label="Settings" path="/admin/settings" active={isActive('/admin/settings')} />
      </div>

      <div className="p-4 border-t border-stone-100">
        <Link to="/">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-colors cursor-pointer">
            <LogOut size={20} />
            <span className="font-medium">Logout</span>
          </div>
        </Link>
      </div>
    </div>
  );
};

// --- DASHBOARD VIEW ---
const DashboardHome = () => {
  const { orders, products } = useStore();

  // Stats
  const totalRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const activeOrders = orders.filter(o => o.status !== OrderStatus.DELIVERED && o.status !== OrderStatus.CANCELLED).length;

  const data = [
    { name: 'Mon', revenue: 4000 },
    { name: 'Tue', revenue: 3000 },
    { name: 'Wed', revenue: 2000 },
    { name: 'Thu', revenue: 2780 },
    { name: 'Fri', revenue: 1890 },
    { name: 'Sat', revenue: 6390 },
    { name: 'Sun', revenue: 7490 },
  ];

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="p-6">
          <p className="text-stone-500 text-sm font-medium">Total Revenue</p>
          <h3 className="text-3xl font-bold text-secondary mt-2">{totalRevenue} MAD</h3>
          <div className="mt-4 text-xs text-green-600 bg-green-50 inline-block px-2 py-1 rounded">+12.5% from last week</div>
        </Card>
        <Card className="p-6">
          <p className="text-stone-500 text-sm font-medium">Active Orders</p>
          <h3 className="text-3xl font-bold text-secondary mt-2">{activeOrders}</h3>
          <div className="mt-4 text-xs text-primary bg-yellow-50 inline-block px-2 py-1 rounded">Processing now</div>
        </Card>
        <Card className="p-6">
          <p className="text-stone-500 text-sm font-medium">Drivers Online</p>
          <h3 className="text-3xl font-bold text-secondary mt-2">8</h3>
          <div className="mt-4 text-xs text-stone-500">Out of 12 registered</div>
        </Card>
        <Card className="p-6">
          <p className="text-stone-500 text-sm font-medium">Total Clients</p>
          <h3 className="text-3xl font-bold text-secondary mt-2">1,204</h3>
          <div className="mt-4 text-xs text-green-600 bg-green-50 inline-block px-2 py-1 rounded">+4 new today</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="font-serif text-xl font-bold mb-6">Revenue Analytics</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D4AF37" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#D4AF37" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E5E5" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                <Area type="monotone" dataKey="revenue" stroke="#D4AF37" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Top Products */}
        <Card className="p-6">
          <h3 className="font-serif text-xl font-bold mb-6">Top Selling</h3>
          <div className="space-y-4">
            {products.slice(0, 4).map((p, i) => (
              <div key={p.id} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-stone-100 overflow-hidden">
                  <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-sm text-secondary truncate">{p.name}</p>
                  <p className="text-xs text-stone-400">{340 - (i * 45)} sales</p>
                </div>
                <div className="font-bold text-sm text-primary">{p.price} DH</div>
              </div>
            ))}
            {products.length === 0 && <p className="text-stone-400 text-sm italic">No products data yet.</p>}
          </div>
          <Button variant="ghost" className="w-full mt-6 text-sm">View Full Report</Button>
        </Card>
      </div>
    </div>
  );
};

// --- ORDERS VIEW ---
const OrdersView = () => {
  const { orders, updateOrderStatus, assignDriver, drivers, products } = useStore();
  const [expandedOrderId, setExpandedOrderId] = React.useState<string | null>(null);

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING: return 'warning';
      case OrderStatus.PREPARING: return 'info';
      case OrderStatus.ON_THE_WAY: return 'info';
      case OrderStatus.DELIVERED: return 'success';
      case OrderStatus.CANCELLED: return 'danger';
      default: return 'default';
    }
  };

  const toggleOrderDetails = (orderId: string) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold">Orders Management</h2>
        <Button variant="primary" size="sm">Export CSV</Button>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Order ID</th>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Customer</th>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Items</th>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Total</th>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Status</th>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Driver</th>
                <th className="p-4 text-xs font-semibold text-stone-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {orders.map(order => (
                <React.Fragment key={order.id}>
                  <tr
                    className="hover:bg-stone-50/50 transition-colors cursor-pointer"
                    onClick={() => toggleOrderDetails(order.id)}
                  >
                    <td className="p-4 font-mono text-sm text-secondary">#{order.id.includes('-') ? order.id.split('-')[1] : order.id.slice(0, 6)}</td>
                    <td className="p-4">
                      <p className="text-sm font-medium">{order.customerName}</p>
                      <p className="text-xs text-stone-400 truncate w-32">{order.address}</p>
                    </td>
                    <td className="p-4 text-sm text-stone-600">{order.items?.length || 0} items</td>
                    <td className="p-4 font-bold text-sm">{order.total} DH</td>
                    <td className="p-4">
                      <Badge variant={getStatusColor(order.status)}>{order.status.replace('_', ' ')}</Badge>
                    </td>
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      {/* Driver Assignment/Reassignment Dropdown */}
                      <select
                        className="w-full h-9 text-xs border border-stone-200 rounded-lg px-3 bg-white hover:border-primary/50 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                        value={order.driverId || ''}
                        onChange={(e) => {
                          if (e.target.value) {
                            assignDriver(order.id, e.target.value);
                          }
                        }}
                        disabled={order.status === OrderStatus.DELIVERED || order.status === OrderStatus.CANCELLED}
                      >
                        <option value="">-- اختر السائق --</option>
                        {drivers.map(d => (
                          <option key={d.id} value={d.id}>
                            {d.name} {d.status === 'ONLINE' ? '🟢' : d.status === 'BUSY' ? '🟡' : '⚪'}
                          </option>
                        ))}
                      </select>
                      {order.driverId && (
                        <p className="text-[10px] text-stone-400 mt-1">
                          Current: {drivers.find(d => d.id === order.driverId)?.name || 'Unknown'}
                        </p>
                      )}
                    </td>
                    <td className="p-4" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-2">
                        {order.status === OrderStatus.PENDING && (
                          <Button
                            variant="primary" size="sm" className="h-8 px-3 text-xs"
                            onClick={() => updateOrderStatus(order.id, OrderStatus.PREPARING)}
                          >Accept</Button>
                        )}
                        {order.status === OrderStatus.PREPARING && (
                          <Button
                            variant="outline" size="sm" className="h-8 px-3 text-xs"
                            onClick={() => updateOrderStatus(order.id, OrderStatus.READY)}
                          >Mark Ready</Button>
                        )}
                        {order.status === OrderStatus.ON_THE_WAY && (
                          <Button variant="ghost" size="sm" className="h-8 px-3 text-xs" disabled>In Transit</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                  {expandedOrderId === order.id && (
                    <tr>
                      <td colSpan={7} className="p-0 bg-stone-50/50">
                        <div className="p-6 space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Customer Information */}
                            <Card className="p-4">
                              <h4 className="font-bold text-sm text-secondary mb-3 flex items-center gap-2">
                                <User size={16} className="text-primary" />
                                معلومات العميل
                              </h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-stone-500">الاسم:</span>
                                  <span className="font-medium">{order.customerName}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-stone-500">الهاتف:</span>
                                  <span className="font-medium">{order.phone || 'N/A'}</span>
                                </div>
                                <div className="flex flex-col gap-1">
                                  <span className="text-stone-500">العنوان:</span>
                                  <span className="font-medium text-xs">{order.address}</span>
                                </div>
                              </div>
                            </Card>

                            {/* Order Summary */}
                            <Card className="p-4">
                              <h4 className="font-bold text-sm text-secondary mb-3 flex items-center gap-2">
                                <ShoppingBag size={16} className="text-primary" />
                                ملخص الطلب
                              </h4>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span className="text-stone-500">المجموع الفرعي:</span>
                                  <span className="font-medium">{(order.total - (order.deliveryFee || 0)).toFixed(2)} DH</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-stone-500">رسوم التوصيل:</span>
                                  <span className="font-medium">{order.deliveryFee || 0} DH</span>
                                </div>
                                <div className="flex justify-between pt-2 border-t border-stone-200">
                                  <span className="font-bold">الإجمالي:</span>
                                  <span className="font-bold text-primary">{order.total} DH</span>
                                </div>
                                {order.driverId && (
                                  <div className="flex justify-between pt-2 border-t border-stone-200">
                                    <span className="text-stone-500">السائق:</span>
                                    <span className="font-medium">{drivers.find(d => d.id === order.driverId)?.name || 'Unknown'}</span>
                                  </div>
                                )}
                              </div>
                            </Card>
                          </div>

                          {/* Order Items */}
                          <Card className="p-4">
                            <h4 className="font-bold text-sm text-secondary mb-3 flex items-center gap-2">
                              <Coffee size={16} className="text-primary" />
                              تفاصيل المنتجات
                            </h4>
                            <div className="space-y-3">
                              {order.items?.map((item, idx) => {
                                const product = products.find(p => p.id === item.id);
                                return (
                                  <div key={idx} className="flex items-center gap-3 pb-3 border-b border-stone-100 last:border-0">
                                    <div className="w-12 h-12 rounded-lg bg-stone-100 overflow-hidden shrink-0">
                                      <img
                                        src={product?.image || item.image || 'https://placehold.co/100x100?text=Food'}
                                        alt={item.name}
                                        className="w-full h-full object-cover"
                                      />
                                    </div>
                                    <div className="flex-1">
                                      <p className="font-medium text-sm">{item.name}</p>
                                      <p className="text-xs text-stone-400">{item.price} DH × {item.quantity}</p>
                                    </div>
                                    <div className="font-bold text-sm text-primary">
                                      {(item.price * item.quantity).toFixed(2)} DH
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </Card>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-stone-400">No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// --- RESTAURANTS MANAGEMENT VIEW ---
const RestaurantsView = () => {
  const { restaurants, addRestaurant, updateRestaurant, deleteRestaurant } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [currentRest, setCurrentRest] = useState<Partial<Restaurant>>({});

  const handleSave = () => {
    if (!currentRest.name) return;

    if (currentRest.id) {
      updateRestaurant(currentRest.id, currentRest);
    } else {
      addRestaurant(currentRest as Omit<Restaurant, 'id' | 'rating'>);
    }
    setIsEditing(false);
    setCurrentRest({});
  };

  const openAdd = () => {
    setCurrentRest({
      isActive: true,
      openingTime: '08:00',
      closingTime: '22:00',
      categories: [],
      deliveryZones: [],
      deliveryTime: '30-45 min',
      minOrder: 0,
      image: '',
      coverImage: ''
    });
    setIsEditing(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold">Restaurants Management</h2>
        <Button onClick={openAdd}><Plus size={16} className="mr-2" /> Add Restaurant</Button>
      </div>

      {isEditing && (
        <Card className="p-6 mb-6 bg-stone-50 border-primary/20">
          <h3 className="font-bold mb-4">{currentRest.id ? 'Edit Restaurant' : 'New Restaurant'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="text-xs font-medium text-stone-500">Name</label>
              <Input value={currentRest.name || ''} onChange={e => setCurrentRest({ ...currentRest, name: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Delivery Time Estimate</label>
              <Input value={currentRest.deliveryTime || ''} onChange={e => setCurrentRest({ ...currentRest, deliveryTime: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Min Order (DH)</label>
              <Input type="number" value={currentRest.minOrder || ''} onChange={e => setCurrentRest({ ...currentRest, minOrder: Number(e.target.value) })} />
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-xs font-medium text-stone-500">Open</label>
                <Input type="time" value={currentRest.openingTime || ''} onChange={e => setCurrentRest({ ...currentRest, openingTime: e.target.value })} />
              </div>
              <div className="flex-1">
                <label className="text-xs font-medium text-stone-500">Close</label>
                <Input type="time" value={currentRest.closingTime || ''} onChange={e => setCurrentRest({ ...currentRest, closingTime: e.target.value })} />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500 mb-1 block">Logo Upload</label>
              <div className="flex gap-2">
                <Input value={currentRest.image || ''} onChange={e => setCurrentRest({ ...currentRest, image: e.target.value })} placeholder="https://... (Image URL)" />
                <div className="w-12 h-12 bg-stone-200 rounded-lg flex items-center justify-center shrink-0 border border-stone-300">
                  {currentRest.image ? <img src={currentRest.image} className="w-full h-full object-cover rounded-lg" /> : <Upload size={16} className="text-stone-400" />}
                </div>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500 mb-1 block">Cover Image Upload</label>
              <div className="flex gap-2">
                <Input value={currentRest.coverImage || ''} onChange={e => setCurrentRest({ ...currentRest, coverImage: e.target.value })} placeholder="https://... (Cover URL)" />
                <div className="w-20 h-12 bg-stone-200 rounded-lg flex items-center justify-center shrink-0 border border-stone-300">
                  {currentRest.coverImage ? <img src={currentRest.coverImage} className="w-full h-full object-cover rounded-lg" /> : <Upload size={16} className="text-stone-400" />}
                </div>
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500 mb-2 block">الموقع الجغرافي</label>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Input
                    value={currentRest.location || ''}
                    onChange={e => setCurrentRest({ ...currentRest, location: e.target.value })}
                    placeholder="مثال: شارع الزرقطوني، معاريف، الدار البيضاء"
                    className="pr-10"
                  />
                  {currentRest.location && (
                    <button
                      type="button"
                      onClick={() => setCurrentRest({ ...currentRest, location: '' })}
                      className="absolute left-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-red-500 transition-colors"
                      title="مسح"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    // Open Google Maps in location picker mode
                    const currentLocation = currentRest.location || 'Casablanca, Morocco';
                    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(currentLocation)}`;
                    window.open(mapsUrl, '_blank', 'width=800,height=600');

                    // Show instructions
                    setTimeout(() => {
                      const instructions = `📍 كيفية اختيار الموقع:\n\n` +
                        `1. ابحث عن موقع المطعم في الخريطة.\n` +
                        `2. انسخ العنوان أو الرابط.\n` +
                        `3. الصقه في خانة الموقع هنا.`;
                      alert(instructions);
                    }, 1000);
                  }}
                  title="فتح الخريطة"
                >
                  <MapPin size={18} />
                </Button>
              </div>

              {/* Smart Link Parser */}
              <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                <label className="text-xs font-bold text-blue-700 mb-1 block">
                  ✨ استخراج تلقائي للإحداثيات
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="الصق رابط خرائط جوجل هنا (Google Maps Link)"
                    className="bg-white text-xs"
                    onChange={(e) => {
                      const url = e.target.value;
                      // Regex to find coordinates in Google Maps URL (e.g., @33.5731,-7.5898)
                      const regex = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
                      const match = url.match(regex);
                      if (match) {
                        const lat = parseFloat(match[1]);
                        const lng = parseFloat(match[2]);
                        setCurrentRest({
                          ...currentRest,
                          coordinates: { lat, lng }
                        });
                        // Optional: Clear input or show success indicator
                      }
                    }}
                  />
                </div>
                <p className="text-[10px] text-blue-600 mt-1">
                  * انسخ الرابط من شريط العنوان في المتصفح والصقه هنا ليتم ملء الإحداثيات تلقائياً.
                </p>
              </div>

              {/* GPS Coordinates */}
              <div className="grid grid-cols-2 gap-4 mt-2">
                <div>
                  <label className="text-xs font-medium text-stone-500">Latitude (خط العرض)</label>
                  <Input
                    type="number"
                    step="any"
                    placeholder="e.g. 33.5731"
                    value={currentRest.coordinates?.lat || ''}
                    onChange={e => setCurrentRest({
                      ...currentRest,
                      coordinates: {
                        lng: currentRest.coordinates?.lng || 0,
                        lat: parseFloat(e.target.value)
                      }
                    })}
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-stone-500">Longitude (خط الطول)</label>
                  <Input
                    type="number"
                    step="any"
                    placeholder="e.g. -7.5898"
                    value={currentRest.coordinates?.lng || ''}
                    onChange={e => setCurrentRest({
                      ...currentRest,
                      coordinates: {
                        lat: currentRest.coordinates?.lat || 0,
                        lng: parseFloat(e.target.value)
                      }
                    })}
                  />
                </div>
              </div>

              <p className="text-[10px] text-stone-400 mt-1">
                * يمكنك الحصول على الإحداثيات من خرائط جوجل (كليك يمين على الموقع).
              </p>

              <div className="flex items-start gap-2 mt-2">
                <MapPin size={14} className="text-primary mt-0.5 flex-shrink-0" />
                <p className="text-xs text-stone-500">
                  يمكنك الكتابة مباشرة أو استخدام زر "اختر من الخريطة" لتحديد الموقع بدقة
                </p>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">رقم الهاتف</label>
              <Input
                type="tel"
                value={currentRest.phone || ''}
                onChange={e => setCurrentRest({ ...currentRest, phone: e.target.value })}
                placeholder="مثال: 0522-123456"
              />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500">Delivery Zones (Comma separated)</label>
              <Input
                value={currentRest.deliveryZones?.join(', ') || ''}
                onChange={e => setCurrentRest({ ...currentRest, deliveryZones: e.target.value.split(',').map(s => s.trim()) })}
                placeholder="e.g. Maarif, Anfa, Racine"
              />
            </div>
            <div className="md:col-span-2 flex items-center gap-2">
              <input type="checkbox" id="isActive" checked={currentRest.isActive} onChange={e => setCurrentRest({ ...currentRest, isActive: e.target.checked })} className="w-5 h-5 accent-primary" />
              <label htmlFor="isActive" className="font-medium text-sm">Restaurant Active</label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Details</Button>
          </div>
        </Card>
      )
      }

      <div className="grid grid-cols-1 gap-4">
        {restaurants.map(r => (
          <Card key={r.id} className="flex flex-col md:flex-row gap-4 p-4 items-center group hover:border-primary/30 transition-all">
            <div className="w-full md:w-32 h-32 bg-stone-100 rounded-lg overflow-hidden shrink-0 relative">
              <img src={r.image} alt={r.name} className="w-full h-full object-cover" />
              {!r.isActive && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">INACTIVE</div>}
            </div>
            <div className="flex-1 w-full">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{r.name}</h3>
                  <div className="flex gap-2 mt-1 text-xs text-stone-500">
                    <span className="flex items-center gap-1"><Clock size={12} /> {r.openingTime} - {r.closingTime}</span>
                    <span>• Min: {r.minOrder} DH</span>
                  </div>
                  {r.location && (
                    <div className="mt-1 flex items-center gap-1 text-xs text-stone-600">
                      <MapIcon size={12} className="text-primary" />
                      <span>{r.location}</span>
                    </div>
                  )}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {r.deliveryZones?.map((z, i) => <Badge key={i} variant="default">{z}</Badge>)}
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="sm" onClick={() => { setCurrentRest(r); setIsEditing(true); }}><Edit size={16} /></Button>
                  <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => deleteRestaurant(r.id)}><Trash2 size={16} /></Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
        {restaurants.length === 0 && (
          <div className="text-center py-12 bg-stone-50 rounded-xl border border-dashed border-stone-300">
            <UtensilsCrossed size={48} className="mx-auto text-stone-300 mb-4" />
            <p className="text-stone-500 font-medium">No restaurants yet.</p>
            <Button onClick={openAdd} variant="ghost" className="mt-2">Add your first restaurant</Button>
          </div>
        )}
      </div>
    </div >
  );
};

// --- PRODUCTS / MENU MANAGEMENT VIEW ---
const ProductsView = () => {
  const { products, categories, restaurants, addProduct, updateProduct, deleteProduct, addCategory, deleteCategory } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [currentProd, setCurrentProd] = useState<Partial<Product>>({});
  const [filterCat, setFilterCat] = useState('all');


  // Variant Group State
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupRequired, setNewGroupRequired] = useState(false);
  const [newGroupMulti, setNewGroupMulti] = useState(false);

  // Variant Option State (per group)
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [newOptionName, setNewOptionName] = useState('');
  const [newOptionPrice, setNewOptionPrice] = useState('');

  // Category Management State
  const [showCatManager, setShowCatManager] = useState(false);
  const [newCatName, setNewCatName] = useState('');

  const handleSave = () => {
    if (!currentProd.name) return;
    if (currentProd.id) {
      updateProduct(currentProd.id, currentProd);
    } else {
      addProduct(currentProd as Omit<Product, 'id'>);
    }
    setIsEditing(false);
    setCurrentProd({});
  };

  const openAdd = () => {
    setCurrentProd({
      inStock: true,
      isVisible: true,
      variants: [],
      category: categories[0]?.id || 'ftour',
      price: 0,
      stockCount: 100
    });
    setIsEditing(true);
  };

  const addGroup = () => {
    if (!newGroupName) return;
    const newGroup: any = {
      id: `g-${Date.now()}`,
      name: newGroupName,
      required: newGroupRequired,
      allowMultiple: newGroupMulti,
      options: []
    };

    const groups = currentProd.variantGroups || [];
    setCurrentProd({ ...currentProd, variantGroups: [...groups, newGroup] });

    setNewGroupName('');
    setNewGroupRequired(false);
    setNewGroupMulti(false);
  };

  const removeGroup = (groupId: string) => {
    const groups = currentProd.variantGroups || [];
    setCurrentProd({ ...currentProd, variantGroups: groups.filter(g => g.id !== groupId) });
  };

  const addOptionToGroup = (groupId: string) => {
    if (!newOptionName) return;

    const groups = currentProd.variantGroups || [];
    const updatedGroups = groups.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          options: [...g.options, { name: newOptionName, price: Number(newOptionPrice) || 0 }]
        };
      }
      return g;
    });

    setCurrentProd({ ...currentProd, variantGroups: updatedGroups });
    setNewOptionName('');
    setNewOptionPrice('');
  };

  const removeOptionFromGroup = (groupId: string, optionIndex: number) => {
    const groups = currentProd.variantGroups || [];
    const updatedGroups = groups.map(g => {
      if (g.id === groupId) {
        return {
          ...g,
          options: g.options.filter((_, i) => i !== optionIndex)
        };
      }
      return g;
    });
    setCurrentProd({ ...currentProd, variantGroups: updatedGroups });
  };

  const handleAddCategory = () => {
    if (newCatName) {
      addCategory(newCatName);
      setNewCatName('');
    }
  }

  const filteredProducts = products.filter(p => !p.isDeleted && (filterCat === 'all' || p.category === filterCat));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-serif font-bold">Menu Management</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCatManager(!showCatManager)}>
            <Layers size={16} className="mr-2" /> Categories
          </Button>
          <Button onClick={openAdd}><Plus size={16} className="mr-2" /> Add Product</Button>
        </div>
      </div>

      {showCatManager && (
        <Card className="p-4 bg-stone-50 border-primary/20 mb-4">
          <h3 className="font-bold mb-2 text-sm uppercase text-stone-500">Manage Categories</h3>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="New Category Name (e.g. Smoothies)"
              value={newCatName}
              onChange={e => setNewCatName(e.target.value)}
              className="h-10"
            />
            <Button onClick={handleAddCategory}>Add</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <div key={c.id} className="bg-white px-3 py-2 rounded border border-stone-200 flex items-center gap-2 text-sm">
                {c.name}
                <button onClick={() => deleteCategory(c.id)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
              </div>
            ))}
            {categories.length === 0 && <p className="text-xs text-stone-400">No categories. Add one to start.</p>}
          </div>
        </Card>
      )}

      {/* Categories Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setFilterCat('all')}
          className={cn(
            "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
            filterCat === 'all' ? "bg-primary text-white" : "bg-white border border-stone-200 hover:bg-stone-50"
          )}
        >
          All
        </button>
        {categories.map(c => (
          <button
            key={c.id}
            onClick={() => setFilterCat(c.id)}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all",
              filterCat === c.id ? "bg-primary text-white" : "bg-white border border-stone-200 hover:bg-stone-50"
            )}
          >
            {c.name}
          </button>
        ))}
      </div>

      {isEditing && (
        <Card className="p-6 mb-6 bg-stone-50 border-primary/20">
          <h3 className="font-bold mb-4">{currentProd.id ? 'Edit Product' : 'New Product'}</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500">Product Name</label>
              <Input value={currentProd.name || ''} onChange={e => setCurrentProd({ ...currentProd, name: e.target.value })} />
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500">Description</label>
              <textarea
                className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 text-sm"
                rows={3}
                value={currentProd.description || ''}
                onChange={e => setCurrentProd({ ...currentProd, description: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Price (DH)</label>
              <Input type="number" value={currentProd.price || ''} onChange={e => setCurrentProd({ ...currentProd, price: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Category</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none h-[50px]"
                value={currentProd.category || ''}
                onChange={e => setCurrentProd({ ...currentProd, category: e.target.value })}
              >
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">المطعم</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none h-[50px]"
                value={currentProd.restaurantId || ''}
                onChange={e => setCurrentProd({ ...currentProd, restaurantId: e.target.value })}
              >
                <option value="">-- اختر المطعم --</option>
                {restaurants.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="text-xs font-medium text-stone-500">Image URL</label>
              <div className="flex gap-2">
                <Input value={currentProd.image || ''} onChange={e => setCurrentProd({ ...currentProd, image: e.target.value })} />
                {currentProd.image && <div className="w-12 h-12 rounded overflow-hidden shrink-0 border border-stone-200"><img src={currentProd.image} className="w-full h-full object-cover" /></div>}
              </div>
            </div>

            <div className="md:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <label className="text-xs font-medium text-stone-500">Product Options & Groups</label>
              </div>

              {/* Add New Group */}
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                <h4 className="text-xs font-bold text-secondary mb-3 uppercase">Create Option Group</h4>
                <div className="flex flex-col md:flex-row gap-4 items-end">
                  <div className="flex-1 w-full">
                    <label className="text-[10px] text-stone-400 mb-1 block">Group Name</label>
                    <Input
                      placeholder="e.g. Choice of Bread, Extra Toppings"
                      value={newGroupName}
                      onChange={e => setNewGroupName(e.target.value)}
                      className="h-9 text-sm"
                    />
                  </div>
                  <div className="flex items-center gap-4 pb-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={newGroupRequired} onChange={e => setNewGroupRequired(e.target.checked)} className="w-4 h-4 accent-primary" />
                      <span className="text-xs font-medium">Required?</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={newGroupMulti} onChange={e => setNewGroupMulti(e.target.checked)} className="w-4 h-4 accent-primary" />
                      <span className="text-xs font-medium">Multi-Select?</span>
                    </label>
                  </div>
                  <Button size="sm" onClick={addGroup} type="button" className="h-9 px-4 w-full md:w-auto">Create Group</Button>
                </div>
              </div>

              {/* List Groups */}
              <div className="space-y-4">
                {currentProd.variantGroups?.map((group) => (
                  <div key={group.id} className="bg-white border border-stone-200 rounded-xl overflow-hidden shadow-sm">
                    <div className="bg-stone-50 px-4 py-3 border-b border-stone-100 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-sm text-secondary">{group.name}</h4>
                        <div className="flex gap-2">
                          {group.required && <Badge variant="danger" className="text-[10px] py-0">Required</Badge>}
                          {group.allowMultiple ? <Badge variant="info" className="text-[10px] py-0">Multi-Select</Badge> : <Badge variant="default" className="text-[10px] py-0">Single Select</Badge>}
                        </div>
                      </div>
                      <button onClick={() => removeGroup(group.id)} className="text-stone-400 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>

                    <div className="p-4">
                      {/* Options List */}
                      <div className="space-y-2 mb-4">
                        {group.options.map((opt, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm bg-stone-50 px-3 py-2 rounded-lg">
                            <span>{opt.name}</span>
                            <div className="flex items-center gap-3">
                              <span className="font-bold text-primary">+{opt.price} DH</span>
                              <button onClick={() => removeOptionFromGroup(group.id, idx)} className="text-stone-400 hover:text-red-500">
                                <X size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                        {group.options.length === 0 && <p className="text-xs text-stone-400 italic">No options in this group.</p>}
                      </div>

                      {/* Add Option Form */}
                      <div className="flex gap-2 items-end border-t border-stone-100 pt-3">
                        <div className="flex-1">
                          <Input
                            placeholder="Option Name"
                            value={activeGroupId === group.id ? newOptionName : ''}
                            onChange={e => { setActiveGroupId(group.id); setNewOptionName(e.target.value); }}
                            className="h-8 text-xs"
                          />
                        </div>
                        <div className="w-20">
                          <Input
                            type="number"
                            placeholder="Price"
                            value={activeGroupId === group.id ? newOptionPrice : ''}
                            onChange={e => { setActiveGroupId(group.id); setNewOptionPrice(e.target.value); }}
                            className="h-8 text-xs"
                          />
                        </div>
                        <Button
                          size="sm"
                          type="button"
                          className="h-8 px-3 text-xs"
                          onClick={() => {
                            if (activeGroupId === group.id) addOptionToGroup(group.id);
                          }}
                        >
                          Add
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-4 md:col-span-2">
              <div className="w-32">
                <label className="text-xs font-medium text-stone-500">Inventory Count</label>
                <Input type="number" value={currentProd.stockCount ?? 0} onChange={e => setCurrentProd({ ...currentProd, stockCount: Number(e.target.value) })} />
              </div>

              <label className="flex items-center gap-2 cursor-pointer mt-4">
                <div className={cn("w-10 h-6 rounded-full p-1 transition-colors", currentProd.inStock ? "bg-green-500" : "bg-stone-300")}>
                  <div className={cn("w-4 h-4 bg-white rounded-full shadow-sm transition-transform", currentProd.inStock ? "translate-x-4" : "")}></div>
                </div>
                <input type="checkbox" className="hidden" checked={currentProd.inStock} onChange={e => setCurrentProd({ ...currentProd, inStock: e.target.checked })} />
                <span className="text-sm font-medium">In Stock</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer mt-4">
                <div className={cn("w-10 h-6 rounded-full p-1 transition-colors", currentProd.isVisible ? "bg-primary" : "bg-stone-300")}>
                  <div className={cn("w-4 h-4 bg-white rounded-full shadow-sm transition-transform", currentProd.isVisible ? "translate-x-4" : "")}></div>
                </div>
                <input type="checkbox" className="hidden" checked={currentProd.isVisible} onChange={e => setCurrentProd({ ...currentProd, isVisible: e.target.checked })} />
                <span className="text-sm font-medium">Visible</span>
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save Product</Button>
          </div>
        </Card>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-stone-50 border-b border-stone-100">
            <tr>
              <th className="p-4 text-xs text-stone-500 uppercase">Product</th>
              <th className="p-4 text-xs text-stone-500 uppercase">Category</th>
              <th className="p-4 text-xs text-stone-500 uppercase">Restaurant</th>
              <th className="p-4 text-xs text-stone-500 uppercase">Price</th>
              <th className="p-4 text-xs text-stone-500 uppercase">Stock</th>
              <th className="p-4 text-xs text-stone-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredProducts.map(p => (
              <tr key={p.id} className="hover:bg-stone-50/50">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded bg-stone-100 overflow-hidden"><img src={p.image} className="w-full h-full object-cover" /></div>
                    <div>
                      <p className="font-medium text-sm">{p.name}</p>
                      <p className="text-xs text-stone-400 truncate max-w-[150px]">{p.description}</p>
                    </div>
                  </div>
                </td>
                <td className="p-4 text-sm text-secondary capitalize">
                  {categories.find(c => c.id === p.category)?.name || p.category}
                </td>
                <td className="p-4 text-sm text-stone-600">
                  {p.restaurantId ? (
                    <span className="flex items-center gap-1">
                      <UtensilsCrossed size={12} className="text-primary" />
                      {restaurants.find(r => r.id === p.restaurantId)?.name || 'Unknown'}
                    </span>
                  ) : (
                    <span className="text-stone-400 italic text-xs">No restaurant</span>
                  )}
                </td>
                <td className="p-4 font-bold text-sm">{p.price} DH</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <div className={cn("w-2 h-2 rounded-full", (p.inStock && (p.stockCount ?? 0) > 0) ? "bg-green-500" : "bg-red-500")}></div>
                    <div>
                      <p className="text-xs font-medium">{p.inStock ? 'In Stock' : 'Disabled'}</p>
                      <p className="text-[10px] text-stone-400">{p.stockCount} units</p>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm" onClick={() => updateProduct(p.id, { isVisible: !p.isVisible })} title="Toggle Visibility">
                      {p.isVisible ? <Eye size={16} className="text-primary" /> : <EyeOff size={16} className="text-stone-400" />}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => { setCurrentProd(p); setIsEditing(true); }}><Edit size={16} /></Button>
                    <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => deleteProduct(p.id)}><Trash2 size={16} /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-stone-400">No products found in this category.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// --- DRIVERS MANAGEMENT VIEW (PROFESSIONAL) ---
const DriversView = () => {
  const { drivers, orders, updateDriver, addDriverTransaction, driverTransactions } = useStore();

  // State
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<'ALL' | 'ONLINE' | 'OFFLINE' | 'BUSY'>('ALL');
  const [selectedDriver, setSelectedDriver] = React.useState<string | null>(null);
  const [showFinancialModal, setShowFinancialModal] = React.useState(false);
  const [showCashAdjustmentModal, setShowCashAdjustmentModal] = React.useState(false);
  const [financialAction, setFinancialAction] = React.useState<'BONUS' | 'DEDUCTION' | 'ADJUSTMENT'>('BONUS');
  const [financialAmount, setFinancialAmount] = React.useState('');
  const [financialReason, setFinancialReason] = React.useState('');
  const [cashAdjustmentAmount, setCashAdjustmentAmount] = React.useState('');

  // Helper Functions
  const getDriverOrders = (driverId: string) => {
    return orders.filter(o => o.driverId === driverId && o.status === OrderStatus.DELIVERED);
  };

  const getDriverStats = (driverId: string) => {
    const driverOrders = getDriverOrders(driverId);
    const totalOrders = driverOrders.length;
    const totalDistance = driverOrders.reduce((acc, o) => acc + (o.distance || 0), 0);
    const totalOrderValue = driverOrders.reduce((acc, o) => acc + (o.total || 0), 0);
    return { totalOrders, totalDistance, totalOrderValue };
  };

  const getDriverTodayStats = (driverId: string) => {
    const today = new Date().toDateString();
    const driver = drivers.find(d => d.id === driverId);
    const todayOrders = orders.filter(o => o.driverId === driverId && o.status === OrderStatus.DELIVERED && new Date(o.createdAt).toDateString() === today);

    let todayCash = todayOrders.reduce((acc, o) => acc + o.total, 0);
    const todayEarnings = todayOrders.reduce((acc, o) => acc + (o.driverEarnings || 0), 0);
    const todayCount = todayOrders.length;

    // Apply cash adjustment if it's for today
    if (driver?.todayCashAdjustment !== undefined && driver?.todayCashAdjustmentDate === today) {
      todayCash = driver.todayCashAdjustment;
    }

    return { todayCash, todayEarnings, todayCount };
  };

  // Filtered Drivers
  const filteredDrivers = drivers.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.phone.includes(searchQuery) ||
      d.id.includes(searchQuery);
    const matchesStatus = statusFilter === 'ALL' || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Global Stats
  const totalDrivers = drivers.length;
  const onlineDrivers = drivers.filter(d => d.status === 'ONLINE').length;
  const deliveringDrivers = drivers.filter(d => d.status === 'BUSY').length;
  const offlineDrivers = drivers.filter(d => d.status === 'OFFLINE').length;
  const totalEarningsPaid = drivers.reduce((acc, d) => acc + (d.totalPaid || 0), 0);

  // Financial Modal Handler
  const handleFinancialSubmit = async () => {
    if (!selectedDriver || !financialAmount || !financialReason) {
      alert('يرجى ملء جميع الحقول');
      return;
    }

    const amount = parseFloat(financialAmount);
    if (isNaN(amount) || amount <= 0) {
      alert('المبلغ غير صحيح');
      return;
    }

    const driver = drivers.find(d => d.id === selectedDriver);
    if (!driver) return;

    // Add transaction
    await addDriverTransaction({
      driverId: selectedDriver,
      type: financialAction,
      amount,
      reason: financialReason,
      adminId: 'admin' // In production, use actual admin ID
    });

    // Update driver earnings
    let newEarnings = driver.earnings;
    if (financialAction === 'BONUS') {
      newEarnings += amount;
    } else if (financialAction === 'DEDUCTION') {
      newEarnings -= amount;
    }

    await updateDriver(selectedDriver, { earnings: newEarnings });

    // Reset and close
    setShowFinancialModal(false);
    setFinancialAmount('');
    setFinancialReason('');
    alert('✅ تم تنفيذ العملية بنجاح');
  };

  // Cash Adjustment Handler
  const handleCashAdjustment = async () => {
    if (!selectedDriver || !cashAdjustmentAmount) {
      alert('يرجى إدخال المبلغ');
      return;
    }

    const amount = parseFloat(cashAdjustmentAmount);
    if (isNaN(amount) || amount < 0) {
      alert('المبلغ غير صحيح');
      return;
    }

    const today = new Date().toDateString();
    await updateDriver(selectedDriver, {
      todayCashAdjustment: amount,
      todayCashAdjustmentDate: today
    });

    // Reset and close
    setShowCashAdjustmentModal(false);
    setCashAdjustmentAmount('');
    alert('✅ تم تعديل النقد بنجاح');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-secondary">إدارة السائقين</h2>
          <p className="text-sm text-stone-500 mt-1">مراقبة وإدارة جميع السائقين في الوقت الفعلي</p>
        </div>
        <Button className="bg-primary hover:bg-primary/90">
          <Plus size={18} className="ml-2" />
          إضافة سائق جديد
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-blue-600 font-medium mb-1">إجمالي السائقين</p>
              <h3 className="text-2xl font-bold text-blue-700">{totalDrivers}</h3>
            </div>
            <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center">
              <Bike size={24} className="text-blue-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100 border-green-200 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-green-600 font-medium mb-1">متصل الآن</p>
              <h3 className="text-2xl font-bold text-green-700">{onlineDrivers}</h3>
            </div>
            <div className="w-12 h-12 bg-green-200 rounded-full flex items-center justify-center relative">
              <Circle size={24} className="text-green-600 fill-green-600" />
              {onlineDrivers > 0 && (
                <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-20"></div>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-yellow-600 font-medium mb-1">قيد التوصيل</p>
              <h3 className="text-2xl font-bold text-yellow-700">{deliveringDrivers}</h3>
            </div>
            <div className="w-12 h-12 bg-yellow-200 rounded-full flex items-center justify-center relative">
              <Package size={24} className="text-yellow-600" />
              {deliveringDrivers > 0 && (
                <div className="absolute inset-0 rounded-full bg-yellow-400 animate-pulse opacity-30"></div>
              )}
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-stone-50 to-stone-100 border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-stone-600 font-medium mb-1">غير متصل</p>
              <h3 className="text-2xl font-bold text-stone-700">{offlineDrivers}</h3>
            </div>
            <div className="w-12 h-12 bg-stone-200 rounded-full flex items-center justify-center">
              <WifiOff size={24} className="text-stone-600" />
            </div>
          </div>
        </Card>

        <Card className="p-4 bg-gradient-to-br from-primary/10 to-primary/20 border-primary/30">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-primary font-medium mb-1">إجمالي المدفوع</p>
              <h3 className="text-2xl font-bold text-secondary">{totalEarningsPaid} DH</h3>
            </div>
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
              <CreditCard size={24} className="text-primary" />
            </div>
          </div>
        </Card>
      </div>

      {/* Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <Input
              placeholder="بحث بالاسم، الهاتف، أو المعرف..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as any)}
            className="px-4 py-2 rounded-xl border border-stone-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
          >
            <option value="ALL">جميع الحالات</option>
            <option value="ONLINE">متصل</option>
            <option value="BUSY">مشغول</option>
            <option value="OFFLINE">غير متصل</option>
          </select>
        </div>
      </Card>

      {/* Drivers Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">السائق</th>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">الحالة</th>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">الطلبات (اليوم)</th>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">النقد (اليوم)</th>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">الأرباح</th>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">المسافة</th>
                <th className="p-4 text-right text-xs font-semibold text-stone-600 uppercase">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredDrivers.map(driver => {
                const stats = getDriverStats(driver.id);
                const todayStats = getDriverTodayStats(driver.id);
                const statusColor = driver.status === 'ONLINE' ? 'bg-green-500' : driver.status === 'BUSY' ? 'bg-yellow-500' : 'bg-stone-400';
                const statusText = driver.status === 'ONLINE' ? 'متصل' : driver.status === 'BUSY' ? 'مشغول' : 'غير متصل';

                return (
                  <tr key={driver.id} className="hover:bg-stone-50/50 transition-colors">
                    {/* Driver Info */}
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-yellow-600 flex items-center justify-center text-white font-bold">
                          {driver.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-sm text-secondary">{driver.name}</p>
                          <p className="text-xs text-stone-500">{driver.phone}</p>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <div className="relative">
                          <div className={`w-2 h-2 rounded-full ${statusColor}`}></div>
                          {driver.status === 'ONLINE' && (
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-green-500 animate-ping opacity-75"></div>
                          )}
                          {driver.status === 'BUSY' && (
                            <div className="absolute inset-0 w-2 h-2 rounded-full bg-yellow-500 animate-pulse"></div>
                          )}
                        </div>
                        <span className={`text-sm font-medium px-2 py-1 rounded-full ${driver.status === 'ONLINE' ? 'bg-green-50 text-green-700' :
                          driver.status === 'BUSY' ? 'bg-yellow-50 text-yellow-700' :
                            'bg-stone-50 text-stone-500'
                          }`}>
                          {statusText}
                        </span>
                      </div>
                    </td>

                    {/* Today Orders */}
                    <td className="p-4">
                      <div className="text-center">
                        <p className="text-lg font-bold text-blue-600">{todayStats.todayCount}</p>
                        <p className="text-xs text-stone-400">من {stats.totalOrders}</p>
                      </div>
                    </td>

                    {/* Today Cash - Editable */}
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-orange-600">{todayStats.todayCash} DH</p>
                        <button
                          onClick={() => {
                            setSelectedDriver(driver.id);
                            setCashAdjustmentAmount(String(todayStats.todayCash));
                            setShowCashAdjustmentModal(true);
                          }}
                          className="text-stone-400 hover:text-primary transition-colors"
                          title="تعديل النقد"
                        >
                          <Edit size={14} />
                        </button>
                      </div>
                    </td>

                    {/* Earnings */}
                    <td className="p-4">
                      <p className="text-sm font-bold text-green-600">{driver.earnings || 0} DH</p>
                    </td>

                    {/* Distance */}
                    <td className="p-4">
                      <p className="text-sm text-stone-600">{stats.totalDistance.toFixed(1)} كم</p>
                    </td>

                    {/* Actions */}
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedDriver(driver.id);
                            setFinancialAction('BONUS');
                            setShowFinancialModal(true);
                          }}
                          title="إضافة مكافأة"
                        >
                          <Plus size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedDriver(driver.id);
                            setFinancialAction('DEDUCTION');
                            setShowFinancialModal(true);
                          }}
                          title="خصم"
                        >
                          <Trash2 size={14} />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedDriver(driver.id)}
                          title="عرض التفاصيل"
                        >
                          <Eye size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredDrivers.length === 0 && (
            <div className="text-center py-12">
              <Bike size={48} className="mx-auto text-stone-300 mb-4" />
              <p className="text-stone-500">لا يوجد سائقون</p>
            </div>
          )}
        </div>
      </Card>

      {/* Financial Modal */}
      {showFinancialModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowFinancialModal(false)}>
          <Card className="w-full max-w-md p-6 m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">
                {financialAction === 'BONUS' ? '💰 إضافة مكافأة' : '📉 تطبيق خصم'}
              </h3>
              <button onClick={() => setShowFinancialModal(false)} className="text-stone-400 hover:text-stone-600">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-stone-700 block mb-2">المبلغ (درهم)</label>
                <Input
                  type="number"
                  value={financialAmount}
                  onChange={(e) => setFinancialAmount(e.target.value)}
                  placeholder="0.00"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-stone-700 block mb-2">السبب</label>
                <textarea
                  value={financialReason}
                  onChange={(e) => setFinancialReason(e.target.value)}
                  placeholder="اكتب السبب هنا..."
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                  rows={3}
                />
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setShowFinancialModal(false)}>
                  إلغاء
                </Button>
                <Button className="flex-1" onClick={handleFinancialSubmit}>
                  تأكيد
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Cash Adjustment Modal */}
      {showCashAdjustmentModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => setShowCashAdjustmentModal(false)}>
          <Card className="w-full max-w-md p-6 m-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold">💵 تعديل النقد (اليوم)</h3>
              <button onClick={() => setShowCashAdjustmentModal(false)} className="text-stone-400 hover:text-stone-600">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-stone-700 block mb-2">المبلغ الجديد (درهم)</label>
                <Input
                  type="number"
                  value={cashAdjustmentAmount}
                  onChange={(e) => setCashAdjustmentAmount(e.target.value)}
                  placeholder="0.00"
                />
                <p className="text-xs text-stone-500 mt-2">سيتم تحديث النقد المحصل لليوم الحالي فقط</p>
              </div>

              <div className="flex gap-2 pt-4">
                <Button variant="outline" className="flex-1" onClick={() => setShowCashAdjustmentModal(false)}>
                  إلغاء
                </Button>
                <Button className="flex-1" onClick={handleCashAdjustment}>
                  حفظ
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};


// --- SETTINGS VIEW ---
const SettingsView = () => {
  const { settings, updateSettings, promoCodes, addPromoCode, updatePromoCode, deletePromoCode, seedDatabase, isOffline } = useStore();
  const [localSettings, setLocalSettings] = useState<PlatformSettings>(settings);
  const [isDirty, setIsDirty] = useState(false);

  // Promo code form state
  const [newPromo, setNewPromo] = useState<Partial<PromoCode>>({
    code: '', discountType: 'PERCENTAGE', value: 10, expiryDate: '', isActive: true
  });
  const [showAddPromo, setShowAddPromo] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const handleSettingChange = (section: keyof PlatformSettings, key: string, value: any) => {
    setLocalSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
    setIsDirty(true);
  };

  const saveSettings = () => {
    updateSettings(localSettings);
    setIsDirty(false);
    alert(isOffline ? "Updated in local demo mode." : "Settings saved successfully!");
  };

  const handleAddPromo = () => {
    if (newPromo.code && newPromo.value && newPromo.expiryDate) {
      addPromoCode(newPromo as any);
      setShowAddPromo(false);
      setNewPromo({ code: '', discountType: 'PERCENTAGE', value: 10, expiryDate: '', isActive: true });
    }
  };

  return (
    <div className="space-y-8 max-w-5xl pb-12">
      <div className="flex justify-between items-center sticky top-0 bg-[#FDFBF7] py-4 z-10">
        <h2 className="text-2xl font-serif font-bold">Platform Settings</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={seedDatabase} title="Fill database with test data">
            <Database size={16} className="mr-2" /> Load Demo Data
          </Button>
          <Button onClick={saveSettings} disabled={!isDirty}>
            Save Changes
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* BRANDING */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-stone-100 rounded-lg"><Settings size={20} className="text-primary" /></div>
            <h3 className="font-bold">Branding & Appearance</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-500">App Name</label>
              <Input
                value={localSettings.branding.appName}
                onChange={(e) => handleSettingChange('branding', 'appName', e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Logo Text (Client Header)</label>
              <Input
                value={localSettings.branding.logoText || ''}
                onChange={(e) => handleSettingChange('branding', 'logoText', e.target.value)}
                placeholder="Desayuno"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Logo Color</label>
              <div className="flex gap-3 items-center mt-1">
                <input
                  type="color"
                  className="h-10 w-10 rounded cursor-pointer border-none"
                  value={localSettings.branding.logoColor || '#FFFFFF'}
                  onChange={(e) => handleSettingChange('branding', 'logoColor', e.target.value)}
                />
                <span className="text-sm font-mono bg-stone-50 px-2 py-1 rounded border border-stone-200">
                  {localSettings.branding.logoColor || '#FFFFFF'}
                </span>
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Primary Color</label>
              <div className="flex gap-3 items-center mt-1">
                <input
                  type="color"
                  className="h-10 w-10 rounded cursor-pointer border-none"
                  value={localSettings.branding.primaryColor}
                  onChange={(e) => handleSettingChange('branding', 'primaryColor', e.target.value)}
                />
                <span className="text-sm font-mono bg-stone-50 px-2 py-1 rounded border border-stone-200">
                  {localSettings.branding.primaryColor}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* FINANCE */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-stone-100 rounded-lg"><CreditCard size={20} className="text-primary" /></div>
            <h3 className="font-bold">Delivery & Finance</h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-medium text-stone-500">Base Delivery Fee (DH)</label>
                <Input
                  type="number"
                  value={localSettings.delivery.baseFee}
                  onChange={(e) => handleSettingChange('delivery', 'baseFee', Number(e.target.value))}
                />
              </div>
              <div>
                <label className="text-xs font-medium text-stone-500">Fee per Km (DH)</label>
                <Input
                  type="number"
                  value={localSettings.delivery.deliveryFeePerKm}
                  onChange={(e) => handleSettingChange('delivery', 'deliveryFeePerKm', Number(e.target.value))}
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Free Delivery Threshold (DH)</label>
              <Input
                type="number"
                value={localSettings.delivery.freeDeliveryThreshold}
                onChange={(e) => handleSettingChange('delivery', 'freeDeliveryThreshold', Number(e.target.value))}
              />
            </div>
          </div>
        </Card>

        {/* BUSINESS HOURS */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-stone-100 rounded-lg"><Clock size={20} className="text-primary" /></div>
            <h3 className="font-bold">Operating Hours</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-stone-500">Open Time</label>
              <Input
                type="time"
                value={localSettings.businessHours.open}
                onChange={(e) => handleSettingChange('businessHours', 'open', e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Close Time</label>
              <Input
                type="time"
                value={localSettings.businessHours.close}
                onChange={(e) => handleSettingChange('businessHours', 'close', e.target.value)}
              />
            </div>
            <div className="col-span-2 flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                id="holidayMode"
                className="w-5 h-5 accent-primary"
                checked={localSettings.businessHours.holidays}
                onChange={(e) => handleSettingChange('businessHours', 'holidays', e.target.checked)}
              />
              <label htmlFor="holidayMode" className="text-sm font-medium">Holiday Mode (Close all day)</label>
            </div>
          </div>
        </Card>

        {/* SUPPORT */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-stone-100 rounded-lg"><Phone size={20} className="text-primary" /></div>
            <h3 className="font-bold">Support Contact</h3>
          </div>
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium text-stone-500">Support Email</label>
              <Input
                value={localSettings.support.email}
                onChange={(e) => handleSettingChange('support', 'email', e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">Support Phone</label>
              <Input
                value={localSettings.support.phone}
                onChange={(e) => handleSettingChange('support', 'phone', e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-stone-500">WhatsApp Number</label>
              <Input
                value={localSettings.support.whatsapp}
                onChange={(e) => handleSettingChange('support', 'whatsapp', e.target.value)}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* PROMO CODES */}
      <Card className="p-6">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-stone-100 rounded-lg"><BadgePercent size={20} className="text-primary" /></div>
            <h3 className="font-bold">Promo Codes</h3>
          </div>
          <Button size="sm" onClick={() => setShowAddPromo(!showAddPromo)}>
            {showAddPromo ? 'Cancel' : 'Add New Code'}
          </Button>
        </div>

        {showAddPromo && (
          <div className="mb-6 p-4 bg-stone-50 rounded-xl border border-primary/20 grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-1">
              <label className="text-xs mb-1 block">Code</label>
              <Input placeholder="E.g. SAVE20" value={newPromo.code} onChange={e => setNewPromo({ ...newPromo, code: e.target.value.toUpperCase() })} />
            </div>
            <div>
              <label className="text-xs mb-1 block">Type</label>
              <select
                className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-white text-sm h-[46px]"
                value={newPromo.discountType}
                onChange={e => setNewPromo({ ...newPromo, discountType: e.target.value as any })}
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed (DH)</option>
              </select>
            </div>
            <div>
              <label className="text-xs mb-1 block">Value</label>
              <Input type="number" value={newPromo.value} onChange={e => setNewPromo({ ...newPromo, value: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs mb-1 block">Expiry</label>
              <Input type="date" value={newPromo.expiryDate} onChange={e => setNewPromo({ ...newPromo, expiryDate: e.target.value })} />
            </div>
            <Button onClick={handleAddPromo}>Add Code</Button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                <th className="p-3 text-xs text-stone-500 uppercase">Code</th>
                <th className="p-3 text-xs text-stone-500 uppercase">Discount</th>
                <th className="p-3 text-xs text-stone-500 uppercase">Expiry</th>
                <th className="p-3 text-xs text-stone-500 uppercase">Usage</th>
                <th className="p-3 text-xs text-stone-500 uppercase">Status</th>
                <th className="p-3 text-xs text-stone-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {promoCodes.map(promo => (
                <tr key={promo.id} className="hover:bg-stone-50/50">
                  <td className="p-3 font-mono font-bold text-secondary">{promo.code}</td>
                  <td className="p-3 text-sm">
                    {promo.discountType === 'PERCENTAGE' ? `${promo.value}%` : `${promo.value} DH`}
                  </td>
                  <td className="p-3 text-sm text-stone-500">{promo.expiryDate}</td>
                  <td className="p-3 text-sm text-stone-500">{promo.usedCount} times</td>
                  <td className="p-3">
                    <Badge variant={promo.isActive ? 'success' : 'default'}>
                      {promo.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </td>
                  <td className="p-3 flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => updatePromoCode(promo.id, { isActive: !promo.isActive })}
                      className={promo.isActive ? "text-red-500 hover:bg-red-50" : "text-green-600 hover:bg-green-50"}
                    >
                      {promo.isActive ? <EyeOff size={16} /> : <Eye size={16} />}
                    </Button>
                    <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => deletePromoCode(promo.id)}>
                      <Trash2 size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// --- CLIENTS VIEW ---
const ClientsView = () => {
  const { clients, orders } = useStore();
  const [searchQuery, setSearchQuery] = useState('');

  // Filter clients
  const filteredClients = clients.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.phone.includes(searchQuery)
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-serif font-bold text-secondary">Clients</h2>
          <p className="text-stone-500">Manage your customer base</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
          <input
            className="pl-10 pr-4 py-2 bg-white border border-stone-200 rounded-xl text-sm focus:ring-2 focus:ring-primary/20 outline-none w-64"
            placeholder="Search clients..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card className="overflow-hidden border-stone-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-stone-50 border-b border-stone-100">
              <tr>
                <th className="text-left p-4 font-bold text-secondary text-sm">Client</th>
                <th className="text-left p-4 font-bold text-secondary text-sm">Phone</th>
                <th className="text-left p-4 font-bold text-secondary text-sm">Join Date</th>
                <th className="text-center p-4 font-bold text-secondary text-sm">Orders</th>
                <th className="text-right p-4 font-bold text-secondary text-sm">Total Spent</th>
                <th className="text-center p-4 font-bold text-secondary text-sm">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredClients.map(client => (
                <tr key={client.id} className="hover:bg-stone-50/50 transition-colors">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {client.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <p className="font-bold text-secondary text-sm">{client.name}</p>
                        <p className="text-xs text-stone-400">ID: {client.id.slice(-6)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-stone-600 font-medium">{client.phone}</td>
                  <td className="p-4 text-sm text-stone-500">
                    {new Date(client.joinDate).toLocaleDateString()}
                  </td>
                  <td className="p-4 text-center">
                    <span className="inline-block px-2 py-1 bg-stone-100 rounded text-xs font-bold text-stone-600">
                      {client.totalOrders}
                    </span>
                  </td>
                  <td className="p-4 text-right font-bold text-secondary">
                    {client.totalSpent} DH
                  </td>
                  <td className="p-4 text-center">
                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold ${client.status === 'ACTIVE'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-700'
                      }`}>
                      {client.status}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredClients.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-stone-400 italic">
                    No clients found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

// --- MAIN LAYOUT ---
const AdminLayout = () => {
  const { isOffline, authError, orders } = useStore();
  const [notifications, setNotifications] = React.useState<NotificationProps[]>([]);
  const prevOrderCountRef = React.useRef(orders.length);

  // Listen for new orders and show notifications
  React.useEffect(() => {
    if (orders.length > prevOrderCountRef.current) {
      const newOrders = orders.slice(prevOrderCountRef.current);
      newOrders.forEach((order) => {
        if (order.status === OrderStatus.PENDING) {
          // Play sound
          playNotificationSound();

          // Show notification
          const notificationId = `order-${order.id}-${Date.now()}`;
          setNotifications(prev => [...prev, {
            id: notificationId,
            type: 'info',
            title: 'طلب جديد!',
            message: `طلب من ${order.customerName} - ${order.total} DH`,
            duration: 6000,
            onClose: (id) => setNotifications(prev => prev.filter(n => n.id !== id)),
          }]);
        }
      });
    }
    prevOrderCountRef.current = orders.length;
  }, [orders]);

  return (
    <div className="min-h-screen bg-[#FDFBF7] flex">
      <AdminSidebar />
      <div className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
        {/* Header */}
        <header className="flex justify-between items-center mb-8">
          <div className="md:hidden">
            {/* Mobile Menu Toggle would go here */}
            <span className="font-serif font-bold text-primary">Desayuno</span>
          </div>
          <div className="hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input type="text" placeholder="Search orders, clients..." className="pl-10 pr-4 py-2 rounded-full bg-white border border-stone-200 focus:outline-none focus:border-primary w-64 text-sm" />
            </div>
          </div>

          {/* Status Banner */}
          {isOffline && (
            <div className="hidden lg:flex items-center gap-2 px-4 py-2 bg-red-50 border border-red-100 rounded-lg text-red-700 text-sm animate-pulse">
              <AlertTriangle size={16} />
              <span className="font-bold">Offline Demo Mode:</span>
              <span>{authError || "Data will not be saved."}</span>
            </div>
          )}

          <div className="flex items-center gap-4">
            <button className="relative p-2 rounded-full hover:bg-stone-100 transition-colors">
              <Bell size={20} className="text-secondary" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-stone-200">
              <div className="text-right hidden md:block">
                <p className="text-sm font-bold">Admin User</p>
                <p className="text-xs text-stone-400">Super Admin</p>
              </div>
              <div className="w-10 h-10 rounded-full bg-stone-200 overflow-hidden">
                <img src="https://picsum.photos/100/100" alt="Admin" />
              </div>
            </div>
          </div>
        </header>

        {isOffline && (
          <div className="lg:hidden mb-6 p-3 bg-red-50 border border-red-100 rounded-lg text-red-700 text-xs flex items-start gap-2">
            <AlertTriangle size={16} className="shrink-0" />
            <div>
              <p className="font-bold">Offline / Demo Mode Active</p>
              <p>{authError || "Connection failed. Changes will be lost on refresh."}</p>
            </div>
          </div>
        )}

        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="/orders" element={<OrdersView />} />
          <Route path="/restaurants" element={<RestaurantsView />} />
          <Route path="/products" element={<ProductsView />} />
          <Route path="/banners" element={<BannersView />} />
          <Route path="/drivers" element={<DriversView />} />
          <Route path="/clients" element={<ClientsView />} />
          <Route path="/settings" element={<SettingsView />} />
          <Route path="*" element={<div className="text-center py-20 text-stone-400">Page under construction</div>} />
        </Routes>
      </div>
      <NotificationContainer notifications={notifications} />
    </div>
  );
};

export default AdminLayout;
