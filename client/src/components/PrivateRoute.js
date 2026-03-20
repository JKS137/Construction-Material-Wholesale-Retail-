import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const PrivateRoute = ({ children, roles = [] }) => {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return <LoadingSpinner fullPage text="Checking authentication..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles.length > 0 && !roles.includes(user?.role)) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '16px',
          background: '#f4f6f8',
          padding: '20px',
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: '64px', color: '#e74c3c' }}>403</div>
        <h2 style={{ fontSize: '24px', fontWeight: 700, color: '#2c3e50' }}>Access Denied</h2>
        <p style={{ color: '#7f8c8d', maxWidth: '400px' }}>
          You don't have permission to access this page. Please contact your administrator if you believe this is an error.
        </p>
        <a
          href="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            padding: '10px 22px',
            background: '#1a5276',
            color: 'white',
            borderRadius: '8px',
            fontWeight: 600,
            textDecoration: 'none',
            marginTop: '8px',
          }}
        >
          Go Back Home
        </a>
      </div>
    );
  }

  return children;
};

export default PrivateRoute;
