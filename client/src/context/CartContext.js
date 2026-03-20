import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};

const CART_KEY = 'buildmart_cart';

export const CartProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState(null);

  // Load cart on mount / auth change
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      const local = localStorage.getItem(CART_KEY);
      if (local) {
        try {
          setCartItems(JSON.parse(local));
        } catch {
          setCartItems([]);
        }
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Persist local cart to localStorage when not logged in
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    }
  }, [cartItems, isAuthenticated]);

  const fetchCart = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get('/api/cart');
      setCartItems(data.items || []);
    } catch {
      // If backend cart fails, fall back to local
      const local = localStorage.getItem(CART_KEY);
      if (local) {
        try { setCartItems(JSON.parse(local)); } catch { setCartItems([]); }
      }
    } finally {
      setLoading(false);
    }
  };

  const addToCart = useCallback(async (product, quantity = 1, priceType = 'retail') => {
    const existingIndex = cartItems.findIndex(
      (item) => item.product._id === product._id && item.priceType === priceType
    );

    let newItems;
    if (existingIndex >= 0) {
      newItems = cartItems.map((item, idx) =>
        idx === existingIndex
          ? { ...item, quantity: item.quantity + quantity }
          : item
      );
    } else {
      newItems = [
        ...cartItems,
        {
          product,
          quantity,
          priceType,
          price: priceType === 'wholesale' ? product.wholesalePrice : product.retailPrice,
        },
      ];
    }

    setCartItems(newItems);
    toast.success(`${product.name} added to cart!`);

    if (isAuthenticated) {
      try {
        await axios.post('/api/cart/add', {
          productId: product._id,
          quantity,
          priceType,
        });
      } catch {
        // Silently handle; local state already updated
      }
    }
  }, [cartItems, isAuthenticated]);

  const removeFromCart = useCallback(async (productId, priceType) => {
    const newItems = cartItems.filter(
      (item) => !(item.product._id === productId && item.priceType === priceType)
    );
    setCartItems(newItems);
    toast.info('Item removed from cart.');

    if (isAuthenticated) {
      try {
        await axios.delete(`/api/cart/remove/${productId}`, { data: { priceType } });
      } catch {}
    }
  }, [cartItems, isAuthenticated]);

  const updateQuantity = useCallback(async (productId, priceType, quantity) => {
    if (quantity < 1) {
      removeFromCart(productId, priceType);
      return;
    }
    const newItems = cartItems.map((item) =>
      item.product._id === productId && item.priceType === priceType
        ? { ...item, quantity }
        : item
    );
    setCartItems(newItems);

    if (isAuthenticated) {
      try {
        await axios.put('/api/cart/update', { productId, priceType, quantity });
      } catch {}
    }
  }, [cartItems, isAuthenticated, removeFromCart]);

  const clearCart = useCallback(async () => {
    setCartItems([]);
    setCoupon(null);
    localStorage.removeItem(CART_KEY);

    if (isAuthenticated) {
      try {
        await axios.delete('/api/cart/clear');
      } catch {}
    }
  }, [isAuthenticated]);

  const applyCoupon = async (code) => {
    try {
      const { data } = await axios.post('/api/coupons/validate', { code, total: getSubtotal() });
      setCoupon(data.coupon);
      toast.success(`Coupon applied! You save ${data.coupon.discountType === 'percentage' ? data.coupon.discountValue + '%' : '₹' + data.coupon.discountValue}`);
      return { success: true, coupon: data.coupon };
    } catch (error) {
      const message = error.response?.data?.message || 'Invalid coupon code.';
      toast.error(message);
      return { success: false, message };
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    toast.info('Coupon removed.');
  };

  const getSubtotal = () =>
    cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getDiscount = () => {
    if (!coupon) return 0;
    const subtotal = getSubtotal();
    if (coupon.discountType === 'percentage') {
      return Math.min((subtotal * coupon.discountValue) / 100, coupon.maxDiscount || Infinity);
    }
    return coupon.discountValue;
  };

  const getTax = () => {
    const subtotal = getSubtotal() - getDiscount();
    return Math.round(subtotal * 0.18 * 100) / 100; // 18% GST
  };

  const getTotal = () => {
    const subtotal = getSubtotal();
    const discount = getDiscount();
    const tax = getTax();
    return Math.round((subtotal - discount + tax) * 100) / 100;
  };

  const getCartCount = () =>
    cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const isWholesaleEligible = () => {
    return user?.role === 'wholesaler' || user?.role === 'retailer';
  };

  const value = {
    cartItems,
    loading,
    coupon,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    applyCoupon,
    removeCoupon,
    getSubtotal,
    getDiscount,
    getTax,
    getTotal,
    getCartCount,
    isWholesaleEligible,
    fetchCart,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export default CartContext;
