import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Set axios default Authorization header
  const setAuthHeader = (tkn) => {
    if (tkn) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${tkn}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  };

  // On mount: restore session from localStorage
  useEffect(() => {
    const storedToken = localStorage.getItem('buildmart_token');
    const storedUser = localStorage.getItem('buildmart_user');
    if (storedToken && storedUser) {
      try {
        const parsedUser = JSON.parse(storedUser);
        setToken(storedToken);
        setUser(parsedUser);
        setAuthHeader(storedToken);
      } catch {
        localStorage.removeItem('buildmart_token');
        localStorage.removeItem('buildmart_user');
      }
    }
    setLoading(false);
  }, []);

  // Axios request interceptor — always inject latest token
  useEffect(() => {
    const requestInterceptor = axios.interceptors.request.use(
      (config) => {
        const tkn = localStorage.getItem('buildmart_token');
        if (tkn) {
          config.headers['Authorization'] = `Bearer ${tkn}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    const responseInterceptor = axios.interceptors.response.use(
      (res) => res,
      (error) => {
        if (error.response?.status === 401) {
          logout();
          toast.error('Session expired. Please login again.');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      axios.interceptors.request.eject(requestInterceptor);
      axios.interceptors.response.eject(responseInterceptor);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persistSession = (tkn, userData) => {
    localStorage.setItem('buildmart_token', tkn);
    localStorage.setItem('buildmart_user', JSON.stringify(userData));
    setToken(tkn);
    setUser(userData);
    setAuthHeader(tkn);
  };

  const login = async (email, password) => {
    try {
      const { data } = await axios.post('/api/auth/login', { email, password });
      persistSession(data.token, data.user);
      toast.success(`Welcome back, ${data.user.name}!`);
      return { success: true, user: data.user };
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const register = async (formData) => {
    try {
      const { data } = await axios.post('/api/auth/register', formData);
      persistSession(data.token, data.user);
      toast.success('Account created successfully! Welcome to BuildMart.');
      return { success: true, user: data.user };
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const logout = useCallback(() => {
    localStorage.removeItem('buildmart_token');
    localStorage.removeItem('buildmart_user');
    setToken(null);
    setUser(null);
    setAuthHeader(null);
  }, []);

  const updateProfile = async (profileData) => {
    try {
      const { data } = await axios.put('/api/auth/profile', profileData);
      const updatedUser = { ...user, ...data.user };
      setUser(updatedUser);
      localStorage.setItem('buildmart_user', JSON.stringify(updatedUser));
      toast.success('Profile updated successfully!');
      return { success: true, user: updatedUser };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update profile.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await axios.put('/api/auth/change-password', { currentPassword, newPassword });
      toast.success('Password changed successfully!');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to change password.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: !!token,
    isAdmin: user?.role === 'admin',
    isSupplier: user?.role === 'wholesaler' || user?.role === 'supplier',
    isWholesaler: user?.role === 'wholesaler',
    login,
    register,
    logout,
    updateProfile,
    changePassword,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;
