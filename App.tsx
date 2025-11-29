import React, { useState } from 'react';
import { HashRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Shield, User, Bike, ChevronRight, LayoutDashboard, ShoppingBag, MapPin } from 'lucide-react';
import { StoreProvider } from './store';

// Views
import AdminApp from './views/admin/AdminLayout';
import ClientApp from './views/client/ClientLayout';
import DriverApp from './views/driver/DriverLayout';
import DriverAuth from './views/driver/DriverAuth';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-[#FDFBF7] flex flex-col items-center justify-center p-6 text-center">
      <div className="max-w-4xl w-full space-y-12">
        <div>
          <h1 className="text-6xl font-serif text-primary mb-4">Desayuno</h1>
          <p className="text-xl text-secondary/80 font-light tracking-wide">
            Morocco's Premier Breakfast Delivery Experience
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <Link to="/client" className="group">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 hover:shadow-xl hover:border-primary/30 transition-all duration-300 h-full flex flex-col items-center cursor-pointer">
              <div className="w-16 h-16 bg-surface-alt rounded-full flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                <ShoppingBag size={32} />
              </div>
              <h2 className="text-2xl font-serif text-secondary mb-2">Client App</h2>
              <p className="text-stone-500 mb-6 text-sm">Order Beldi breakfast, track delivery, and enjoy.</p>
              <div className="mt-auto px-6 py-2 rounded-full bg-stone-100 text-secondary text-sm font-medium group-hover:bg-primary group-hover:text-white transition-colors">
                Launch App
              </div>
            </div>
          </Link>

          <Link to="/admin" className="group">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 hover:shadow-xl hover:border-primary/30 transition-all duration-300 h-full flex flex-col items-center cursor-pointer">
              <div className="w-16 h-16 bg-surface-alt rounded-full flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                <LayoutDashboard size={32} />
              </div>
              <h2 className="text-2xl font-serif text-secondary mb-2">Admin Dashboard</h2>
              <p className="text-stone-500 mb-6 text-sm">Manage orders, menus, drivers, and analytics.</p>
              <div className="mt-auto px-6 py-2 rounded-full bg-stone-100 text-secondary text-sm font-medium group-hover:bg-primary group-hover:text-white transition-colors">
                Open Dashboard
              </div>
            </div>
          </Link>

          <Link to="/driver/auth" className="group">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 hover:shadow-xl hover:border-primary/30 transition-all duration-300 h-full flex flex-col items-center cursor-pointer">
              <div className="w-16 h-16 bg-surface-alt rounded-full flex items-center justify-center mb-6 text-primary group-hover:scale-110 transition-transform">
                <Bike size={32} />
              </div>
              <h2 className="text-2xl font-serif text-secondary mb-2">Driver App</h2>
              <p className="text-stone-500 mb-6 text-sm">Accept tasks, navigate, and track earnings.</p>
              <div className="mt-auto px-6 py-2 rounded-full bg-stone-100 text-secondary text-sm font-medium group-hover:bg-primary group-hover:text-white transition-colors">
                Start Driving
              </div>
            </div>
          </Link>
        </div>

        <div className="pt-12 text-stone-400 text-sm">
          <p>© 2024 Desayuno Technology. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/admin/*" element={<AdminApp />} />
          <Route path="/client/*" element={<ClientApp />} />
          <Route path="/driver/auth" element={<DriverAuth />} />
          <Route path="/driver/*" element={<DriverApp />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  );
};

export default App;