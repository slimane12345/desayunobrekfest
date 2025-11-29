import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Input, Card } from '../../components/ui/UIComponents';
import { Bike, Phone, User } from 'lucide-react';
import { auth, db } from '../../firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const DriverAuth = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Registration form fields
    const [regName, setRegName] = useState('');
    const [regPhone, setRegPhone] = useState('');

    // Login form fields
    const [loginPhone, setLoginPhone] = useState('');

    // Check if driver is already logged in
    useEffect(() => {
        const savedDriver = localStorage.getItem('driverData');
        if (savedDriver) {
            navigate('/driver');
        }
    }, [navigate]);

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validate inputs
        if (!regName.trim() || !regPhone.trim()) {
            setError('الرجاء ملء جميع الحقول المطلوبة');
            setLoading(false);
            return;
        }

        // Validate phone number (Moroccan format)
        const phoneRegex = /^(\+212|0)[5-7]\d{8}$/;
        if (!phoneRegex.test(regPhone.replace(/\s/g, ''))) {
            setError('الرجاء إدخال رقم هاتف صحيح');
            setLoading(false);
            return;
        }

        try {
            // Create a unique email from phone number for Firebase Auth
            const email = `${regPhone.replace(/\s/g, '')}@driver.desayuno.ma`;
            const password = regPhone.replace(/\s/g, ''); // Use phone as password for simplicity

            // Create user in Firebase Auth
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Save driver data to Firestore
            const driverData = {
                id: user.uid,
                name: regName.trim(),
                phone: regPhone.trim(),
                email: email,
                registeredAt: new Date().toISOString(),
                status: 'active',
                totalDeliveries: 0,
                earnings: 0
            };

            await setDoc(doc(db, 'drivers', user.uid), driverData);

            // Save to localStorage
            localStorage.setItem('driverData', JSON.stringify(driverData));
            localStorage.setItem('currentDriverId', user.uid);

            setLoading(false);
            navigate('/driver');
        } catch (error: any) {
            setLoading(false);
            if (error.code === 'auth/email-already-in-use') {
                setError('هذا الرقم مسجل مسبقاً. الرجاء تسجيل الدخول.');
            } else {
                setError('حدث خطأ أثناء التسجيل. الرجاء المحاولة مرة أخرى.');
            }
            console.error('Registration error:', error);
        }
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // Validate phone number
        const phoneRegex = /^(\+212|0)[5-7]\d{8}$/;
        if (!phoneRegex.test(loginPhone.replace(/\s/g, ''))) {
            setError('الرجاء إدخال رقم هاتف صحيح');
            setLoading(false);
            return;
        }

        try {
            // Create email from phone number
            const email = `${loginPhone.replace(/\s/g, '')}@driver.desayuno.ma`;
            const password = loginPhone.replace(/\s/g, '');

            // Sign in with Firebase Auth
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Get driver data from Firestore
            const driverDoc = await getDoc(doc(db, 'drivers', user.uid));

            if (driverDoc.exists()) {
                const driverData = driverDoc.data();

                // Save to localStorage
                localStorage.setItem('driverData', JSON.stringify(driverData));
                localStorage.setItem('currentDriverId', user.uid);

                setLoading(false);
                navigate('/driver');
            } else {
                setError('لم يتم العثور على بيانات الموزع');
                setLoading(false);
            }
        } catch (error: any) {
            setLoading(false);
            if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
                setError('رقم الهاتف غير صحيح أو غير مسجل');
            } else {
                setError('حدث خطأ أثناء تسجيل الدخول');
            }
            console.error('Login error:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 flex items-center justify-center p-4">
            <Card className="w-full max-w-md p-8 bg-white/95 backdrop-blur">
                {/* Logo/Header */}
                <div className="text-center mb-8">
                    <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                        <Bike size={40} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-secondary">Desayuno Driver</h1>
                    <p className="text-stone-500 text-sm mt-2">انضم إلى فريق التوصيل</p>
                </div>

                {/* Toggle Buttons */}
                <div className="flex gap-2 mb-6 bg-stone-100 p-1 rounded-lg">
                    <button
                        onClick={() => {
                            setIsLogin(false);
                            setError('');
                        }}
                        className={`flex-1 py-2 rounded-md font-medium text-sm transition-all ${!isLogin ? "bg-white text-secondary shadow-sm" : "text-stone-500"
                            }`}
                    >
                        تسجيل جديد
                    </button>
                    <button
                        onClick={() => {
                            setIsLogin(true);
                            setError('');
                        }}
                        className={`flex-1 py-2 rounded-md font-medium text-sm transition-all ${isLogin ? "bg-white text-secondary shadow-sm" : "text-stone-500"
                            }`}
                    >
                        تسجيل الدخول
                    </button>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                        {error}
                    </div>
                )}

                {!isLogin ? (
                    // Registration Form
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div>
                            <label className="text-xs font-medium text-stone-500 mb-1 block">الاسم الكامل *</label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                                <Input
                                    type="text"
                                    value={regName}
                                    onChange={(e) => setRegName(e.target.value)}
                                    className="pl-10"
                                    placeholder="أحمد البناني"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="text-xs font-medium text-stone-500 mb-1 block">رقم الهاتف *</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                                <Input
                                    type="tel"
                                    value={regPhone}
                                    onChange={(e) => setRegPhone(e.target.value)}
                                    className="pl-10"
                                    placeholder="+212 600 000 000"
                                    required
                                />
                            </div>
                            <p className="text-xs text-stone-400 mt-1">مثال: 0612345678 أو +212612345678</p>
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'جاري التسجيل...' : 'إنشاء حساب جديد'}
                        </Button>
                    </form>
                ) : (
                    // Login Form
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="text-xs font-medium text-stone-500 mb-1 block">رقم الهاتف *</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                                <Input
                                    type="tel"
                                    value={loginPhone}
                                    onChange={(e) => setLoginPhone(e.target.value)}
                                    className="pl-10"
                                    placeholder="+212 600 000 000"
                                    required
                                />
                            </div>
                            <p className="text-xs text-stone-400 mt-1">مثال: 0612345678 أو +212612345678</p>
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
                        </Button>
                    </form>
                )}

                <div className="mt-6 text-center text-xs text-stone-400">
                    بالمتابعة، أنت توافق على شروط خدمة Desayuno
                </div>
            </Card>
        </div>
    );
};

export default DriverAuth;
