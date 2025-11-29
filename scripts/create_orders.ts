
import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, doc, setDoc } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCsDf7fDpyWUr9buNyrjW7xepevLjCyu6w",
    authDomain: "ftori-1a7da.firebaseapp.com",
    projectId: "ftori-1a7da",
    storageBucket: "ftori-1a7da.firebasestorage.app",
    messagingSenderId: "538596261079",
    appId: "1:538596261079:web:5277f98489c7db263d8492",
    measurementId: "G-FPGP5T2LX5"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const createOrders = async () => {
    const orders = [
        {
            id: `ORDER-${Date.now()}-1`,
            customerId: 'test-customer-1',
            customerName: 'Karim Benali',
            items: [
                { id: 'p1', name: 'Msmen', price: 5, quantity: 4, category: 'breads', image: '', inStock: true, stockCount: 10, isVisible: true }
            ],
            total: 35, // 20 + 15 delivery
            status: 'READY',
            createdAt: new Date().toISOString(),
            address: '123 Rue Zerktouni, Casablanca',
            customerPhone: '0661123456',
            restaurantId: 'r1'
        },
        {
            id: `ORDER-${Date.now()}-2`,
            customerId: 'test-customer-2',
            customerName: 'Fatima Zahra',
            items: [
                { id: 'p2', name: 'Harcha', price: 4, quantity: 2, category: 'breads', image: '', inStock: true, stockCount: 10, isVisible: true },
                { id: 'p3', name: 'Mint Tea', price: 15, quantity: 1, category: 'drinks', image: '', inStock: true, stockCount: 10, isVisible: true }
            ],
            total: 38, // 8 + 15 + 15 delivery
            status: 'READY',
            createdAt: new Date().toISOString(),
            address: '45 Avenue Hassan II, Casablanca',
            customerPhone: '0661987654',
            restaurantId: 'r1'
        }
    ];

    for (const order of orders) {
        try {
            await setDoc(doc(db, "orders", order.id), order);
            console.log(`Created order ${order.id}`);
        } catch (e) {
            console.error("Error creating order: ", e);
        }
    }
    process.exit(0);
};

createOrders();
