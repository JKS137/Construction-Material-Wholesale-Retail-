import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import PrivateRoute from './components/PrivateRoute';
import LoadingSpinner from './components/LoadingSpinner';
import ChatWidget from './components/ChatWidget';

// Lazy load all pages
const Home = lazy(() => import('./pages/Home'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Products = lazy(() => import('./pages/Products'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Orders = lazy(() => import('./pages/Orders'));
const OrderDetail = lazy(() => import('./pages/OrderDetail'));
const Profile = lazy(() => import('./pages/Profile'));
const Notifications = lazy(() => import('./pages/Notifications'));
const SupplierList = lazy(() => import('./pages/supplier/SupplierList'));

// Admin pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const ManageProducts = lazy(() => import('./pages/admin/ManageProducts'));
const ManageUsers = lazy(() => import('./pages/admin/ManageUsers'));
const ManageOrders = lazy(() => import('./pages/admin/ManageOrders'));
const ManageCoupons = lazy(() => import('./pages/admin/ManageCoupons'));

// Supplier pages
const SupplierDashboard = lazy(() => import('./pages/supplier/SupplierDashboard'));
const Bids = lazy(() => import('./pages/supplier/Bids'));

const PageLoader = () => (
  <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--light)' }}>
    <div style={{ textAlign: 'center' }}>
      <div className="spinner spinner-lg" />
      <p style={{ marginTop: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>Loading...</p>
    </div>
  </div>
);

// Pages that should NOT show the standard Navbar (they have their own layout)
const noNavbarRoutes = ['/login', '/register'];

const AppContent = () => {
  const pathname = window.location.pathname;
  const showNavbar = !noNavbarRoutes.includes(pathname);

  return (
    <>
      {showNavbar && <Navbar />}

      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/products" element={<Products />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/suppliers" element={<SupplierList />} />

          {/* Protected Routes — any authenticated user */}
          <Route
            path="/cart"
            element={
              <PrivateRoute>
                <Cart />
              </PrivateRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <PrivateRoute>
                <Orders />
              </PrivateRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <PrivateRoute>
                <Notifications />
              </PrivateRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <PrivateRoute roles={['admin']}>
                <AdminDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/products"
            element={
              <PrivateRoute roles={['admin']}>
                <ManageProducts />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <PrivateRoute roles={['admin']}>
                <ManageUsers />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/orders"
            element={
              <PrivateRoute roles={['admin']}>
                <ManageOrders />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin/coupons"
            element={
              <PrivateRoute roles={['admin']}>
                <ManageCoupons />
              </PrivateRoute>
            }
          />

          {/* Supplier / Wholesaler Routes */}
          <Route
            path="/supplier/dashboard"
            element={
              <PrivateRoute roles={['wholesaler', 'supplier', 'admin']}>
                <SupplierDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/supplier/bids"
            element={
              <PrivateRoute roles={['wholesaler', 'supplier', 'admin']}>
                <Bids />
              </PrivateRoute>
            }
          />
          <Route
            path="/supplier/products"
            element={
              <PrivateRoute roles={['wholesaler', 'supplier', 'admin']}>
                <SupplierDashboard />
              </PrivateRoute>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>

      {/* Chat Widget — shown everywhere except login/register */}
      {showNavbar && <ChatWidget />}

      <ToastContainer
        position="bottom-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="colored"
        style={{ zIndex: 9999 }}
      />
    </>
  );
};

const NotFound = () => (
  <div
    style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'var(--light)',
      textAlign: 'center',
      padding: '20px',
    }}
  >
    <div style={{ fontSize: '100px', fontWeight: 900, color: 'var(--primary)', lineHeight: 1 }}>404</div>
    <h2 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)', margin: '16px 0 8px' }}>
      Page Not Found
    </h2>
    <p style={{ fontSize: '16px', color: 'var(--text-muted)', maxWidth: '400px', lineHeight: 1.6, marginBottom: '28px' }}>
      The page you're looking for doesn't exist or has been moved.
    </p>
    <a
      href="/"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 24px',
        background: 'var(--primary)',
        color: 'white',
        borderRadius: 'var(--radius)',
        fontWeight: 600,
        textDecoration: 'none',
        fontSize: '15px',
      }}
    >
      ← Back to Home
    </a>
  </div>
);

const App = () => {
  return (
    <AuthProvider>
      <CartProvider>
        <AppContent />
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
