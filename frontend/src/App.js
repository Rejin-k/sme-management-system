/**
 * PROJECT: SME Management System & E-commerce Storefront
 * LICENSE: Dual-Licensed (GPL-3.0 for Open Source / Proprietary for Commercial)
 * NOTICE: Commercial use requires a purchased license.
 * COPYRIGHT: (c) 2026 [Your Name/Company]
 */
import React, { useContext } from 'react';
import { BrowserRouter as Router, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import './App.css';

// Admin Components
import Footer from './components/Footer';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import HomeScreen from './screens/HomeScreen';
import ProductScreen from './screens/ProductScreen';
import LoginScreen from './screens/LoginScreen';
import ChangePasswordScreen from './screens/ChangePasswordScreen';
import ProfileScreen from './screens/ProfileScreen';
import OrderHistoryScreen from './screens/OrderHistoryScreen';

// Customer Components
import ShopScreen from './screens/ShopScreen';
import CartScreen from './screens/CartScreen';
import CustomerRegisterScreen from './screens/CustomerRegisterScreen';
import CustomerHeader from './components/CustomerHeader';

import { AuthProvider } from './context/AuthContext';
import AuthContext from './context/AuthContext';

function App() {
  return (
    <Router>
      <AuthProvider>
        <LayoutSelector />
      </AuthProvider>
    </Router>
  );
}

const LayoutSelector = () => {
  const { user } = useContext(AuthContext);
  const location = useLocation();

  // 1. If not logged in
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<LoginScreen />} />
        <Route path="/register" element={<CustomerRegisterScreen />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    );
  }

  // 2. If Customer
  if (user.role === 'CUSTOMER') {
    return (
      <div className="app-container flex-column">
        <CustomerHeader />
        <div className="main-content-full p-4" style={{ backgroundColor: '#f8fafc', minHeight: '100vh' }}>
          <Routes>
            <Route path="/" element={<ShopScreen />} />
            <Route path="/cart" element={<CartScreen />} />
            <Route path="/orders" element={<OrderHistoryScreen />} />
            <Route path="/profile" element={<ProfileScreen />} />
            <Route path="/change-password" element={<ChangePasswordScreen />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </div>
        <Footer />
      </div>
    );
  }

  // 3. If Admin/Employee
  const showSidebar = location.pathname !== '/';

  return (
    <div className="app-container">
      {showSidebar && <Sidebar />}

      <div className="main-content">
        <Header />
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/feature/:name" element={<ProductScreen />} />
          <Route path="/profile" element={<ProfileScreen />} />
          <Route path="/change-password" element={<ChangePasswordScreen />} />
          <Route path="/cart" element={<Navigate to="/" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <Footer />
      </div>
    </div>
  );
};

export default App;