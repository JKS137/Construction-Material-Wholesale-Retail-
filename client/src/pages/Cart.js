import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaTrash, FaMinus, FaPlus, FaShoppingCart, FaTag,
  FaTruck, FaArrowRight, FaLock,
} from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const Cart = () => {
  const {
    cartItems, removeFromCart, updateQuantity,
    applyCoupon, removeCoupon, coupon,
    getSubtotal, getDiscount, getTax, getTotal,
  } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [couponCode, setCouponCode] = useState('');
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    await applyCoupon(couponCode.trim().toUpperCase());
    setApplyingCoupon(false);
    setCouponCode('');
  };

  const handleCheckout = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: '/checkout' } } });
    } else {
      navigate('/checkout');
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="page-wrapper">
        <div className="container" style={{ paddingTop: '30px', paddingBottom: '60px' }}>
          <div className="empty-state">
            <div className="empty-state-icon">
              <FaShoppingCart />
            </div>
            <h3>Your Cart is Empty</h3>
            <p>Looks like you haven't added any items to your cart yet. Browse our products and find what you need!</p>
            <Link to="/products" className="btn btn-primary btn-lg">
              <FaShoppingCart size={16} /> Browse Products
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title">Shopping Cart</h1>
          <p className="page-subtitle">{cartItems.length} item{cartItems.length !== 1 ? 's' : ''} in your cart</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: '28px', alignItems: 'start' }}>
          {/* Cart Items */}
          <div>
            {cartItems.map((item) => {
              const productId = item.product._id;
              const subtotal = item.price * item.quantity;

              return (
                <div
                  key={`${productId}-${item.priceType}`}
                  style={{
                    background: 'white',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--border)',
                    padding: '18px',
                    marginBottom: '14px',
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'flex-start',
                  }}
                >
                  {/* Image */}
                  <div style={{ width: 90, height: 90, borderRadius: 'var(--radius)', overflow: 'hidden', flexShrink: 0, background: 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px' }}>
                    {item.product.images?.[0] ? (
                      <img src={item.product.images[0]} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : '📦'}
                  </div>

                  {/* Details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Link to={`/products/${productId}`} style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)', textDecoration: 'none', display: 'block', marginBottom: '4px' }}>
                      {item.product.name}
                    </Link>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', textTransform: 'capitalize' }}>
                      {item.product.category}
                    </div>
                    <span
                      style={{
                        fontSize: '11px',
                        fontWeight: 600,
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: item.priceType === 'wholesale' ? 'rgba(39,174,96,0.1)' : 'rgba(26,82,118,0.1)',
                        color: item.priceType === 'wholesale' ? 'var(--accent)' : 'var(--primary)',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}
                    >
                      {item.priceType} price
                    </span>
                  </div>

                  {/* Price & Quantity */}
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: '16px', fontWeight: 700, color: 'var(--primary)', marginBottom: '10px' }}>
                      ₹{item.price?.toLocaleString('en-IN')} <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}>/{item.product.unit || 'unit'}</span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: '8px' }}>
                      <button onClick={() => updateQuantity(productId, item.priceType, item.quantity - 1)} style={{ width: 30, height: 30, border: 'none', background: 'var(--light)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                        <FaMinus size={10} />
                      </button>
                      <span style={{ width: 36, textAlign: 'center', fontWeight: 700, fontSize: '14px' }}>{item.quantity}</span>
                      <button onClick={() => updateQuantity(productId, item.priceType, item.quantity + 1)} style={{ width: 30, height: 30, border: 'none', background: 'var(--light)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                        <FaPlus size={10} />
                      </button>
                    </div>

                    <div style={{ fontSize: '15px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                      ₹{subtotal.toLocaleString('en-IN')}
                    </div>

                    <button
                      onClick={() => removeFromCart(productId, item.priceType)}
                      style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', marginLeft: 'auto' }}
                    >
                      <FaTrash size={12} /> Remove
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Continue Shopping */}
            <div style={{ marginTop: '8px' }}>
              <Link to="/products" style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: 500, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                ← Continue Shopping
              </Link>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden', position: 'sticky', top: 'calc(var(--navbar-height) + 20px)' }}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '16px' }}>
              Order Summary
            </div>
            <div style={{ padding: '18px 20px' }}>
              {/* Coupon */}
              {coupon ? (
                <div style={{ background: 'rgba(39,174,96,0.1)', border: '1px solid rgba(39,174,96,0.3)', borderRadius: 'var(--radius)', padding: '10px 12px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--accent)', fontSize: '13px', fontWeight: 600 }}>
                    <FaTag size={12} />
                    Coupon "{coupon.code}" applied
                  </div>
                  <button onClick={removeCoupon} style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '12px' }}>Remove</button>
                </div>
              ) : (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <FaTag size={11} /> Have a coupon?
                  </div>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      className="form-control"
                      style={{ fontSize: '13px', padding: '8px 10px', textTransform: 'uppercase' }}
                      placeholder="Coupon code"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleApplyCoupon()}
                    />
                    <button className="btn btn-outline btn-sm" onClick={handleApplyCoupon} disabled={applyingCoupon || !couponCode.trim()} style={{ flexShrink: 0, padding: '8px 12px' }}>
                      {applyingCoupon ? <span className="spinner spinner-sm" /> : 'Apply'}
                    </button>
                  </div>
                </div>
              )}

              <div className="divider" />

              {/* Price breakdown */}
              {[
                { label: 'Subtotal', value: `₹${getSubtotal().toLocaleString('en-IN')}` },
                ...(getDiscount() > 0 ? [{ label: 'Discount', value: `-₹${getDiscount().toLocaleString('en-IN')}`, color: 'var(--accent)' }] : []),
                { label: 'GST (18%)', value: `₹${getTax().toLocaleString('en-IN')}` },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', fontSize: '14px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: row.color || 'var(--text-primary)' }}>{row.value}</span>
                </div>
              ))}

              <div className="divider" />

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontWeight: 700, fontSize: '16px' }}>Total</span>
                <span style={{ fontWeight: 800, fontSize: '22px', color: 'var(--primary)' }}>₹{getTotal().toLocaleString('en-IN')}</span>
              </div>

              <button className="btn btn-primary w-full btn-lg" style={{ justifyContent: 'center' }} onClick={handleCheckout}>
                <FaLock size={14} />
                Proceed to Checkout
                <FaArrowRight size={14} />
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '14px', color: 'var(--text-muted)', fontSize: '12px' }}>
                <FaTruck size={12} />
                Free delivery on orders above ₹5,000
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
