
export enum OrderStatus {
  PENDING = 'PENDING',
  PREPARING = 'PREPARING',
  READY = 'READY',
  ON_THE_WAY = 'ON_THE_WAY',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED'
}

export enum Role {
  ADMIN = 'ADMIN',
  CLIENT = 'CLIENT',
  DRIVER = 'DRIVER',
  GUEST = 'GUEST'
}

export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  isPopular?: boolean;
  inStock: boolean;
  stockCount: number;
  isVisible: boolean;
  restaurantId?: string; // Restaurant this product belongs to

  variants?: string[]; // Legacy support
  variantGroups?: VariantGroup[];
  isDeleted?: boolean;
}

export interface VariantOption {
  name: string;
  price: number;
}

export interface VariantGroup {
  id: string;
  name: string;
  required: boolean;
  allowMultiple: boolean;
  options: VariantOption[];
}

export interface CartItem extends Product {
  quantity: number;
  variant?: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  items: CartItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  address: string;
  customerPhone?: string;
  apartmentNumber?: string; // Apartment or building number
  notes?: string;
  driverId?: string;
  restaurantId: string;
  coordinates?: { lat: number; lng: number }; // Customer GPS Coordinates
  distance?: number; // Distance in km
  driverEarnings?: number; // Calculated earnings
}

export interface Restaurant {
  id: string;
  name: string;
  rating: number;
  deliveryTime: string;
  image: string;
  coverImage?: string;
  minOrder: number;
  categories: string[];
  isActive: boolean;
  openingTime: string;
  closingTime: string;
  deliveryZones: string[];
  location?: string; // Geographic location/address
  coordinates?: { lat: number; lng: number }; // GPS Coordinates
  phone?: string; // Restaurant contact number
}

export interface Driver {
  id: string;
  userId?: string; // Firebase Auth UID
  name: string;
  email: string;
  phone: string;
  status: 'ONLINE' | 'OFFLINE' | 'BUSY';
  totalDeliveries: number;
  earnings: number;
  totalPaid?: number; // إجمالي المبالغ المدفوعة للسائق
  manualOrderValue?: number; // قيمة الطلبات اليدوية (تُستخدم بدلاً من المحسوبة)
  todayCashAdjustment?: number; // تعديل النقد اليومي
  todayCashAdjustmentDate?: string; // تاريخ تعديل النقد اليومي
  avatar?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  createdAt?: string;
  rating?: number;
  joinDate?: string;
  lastActive?: string;
  city?: string;
}

export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  address?: string;
  totalOrders: number;
  totalSpent: number;
  lastOrderDate?: string;
  joinDate: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface DriverTransaction {
  id: string;
  driverId: string;
  type: 'BONUS' | 'DEDUCTION' | 'ADJUSTMENT' | 'PAYMENT';
  amount: number;
  reason: string;
  adminId?: string; // Who made the change
  timestamp: string;
}

export interface DriverLog {
  id: string;
  driverId: string;
  action: string;
  details: string;
  adminId?: string;
  timestamp: string;
}

export interface PromoCode {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  value: number;
  expiryDate: string;
  isActive: boolean;
  usageLimit?: number;
  usedCount: number;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  link?: string;
  order: number;
  isActive: boolean;
  position: 'TOP' | 'MIDDLE';
}

export interface PlatformSettings {
  branding: {
    primaryColor: string;
    appName: string;
    logoText?: string;
    logoColor?: string;
  };
  delivery: {
    baseFee: number;
    deliveryFeePerKm: number;
    freeDeliveryThreshold: number;
  };
  businessHours: {
    open: string;
    close: string;
    holidays: boolean;
  };
  support: {
    email: string;
    phone: string;
    whatsapp: string;
  };
}
