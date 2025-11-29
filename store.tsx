
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { Order, Product, Restaurant, Driver, OrderStatus, CartItem, PromoCode, PlatformSettings, Category, Banner, DriverTransaction, Client } from './types';
import { db, auth } from './firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, setDoc, query, orderBy, writeBatch } from 'firebase/firestore';
import { signInAnonymously, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

// --- MOCK DATA FOR SEEDING & OFFLINE MODE ---
const MOCK_CATEGORIES: Category[] = [
  { id: 'ftour', name: 'Beldi Ftour' },
  { id: 'msmen', name: 'Msmen & Harcha' },
  { id: 'pastry', name: 'Moroccan Pastry' },
  { id: 'drinks', name: 'Atay & Coffee' },
];

const MOCK_RESTAURANTS: Restaurant[] = [
  {
    id: 'r1',
    name: 'Dar Naji Breakfast',
    rating: 4.8,
    deliveryTime: '25-35 min',
    image: 'https://picsum.photos/800/600?random=1',
    coverImage: 'https://picsum.photos/1200/400?random=101',
    minOrder: 50,
    categories: ['ftour', 'msmen'],
    isActive: true,
    openingTime: '07:00',
    closingTime: '13:00',
    deliveryZones: ['Maarif', 'Racine', 'Gauthier'],
    location: 'شارع الزرقطوني، معاريف، الدار البيضاء',
    phone: '0522-123456'
  },
  {
    id: 'r2',
    name: 'Café La Renaissance',
    rating: 4.5,
    deliveryTime: '15-25 min',
    image: 'https://picsum.photos/800/600?random=2',
    coverImage: 'https://picsum.photos/1200/400?random=102',
    minOrder: 30,
    categories: ['pastry', 'drinks'],
    isActive: true,
    openingTime: '06:30',
    closingTime: '22:00',
    deliveryZones: ['Anfa', 'Bourgogne'],
    location: 'شارع أنفا، الدار البيضاء',
    phone: '0522-234567'
  },
  {
    id: 'r3',
    name: 'Chez Haja',
    rating: 4.9,
    deliveryTime: '30-45 min',
    image: 'https://picsum.photos/800/600?random=3',
    coverImage: 'https://picsum.photos/1200/400?random=103',
    minOrder: 60,
    categories: ['ftour', 'msmen', 'drinks'],
    isActive: false,
    openingTime: '08:00',
    closingTime: '14:00',
    deliveryZones: ['Hay Mohammadi', 'Ain Sebaa'],
    location: 'حي المحمدي، الدار البيضاء',
    phone: '0522-345678'
  }
];

const MOCK_PRODUCTS: Product[] = [
  { id: 'p1', name: 'Royal Beldi Ftour', description: 'Assortment of oils, honey, amlou, eggs, olives, and cheese.', price: 120, category: 'ftour', image: 'https://picsum.photos/400/400?random=10', isPopular: true, inStock: true, stockCount: 50, isVisible: true, variants: [] },
  { id: 'p2', name: 'Msmen with Honey', description: 'Traditional flaky pancakes served with pure honey.', price: 15, category: 'msmen', image: 'https://picsum.photos/400/400?random=11', isPopular: true, inStock: true, stockCount: 100, isVisible: true, variants: ['Honey', 'Amlou', 'Cheese'] },
  { id: 'p3', name: 'Baghrir (3 pcs)', description: 'Thousand-hole crepes served with butter and honey.', price: 12, category: 'msmen', image: 'https://picsum.photos/400/400?random=12', inStock: true, stockCount: 80, isVisible: true, variants: [] },
  { id: 'p4', name: 'Mint Tea Pot', description: 'Fresh Moroccan mint tea (medium pot).', price: 25, category: 'drinks', image: 'https://picsum.photos/400/400?random=13', isPopular: true, inStock: true, stockCount: 200, isVisible: true, variants: ['With Sugar', 'No Sugar'] },
  { id: 'p5', name: 'Harcha with Cheese', description: 'Semolina bread stuffed with cream cheese.', price: 10, category: 'msmen', image: 'https://picsum.photos/400/400?random=14', inStock: false, stockCount: 0, isVisible: true, variants: [] },
  { id: 'p6', name: 'Orange Juice', description: 'Freshly squeezed orange juice.', price: 20, category: 'drinks', image: 'https://picsum.photos/400/400?random=15', inStock: true, stockCount: 45, isVisible: true, variants: [] },
];

const MOCK_DRIVERS: Driver[] = [
  { id: 'd1', name: 'Karim Driver', email: 'karim@driver.ma', phone: '+212600000001', status: 'ONLINE', totalDeliveries: 12, earnings: 450, avatar: 'https://picsum.photos/100/100?random=50', vehicleType: 'Motorcycle', vehicleNumber: 'A-12345' },
  { id: 'd2', name: 'Youssef Fast', email: 'youssef@driver.ma', phone: '+212600000002', status: 'BUSY', totalDeliveries: 8, earnings: 320, avatar: 'https://picsum.photos/100/100?random=51', vehicleType: 'Car', vehicleNumber: 'B-67890' },
];

const MOCK_PROMOS: PromoCode[] = [
  { id: 'pr1', code: 'WELCOME10', discountType: 'PERCENTAGE', value: 10, expiryDate: '2024-12-31', isActive: true, usedCount: 45 },
  { id: 'pr2', code: 'FREEDEL', discountType: 'FIXED', value: 15, expiryDate: '2024-06-30', isActive: false, usedCount: 120, usageLimit: 500 },
];

const MOCK_BANNERS: Banner[] = [
  { id: 'b1', title: 'Morning Bliss', image: 'https://picsum.photos/800/400?random=88', link: '/client/product/p1', order: 1, isActive: true, position: 'TOP' },
  { id: 'b2', title: 'Fresh Juice', image: 'https://picsum.photos/800/400?random=89', link: '/client/product/p6', order: 2, isActive: true, position: 'MIDDLE' },
];

const DEFAULT_SETTINGS: PlatformSettings = {
  branding: { primaryColor: '#D4AF37', appName: 'Desayuno', logoText: 'Desayuno', logoColor: '#FFFFFF' },
  delivery: { baseFee: 15, deliveryFeePerKm: 2, freeDeliveryThreshold: 200 },
  businessHours: { open: '07:00', close: '22:00', holidays: false },
  support: { email: 'support@desayuno.ma', phone: '+212 600 000 000', whatsapp: '+212 661 123 456' }
};

interface StoreContextType {
  products: Product[];
  restaurants: Restaurant[];
  categories: Category[];
  orders: Order[];
  drivers: Driver[];
  cart: CartItem[];
  settings: PlatformSettings;
  promoCodes: PromoCode[];
  driverTransactions: DriverTransaction[];
  banners: Banner[];
  userAddress: string;
  setUserAddress: (address: string) => void;
  clients: Client[];
  currentUser: Client | null;
  loginClient: (phone: string, name: string) => Promise<void>;
  logoutClient: () => void;

  addToCart: (product: Product, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (details: { address: string; name: string; phone: string; notes?: string }) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  assignDriver: (orderId: string, driverId: string) => void;

  // CRUD
  addRestaurant: (data: Omit<Restaurant, 'id' | 'rating'>) => void;
  updateRestaurant: (id: string, data: Partial<Restaurant>) => void;
  deleteRestaurant: (id: string) => void;

  addProduct: (data: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, data: Partial<Product>) => void;
  deleteProduct: (id: string) => void;

  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;

  // Driver Actions
  registerDriver: (data: { name: string; email: string; phone: string; password: string; vehicleType?: string; vehicleNumber?: string }) => Promise<{ success: boolean; error?: string; driverId?: string }>;
  loginDriver: (email: string, password: string) => Promise<{ success: boolean; error?: string; driver?: Driver }>;
  updateDriverStatus: (driverId: string, status: 'ONLINE' | 'OFFLINE' | 'BUSY') => void;

  // Settings Actions
  updateSettings: (newSettings: PlatformSettings) => void;
  addPromoCode: (promo: Omit<PromoCode, 'id' | 'usedCount'>) => void;
  updatePromoCode: (id: string, data: Partial<PromoCode>) => void;
  deletePromoCode: (id: string) => void;
  addDriverTransaction: (transaction: Omit<DriverTransaction, 'id' | 'timestamp'>) => Promise<void>;
  addBanner: (banner: Omit<Banner, 'id'>) => void;
  updateBanner: (id: string, data: Partial<Banner>) => void;
  deleteBanner: (id: string) => void;

  // System
  seedDatabase: () => Promise<void>;
  isAuthenticated: boolean;
  isOffline: boolean;
  authError: string | null;
  userId: string | null;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // State
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [settings, setSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(MOCK_PROMOS);
  const [driverTransactions, setDriverTransactions] = useState<DriverTransaction[]>([]);
  const [banners, setBanners] = useState<Banner[]>(MOCK_BANNERS);
  const [clients, setClients] = useState<Client[]>([]);
  const [currentUser, setCurrentUser] = useState<Client | null>(null);

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Local state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userAddress, setUserAddress] = useState<string>("Maarif, Casablanca");

  // --- HELPER: LOAD OFFLINE MODE ---
  const loadOfflineMode = useCallback((reason?: string) => {
    console.warn("--- ACTIVATING OFFLINE MODE ---");
    if (reason) {
      console.warn("Reason:", reason);
      setAuthError(reason);
    }

    setIsOffline(true);
    setIsAuthenticated(false);

    // Load mock data immediately so app is usable
    setCategories(MOCK_CATEGORIES);
    setProducts(MOCK_PRODUCTS);
    setRestaurants(MOCK_RESTAURANTS);
    setDrivers(MOCK_DRIVERS);
    setPromoCodes(MOCK_PROMOS);
    setBanners(MOCK_BANNERS);
    setDriverTransactions([]); // Initialize with empty array in offline mode
    setOrders([]); // Start with empty orders in demo

    setIsLoading(false);
  }, []);

  // --- INITIALIZATION & FIREBASE LISTENERS ---
  useEffect(() => {
    let unsubCategories = () => { };
    let unsubProducts = () => { };
    let unsubRestaurants = () => { };
    let unsubOrders = () => { };
    let unsubDrivers = () => { };
    let unsubPromos = () => { };
    let unsubBanners = () => { };
    let unsubSettings = () => { };
    let unsubDriverTransactions = () => { };
    let unsubClients = () => { };
    let unsubAuth = () => { };

    // Initial Auth Attempt
    const attemptAuth = async () => {
      try {
        await signInAnonymously(auth);
        // If successful, onAuthStateChanged will fire
      } catch (err: any) {
        // Suppress console.error for known configuration issues to keep console clean
        if (err.code === 'auth/admin-restricted-operation' || err.code === 'auth/operation-not-allowed') {
          console.warn("Firebase Anonymous Auth is disabled in Console. Falling back to Offline Demo Mode.");
          loadOfflineMode("Anonymous Sign-in disabled in Firebase Console.");
        } else {
          console.error("Firebase Auth Connection Error:", err.code);
          loadOfflineMode(err.message || "Connection failed");
        }
      }
    };

    // Listen for Auth State
    unsubAuth = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setIsOffline(false);
        setAuthError(null);
        console.log("Connected to Firebase as", user.uid);

        // Setup Firestore Listeners - Wrapped in Try/Catch
        try {
          unsubCategories = onSnapshot(collection(db, 'categories'), (snap) => {
            setCategories(snap.docs.map(d => ({ id: d.id, ...d.data() } as Category)));
          }, (e) => {
            console.warn("Firestore Read Permission Error - Switching to Offline");
            loadOfflineMode("Database permission denied.");
          });

          unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
            setProducts(snap.docs.map(d => {
              const data = d.data();
              return {
                id: d.id,
                ...data,
                variants: data.variants || [], // Default to array
                isVisible: data.isVisible !== false // Default to true if undefined
              } as Product;
            }));
          });

          unsubRestaurants = onSnapshot(collection(db, 'restaurants'), (snap) => {
            setRestaurants(snap.docs.map(d => {
              const data = d.data();
              return {
                id: d.id,
                ...data,
                deliveryZones: data.deliveryZones || [], // Default to array
                categories: data.categories || [] // Default to array
              } as Restaurant;
            }));
          });

          unsubOrders = onSnapshot(query(collection(db, 'orders'), orderBy('createdAt', 'desc')), (snap) => {
            setOrders(snap.docs.map(d => {
              const data = d.data();
              return {
                id: d.id,
                ...data,
                items: data.items || [] // Default to array
              } as Order;
            }));
          });

          unsubDrivers = onSnapshot(collection(db, 'drivers'), (snap) => {
            setDrivers(snap.docs.map(d => ({ id: d.id, ...d.data() } as Driver)));
          });

          unsubPromos = onSnapshot(collection(db, 'promoCodes'), (snap) => {
            setPromoCodes(snap.docs.map(d => ({ id: d.id, ...d.data() } as PromoCode)));
          });

          unsubBanners = onSnapshot(query(collection(db, 'banners'), orderBy('order', 'asc')), (snap) => {
            setBanners(snap.docs.map(d => ({ id: d.id, ...d.data() } as Banner)));
          });

          unsubSettings = onSnapshot(doc(db, 'settings', 'platform'), (d) => {
            if (d.exists()) {
              setSettings(d.data() as PlatformSettings);
            }
          });

          unsubDriverTransactions = onSnapshot(query(collection(db, 'driverTransactions'), orderBy('timestamp', 'desc')), (snap) => {
            setDriverTransactions(snap.docs.map(d => ({ id: d.id, ...d.data() } as DriverTransaction)));
          });

          unsubClients = onSnapshot(collection(db, 'clients'), (snap) => {
            setClients(snap.docs.map(d => ({ id: d.id, ...d.data() } as Client)));
          });

          setIsLoading(false);
        } catch (e: any) {
          console.error("Error setting up listeners:", e);
          loadOfflineMode(e.message);
        }

      } else {
        // Not authenticated, waiting for sign in
      }
    });

    attemptAuth();

    // Cleanup on unmount
    return () => {
      unsubAuth();
      unsubCategories();
      unsubProducts();
      unsubRestaurants();
      unsubOrders();
      unsubDrivers();
      unsubPromos();
      unsubBanners();
      unsubSettings();
      unsubDriverTransactions();
      unsubClients();
    };
  }, [loadOfflineMode]);

  // Failsafe Timeout: Force offline mode if loading takes too long
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isLoading) {
        console.warn("Initialization timeout. Forcing Offline Mode.");
        loadOfflineMode("Connection timeout");
      }
    }, 5000); // 5 seconds max load time
    return () => clearTimeout(timer);
  }, [isLoading, loadOfflineMode]);

  // Helper for write error handling
  const handleWriteError = (e: any, fallbackAction: () => void) => {
    // Silent fail to offline mode if permission denied
    if (e.code === 'permission-denied' || e.code === 'unavailable') {
      console.warn("Write failed (Permission/Network). Executing local fallback.");
      if (!isOffline) setIsOffline(true); // Switch to offline mode on first write fail
      fallbackAction();
    } else {
      console.error("Write failed:", e);
      fallbackAction();
    }
  };

  // --- ACTIONS (HYBRID: OFFLINE vs FIREBASE) ---

  const addToCart = useCallback((product: Product, quantity: number) => {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) {
        return prev.map(p => p.id === product.id ? { ...p, quantity: p.quantity + quantity } : p);
      }
      return [...prev, { ...product, quantity }];
    });
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setCart(prev => prev.filter(p => p.id !== productId));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const placeOrder = useCallback(async (details: { address: string; name: string; phone: string; apartmentNumber?: string; notes?: string }) => {
    const newOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 9000) + 1000}`,
      customerId: auth.currentUser?.uid || 'guest',
      customerName: details.name,
      customerPhone: details.phone,
      apartmentNumber: details.apartmentNumber,
      notes: details.notes,
      items: [...cart],
      total: cart.reduce((acc, item) => acc + (item.price * item.quantity), 0) + settings.delivery.baseFee,
      status: OrderStatus.PENDING,
      createdAt: new Date().toISOString(),
      address: details.address,
      restaurantId: restaurants.length > 0 ? restaurants[0].id : 'unknown'
    };

    // Always execute local state update for responsiveness
    setOrders(prev => [newOrder, ...prev]);
    clearCart();

    if (isOffline || !isAuthenticated) return;

    try {
      await setDoc(doc(db, 'orders', newOrder.id), newOrder);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [cart, clearCart, restaurants, isOffline, isAuthenticated]);

  // --- HELPER: CALCULATE DISTANCE (Haversine Formula) ---
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371; // Radius of the earth in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return Number(d.toFixed(2));
  };

  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus, driverId?: string) => {
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex === -1) return;

    const order = orders[orderIndex];
    const updates: Partial<Order> = { status };

    // If assigning a driver
    if (driverId) {
      updates.driverId = driverId;
    }

    // If marking as DELIVERED, calculate earnings
    if (status === OrderStatus.DELIVERED && order.driverId) {
      const restaurant = restaurants.find(r => r.id === order.restaurantId);

      // Default coordinates if missing (Casablanca center approx)
      const restLat = restaurant?.coordinates?.lat || 33.5731;
      const restLng = restaurant?.coordinates?.lng || -7.5898;

      // Order/Customer coordinates (fallback to slightly offset from restaurant for demo)
      const custLat = order.coordinates?.lat || restLat + 0.01;
      const custLng = order.coordinates?.lng || restLng + 0.01;

      const distance = calculateDistance(restLat, restLng, custLat, custLng);
      const feePerKm = settings.delivery.deliveryFeePerKm || 2;
      const earnings = Math.round(distance * feePerKm);

      updates.distance = distance;
      updates.driverEarnings = earnings;

      // Update Driver Earnings in State & DB
      const driverIndex = drivers.findIndex(d => d.id === order.driverId);
      if (driverIndex !== -1) {
        const driver = drivers[driverIndex];
        const newEarnings = (driver.earnings || 0) + earnings;
        const newDeliveries = (driver.totalDeliveries || 0) + 1;

        // Update local driver state
        const updatedDrivers = [...drivers];
        updatedDrivers[driverIndex] = { ...driver, earnings: newEarnings, totalDeliveries: newDeliveries };
        setDrivers(updatedDrivers);

        // Update driver in DB
        if (!isOffline && isAuthenticated) {
          try {
            await updateDoc(doc(db, 'drivers', driver.id), {
              earnings: newEarnings,
              totalDeliveries: newDeliveries
            });
          } catch (e) {
            console.error("Failed to update driver earnings", e);
          }
        }
      }
    }

    // Optimistic update for order
    const updatedOrders = [...orders];
    updatedOrders[orderIndex] = { ...order, ...updates };
    setOrders(updatedOrders);

    if (isOffline || !isAuthenticated) return;

    try {
      await updateDoc(doc(db, 'orders', orderId), updates);
    } catch (e) {
      handleWriteError(e, () => {
        // Revert on error
        const revertedOrders = [...orders];
        revertedOrders[orderIndex] = order;
        setOrders(revertedOrders);
      });
    }
  }, [orders, isOffline, isAuthenticated, drivers, restaurants, settings]);

  const assignDriver = useCallback(async (orderId: string, driverId: string) => {
    // Check if driver is ONLINE
    const driver = drivers.find(d => d.id === driverId);
    if (!driver || driver.status !== 'ONLINE') {
      alert('لا يمكن تعيين الطلب لسائق غير متاح (OFFLINE أو BUSY)');
      return;
    }

    // Optimistic update
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, driverId, status: OrderStatus.ON_THE_WAY } : o));
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, status: 'BUSY' } : d));

    if (isOffline || !isAuthenticated) return;

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', orderId), { driverId, status: OrderStatus.ON_THE_WAY });
      batch.update(doc(db, 'drivers', driverId), { status: 'BUSY' });
      await batch.commit();
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated, drivers]);

  // --- CRUD RESTAURANT ---
  const addRestaurant = useCallback(async (data: Omit<Restaurant, 'id' | 'rating'>) => {
    const newRest: Restaurant = { ...data, id: `mock-${Date.now()}`, rating: 5.0 };

    setRestaurants(prev => [...prev, newRest]);
    if (isOffline || !isAuthenticated) return;

    try {
      await addDoc(collection(db, 'restaurants'), { ...data, rating: 5.0 });
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const updateRestaurant = useCallback(async (id: string, data: Partial<Restaurant>) => {
    setRestaurants(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
    if (isOffline || !isAuthenticated) return;

    try {
      await updateDoc(doc(db, 'restaurants', id), data);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const deleteRestaurant = useCallback(async (id: string) => {
    setRestaurants(prev => prev.filter(r => r.id !== id));
    if (isOffline || !isAuthenticated) return;

    try {
      await deleteDoc(doc(db, 'restaurants', id));
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  // --- CRUD PRODUCT ---
  const addProduct = useCallback(async (data: Omit<Product, 'id'>) => {
    const newProd: Product = { ...data, id: `mock-p-${Date.now()}` };
    setProducts(prev => [...prev, newProd]);

    if (isOffline || !isAuthenticated) return;
    try {
      await addDoc(collection(db, 'products'), data);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const updateProduct = useCallback(async (id: string, data: Partial<Product>) => {
    setProducts(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
    if (isOffline || !isAuthenticated) return;
    try {
      await updateDoc(doc(db, 'products', id), data);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const deleteProduct = useCallback(async (id: string) => {
    // Soft delete: mark as deleted but keep in state/db
    setProducts(prev => prev.map(p => p.id === id ? { ...p, isDeleted: true } : p));

    if (isOffline || !isAuthenticated) return;
    try {
      // Update instead of deleteDoc to preserve data
      await updateDoc(doc(db, 'products', id), { isDeleted: true });
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  // --- DRIVER REGISTRATION & LOGIN ---
  const registerDriver = useCallback(async (data: { name: string; email: string; phone: string; password: string; vehicleType?: string; vehicleNumber?: string }) => {
    try {
      // Create Firebase Auth account
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const userId = userCredential.user.uid;

      // Create driver profile
      const newDriver: Driver = {
        id: `driver-${Date.now()}`,
        userId,
        name: data.name,
        email: data.email,
        phone: data.phone,
        status: 'OFFLINE',
        totalDeliveries: 0,
        earnings: 0,
        avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name)}&background=D4AF37&color=fff`,
        vehicleType: data.vehicleType,
        vehicleNumber: data.vehicleNumber,
        createdAt: new Date().toISOString()
      };

      // Save to Firestore
      if (!isOffline && isAuthenticated) {
        await setDoc(doc(db, 'drivers', newDriver.id), newDriver);
      }

      // Update local state
      setDrivers(prev => [...prev, newDriver]);

      return { success: true, driverId: newDriver.id };
    } catch (error: any) {
      console.error('Driver registration error:', error);
      return { success: false, error: error.message || 'Registration failed' };
    }
  }, [isOffline, isAuthenticated]);

  // --- UPDATE DRIVER ---
  const updateDriver = useCallback(async (id: string, data: Partial<Driver>) => {
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, ...data } : d));
    if (isOffline || !isAuthenticated) return;
    try {
      await updateDoc(doc(db, 'drivers', id), data);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const loginDriver = useCallback(async (email: string, password: string) => {
    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const userId = userCredential.user.uid;

      // Find driver by userId
      const driver = drivers.find(d => d.userId === userId);

      if (!driver) {
        return { success: false, error: 'Driver profile not found' };
      }

      return { success: true, driver };
    } catch (error: any) {
      console.error('Driver login error:', error);
      return { success: false, error: error.message || 'Login failed' };
    }
  }, [drivers]);

  // --- CATEGORIES ---
  const addCategory = useCallback(async (name: string) => {
    const id = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
    setCategories(prev => [...prev, { id, name }]);

    if (isOffline || !isAuthenticated) return;
    try {
      await setDoc(doc(db, 'categories', id), { id, name });
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const deleteCategory = useCallback(async (id: string) => {
    setCategories(prev => prev.filter(c => c.id !== id));
    if (isOffline || !isAuthenticated) return;
    try {
      await deleteDoc(doc(db, 'categories', id));
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  // --- SETTINGS & PROMOS ---
  const updateDriverStatus = useCallback(async (driverId: string, status: 'ONLINE' | 'OFFLINE' | 'BUSY') => {
    setDrivers(prev => prev.map(d => d.id === driverId ? { ...d, status } : d));

    if (isOffline || !isAuthenticated) return;
    try {
      await updateDoc(doc(db, 'drivers', driverId), { status });
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const updateSettings = useCallback(async (newSettings: PlatformSettings) => {
    setSettings(newSettings);
    if (isOffline || !isAuthenticated) return;
    try {
      await setDoc(doc(db, 'settings', 'platform'), newSettings);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const addPromoCode = useCallback(async (promo: Omit<PromoCode, 'id' | 'usedCount'>) => {
    const newPromo: PromoCode = { ...promo, id: `mock-pr-${Date.now()}`, usedCount: 0 };
    setPromoCodes(prev => [...prev, newPromo]);

    if (isOffline || !isAuthenticated) return;
    try {
      await addDoc(collection(db, 'promoCodes'), { ...promo, usedCount: 0 });
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const updatePromoCode = useCallback(async (id: string, data: Partial<PromoCode>) => {
    setPromoCodes(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
    if (isOffline || !isAuthenticated) return;
    try {
      await updateDoc(doc(db, 'promoCodes', id), data);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const deletePromoCode = useCallback(async (id: string) => {
    setPromoCodes(prev => prev.filter(p => p.id !== id));
    if (isOffline || !isAuthenticated) return;
    try {
      await deleteDoc(doc(db, 'promoCodes', id));
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const addDriverTransaction = useCallback(async (transaction: Omit<DriverTransaction, 'id' | 'timestamp'>) => {
    const newTransaction: DriverTransaction = {
      ...transaction,
      id: `txn-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString(),
    };

    setDriverTransactions(prev => [...prev, newTransaction]);

    if (isOffline || !isAuthenticated) return;

    try {
      await addDoc(collection(db, 'driverTransactions'), newTransaction);
    } catch (e) {
      handleWriteError(e, () => {
        // Revert optimistic update on error
        setDriverTransactions(prev => prev.filter(t => t.id !== newTransaction.id));
      });
    }
  }, [isOffline, isAuthenticated]);

  // --- BANNERS ---
  const addBanner = useCallback(async (banner: Omit<Banner, 'id'>) => {
    const newBanner: Banner = { ...banner, id: `mock-b-${Date.now()}` };
    setBanners(prev => [...prev, newBanner]);

    if (isOffline || !isAuthenticated) return;
    try {
      await addDoc(collection(db, 'banners'), banner);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const updateBanner = useCallback(async (id: string, data: Partial<Banner>) => {
    setBanners(prev => prev.map(b => b.id === id ? { ...b, ...data } : b));
    if (isOffline || !isAuthenticated) return;
    try {
      await updateDoc(doc(db, 'banners', id), data);
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  const deleteBanner = useCallback(async (id: string) => {
    setBanners(prev => prev.filter(b => b.id !== id));
    if (isOffline || !isAuthenticated) return;
    try {
      await deleteDoc(doc(db, 'banners', id));
    } catch (e) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated]);

  // --- CLIENT AUTH ---
  const loginClient = useCallback(async (phone: string, name: string) => {
    // Check if client exists
    const existingClient = clients.find(c => c.phone === phone);

    if (existingClient) {
      setCurrentUser(existingClient);
      // Update last login or something if needed, for now just set state
    } else {
      // Create new client
      const newClient: Client = {
        id: `client-${Date.now()}`,
        name,
        phone,
        totalOrders: 0,
        totalSpent: 0,
        joinDate: new Date().toISOString(),
        status: 'ACTIVE'
      };

      setClients(prev => [...prev, newClient]);
      setCurrentUser(newClient);

      if (!isOffline && isAuthenticated) {
        try {
          await setDoc(doc(db, 'clients', newClient.id), newClient);
        } catch (e) {
          handleWriteError(e, () => { });
        }
      }
    }
  }, [clients, isOffline, isAuthenticated]);

  const logoutClient = useCallback(() => {
    setCurrentUser(null);
  }, []);

  // --- SEED DATABASE ---
  const seedDatabase = useCallback(async () => {
    if (isOffline || !isAuthenticated) {
      alert("Offline Demo Mode: Data reset to defaults locally.");
      loadOfflineMode("User requested reset");
      return;
    }

    const batch = writeBatch(db);
    // Add Categories
    for (const cat of MOCK_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      batch.set(ref, cat);
    }
    // Add Restaurants
    for (const rest of MOCK_RESTAURANTS) {
      const ref = doc(collection(db, 'restaurants'));
      batch.set(ref, rest);
    }
    // Add Products
    for (const prod of MOCK_PRODUCTS) {
      const ref = doc(collection(db, 'products'));
      batch.set(ref, prod);
    }
    // Add Drivers
    for (const drv of MOCK_DRIVERS) {
      const ref = doc(collection(db, 'drivers'));
      batch.set(ref, drv);
    }
    // Add Promos
    for (const promo of MOCK_PROMOS) {
      const ref = doc(collection(db, 'promoCodes'));
      batch.set(ref, promo);
    }
    // Add Banners
    for (const banner of MOCK_BANNERS) {
      const ref = doc(collection(db, 'banners'));
      batch.set(ref, banner);
    }
    // Add Settings
    const settingsRef = doc(db, 'settings', 'platform');
    batch.set(settingsRef, DEFAULT_SETTINGS);

    try {
      await batch.commit();
      alert("Database seeded successfully!");
    } catch (e: any) {
      handleWriteError(e, () => { });
    }
  }, [isOffline, isAuthenticated, loadOfflineMode]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF7] text-primary font-serif">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-xl font-bold">Desayuno</h2>
        <p className="text-xs text-secondary/50">Starting Service...</p>
      </div>
    );
  }

  return (
    <StoreContext.Provider value={{
      products,
      restaurants,
      categories,
      orders,
      drivers,
      cart,
      settings,
      promoCodes,
      driverTransactions,
      banners,
      isAuthenticated,
      isOffline,
      authError,
      addToCart,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      assignDriver,
      addRestaurant,
      updateRestaurant,
      deleteRestaurant,
      addProduct,
      updateProduct,
      deleteProduct,
      addCategory,
      deleteCategory,
      updateSettings,
      addPromoCode,
      updatePromoCode,
      deletePromoCode,
      addDriverTransaction,
      addBanner,
      updateBanner,
      deleteBanner,
      registerDriver,
      loginDriver,
      updateDriver,
      updateDriverStatus,
      seedDatabase,
      userAddress,
      setUserAddress,
      clients,
      currentUser,
      loginClient,
      logoutClient
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};
