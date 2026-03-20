import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaMapMarkerAlt, FaCreditCard, FaMobileAlt, FaMoneyBillWave,
  FaHandshake, FaLock, FaCheckCircle, FaShoppingBag,
} from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import { toast } from 'react-toastify';

const paymentMethods = [
  { id: 'card', label: 'Credit / Debit Card', icon: <FaCreditCard size={20} />, desc: 'Visa, Mastercard, RuPay' },
  { id: 'upi', label: 'UPI', icon: <FaMobileAlt size={20} />, desc: 'GPay, PhonePe, Paytm, UPI ID' },
  { id: 'cod', label: 'Cash on Delivery', icon: <FaMoneyBillWave size={20} />, desc: 'Pay when you receive' },
  { id: 'credit', label: 'Credit Payment', icon: <FaHandshake size={20} />, desc: 'Pay within 30 days (Wholesalers)' },
];

const Checkout = () => {
  const { cartItems, getSubtotal, getDiscount, getTax, getTotal, coupon, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1=address, 2=payment, 3=confirm
  const [loading, setLoading] = useState(false);

  const [address, setAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    pincode: '',
    landmark: '',
    useSaved: true,
  });

  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '', name: '' });
  const [upiId, setUpiId] = useState('');
  const [errors, setErrors] = useState({});

  const validateAddress = () => {
    const errs = {};
    if (!address.fullName.trim()) errs.fullName = 'Full name is required';
    if (!address.phone || !/^[6-9]\d{9}$/.test(address.phone)) errs.phone = 'Valid 10-digit phone required';
    if (!address.street.trim()) errs.street = 'Street address is required';
    if (!address.city.trim()) errs.city = 'City is required';
    if (!address.state.trim()) errs.state = 'State is required';
    if (!address.pincode || !/^\d{6}$/.test(address.pincode)) errs.pincode = 'Valid 6-digit PIN code required';
    return errs;
  };

  const handleAddressNext = () => {
    if (address.useSaved && user?.address) {
      setStep(2);
      return;
    }
    const errs = validateAddress();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setStep(2);
  };

  const handlePlaceOrder = async () => {
    setLoading(true);
    try {
      const shippingAddress = address.useSaved && user?.address
        ? (typeof user.address === 'string' ? { street: user.address, fullName: user.name, phone: user.phone } : user.address)
        : { fullName: address.fullName, phone: address.phone, street: address.street, city: address.city, state: address.state, pincode: address.pincode, landmark: address.landmark };

      const orderData = {
        items: cartItems.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          price: item.price,
          priceType: item.priceType,
        })),
        shippingAddress,
        paymentMethod,
        subtotal: getSubtotal(),
        discount: getDiscount(),
        tax: getTax(),
        total: getTotal(),
        couponCode: coupon?.code,
      };

      const { data } = await api.post('/orders', orderData);
      await clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${data.order._id}`, { state: { newOrder: true } });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    ...(errors[field] ? { borderColor: 'var(--danger)' } : {}),
  });

  const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: 'var(--text-secondary)',
    marginBottom: '5px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title">Checkout</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '12px', flexWrap: 'wrap' }}>
            {[{ n: 1, label: 'Shipping' }, { n: 2, label: 'Payment' }, { n: 3, label: 'Review' }].map((s) => (
              <React.Fragment key={s.n}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: '50%',
                    background: step >= s.n ? 'var(--primary)' : 'var(--light-gray)',
                    color: step >= s.n ? 'white' : 'var(--text-muted)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '13px', fontWeight: 700, flexShrink: 0,
                  }}>
                    {step > s.n ? <FaCheckCircle size={14} /> : s.n}
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: step === s.n ? 700 : 400, color: step >= s.n ? 'var(--primary)' : 'var(--text-muted)' }}>
                    {s.label}
                  </span>
                </div>
                {s.n < 3 && <div style={{ width: 40, height: 2, background: step > s.n ? 'var(--primary)' : 'var(--light-gray)' }} />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '28px', alignItems: 'start' }}>
          {/* Main Content */}
          <div>
            {/* Step 1: Address */}
            {step === 1 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FaMapMarkerAlt style={{ color: 'var(--secondary)' }} />
                  <span style={{ fontWeight: 700, fontSize: '16px' }}>Shipping Address</span>
                </div>
                <div style={{ padding: '22px' }}>
                  {user?.address && (
                    <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', marginBottom: '20px', padding: '14px', border: `2px solid ${address.useSaved ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 'var(--radius)', cursor: 'pointer', transition: 'border-color 0.2s' }}>
                      <input type="radio" checked={address.useSaved} onChange={() => setAddress((a) => ({ ...a, useSaved: true }))} style={{ marginTop: '2px', accentColor: 'var(--primary)' }} />
                      <div>
                        <div style={{ fontWeight: 600, fontSize: '14px', marginBottom: '3px' }}>Saved Address</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{user.name} • {user.phone}</div>
                        <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{typeof user.address === 'string' ? user.address : `${user.address.street}, ${user.address.city}`}</div>
                      </div>
                    </label>
                  )}

                  <label style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '18px', cursor: 'pointer', fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    <input type="radio" checked={!address.useSaved} onChange={() => setAddress((a) => ({ ...a, useSaved: false }))} style={{ accentColor: 'var(--primary)' }} />
                    {user?.address ? 'Use a different address' : 'Enter delivery address'}
                  </label>

                  {(!address.useSaved || !user?.address) && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                      {[
                        { field: 'fullName', label: 'Full Name', col: '1 / -1', placeholder: 'Recipient name' },
                        { field: 'phone', label: 'Phone Number', placeholder: '10-digit mobile' },
                        { field: 'street', label: 'Street Address', col: '1 / -1', placeholder: 'House/Flat No., Street, Area' },
                        { field: 'city', label: 'City', placeholder: 'City' },
                        { field: 'state', label: 'State', placeholder: 'State' },
                        { field: 'pincode', label: 'PIN Code', placeholder: '6-digit PIN' },
                        { field: 'landmark', label: 'Landmark (Optional)', col: '1 / -1', placeholder: 'Near landmark' },
                      ].map(({ field, label, col, placeholder }) => (
                        <div key={field} style={{ gridColumn: col }}>
                          <label style={labelStyle}>{label}</label>
                          <input
                            type="text"
                            className="form-control"
                            style={inputStyle(field)}
                            placeholder={placeholder}
                            value={address[field]}
                            onChange={(e) => {
                              setAddress((a) => ({ ...a, [field]: e.target.value }));
                              if (errors[field]) setErrors((errs) => ({ ...errs, [field]: '' }));
                            }}
                          />
                          {errors[field] && <div className="form-error">{errors[field]}</div>}
                        </div>
                      ))}
                    </div>
                  )}

                  <button className="btn btn-primary btn-lg" style={{ marginTop: '20px', justifyContent: 'center' }} onClick={handleAddressNext}>
                    Continue to Payment →
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FaCreditCard style={{ color: 'var(--secondary)' }} />
                  <span style={{ fontWeight: 700, fontSize: '16px' }}>Payment Method</span>
                </div>
                <div style={{ padding: '22px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '22px' }}>
                    {paymentMethods.map((pm) => (
                      <label
                        key={pm.id}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: '12px',
                          padding: '14px', border: `2px solid ${paymentMethod === pm.id ? 'var(--primary)' : 'var(--border)'}`,
                          borderRadius: 'var(--radius-md)', cursor: 'pointer',
                          background: paymentMethod === pm.id ? 'rgba(26,82,118,0.04)' : 'white',
                          transition: 'all 0.2s',
                        }}
                      >
                        <input type="radio" value={pm.id} checked={paymentMethod === pm.id} onChange={(e) => setPaymentMethod(e.target.value)} style={{ marginTop: '2px', accentColor: 'var(--primary)' }} />
                        <div style={{ color: paymentMethod === pm.id ? 'var(--primary)' : 'var(--text-secondary)' }}>{pm.icon}</div>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '14px', color: paymentMethod === pm.id ? 'var(--primary)' : 'var(--text-primary)' }}>{pm.label}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '2px' }}>{pm.desc}</div>
                        </div>
                      </label>
                    ))}
                  </div>

                  {paymentMethod === 'card' && (
                    <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-md)', padding: '18px', marginBottom: '18px' }}>
                      <div style={{ display: 'grid', gap: '12px' }}>
                        {[
                          { field: 'name', label: 'Cardholder Name', placeholder: 'Name on card', type: 'text' },
                          { field: 'number', label: 'Card Number', placeholder: '1234 5678 9012 3456', type: 'text', maxLength: 19 },
                        ].map(({ field, label, placeholder, type, maxLength }) => (
                          <div key={field}>
                            <label style={labelStyle}>{label}</label>
                            <input type={type} className="form-control" placeholder={placeholder} maxLength={maxLength} value={cardDetails[field]} onChange={(e) => setCardDetails((c) => ({ ...c, [field]: e.target.value }))} />
                          </div>
                        ))}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                          <div>
                            <label style={labelStyle}>Expiry Date</label>
                            <input type="text" className="form-control" placeholder="MM/YY" maxLength={5} value={cardDetails.expiry} onChange={(e) => setCardDetails((c) => ({ ...c, expiry: e.target.value }))} />
                          </div>
                          <div>
                            <label style={labelStyle}>CVV</label>
                            <input type="password" className="form-control" placeholder="•••" maxLength={4} value={cardDetails.cvv} onChange={(e) => setCardDetails((c) => ({ ...c, cvv: e.target.value }))} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'upi' && (
                    <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-md)', padding: '18px', marginBottom: '18px' }}>
                      <label style={labelStyle}>UPI ID</label>
                      <input type="text" className="form-control" placeholder="yourname@upi" value={upiId} onChange={(e) => setUpiId(e.target.value)} />
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-outline" onClick={() => setStep(1)}>← Back</button>
                    <button className="btn btn-primary btn-lg" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setStep(3)}>
                      Review Order →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Review */}
            {step === 3 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FaShoppingBag style={{ color: 'var(--secondary)' }} />
                  <span style={{ fontWeight: 700, fontSize: '16px' }}>Review & Place Order</span>
                </div>
                <div style={{ padding: '22px' }}>
                  <div style={{ marginBottom: '20px' }}>
                    <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '10px', color: 'var(--text-secondary)' }}>ORDER ITEMS</h3>
                    {cartItems.map((item) => (
                      <div key={`${item.product._id}-${item.priceType}`} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--light-gray)', fontSize: '14px' }}>
                        <span style={{ fontWeight: 500 }}>{item.product.name} × {item.quantity}</span>
                        <span style={{ fontWeight: 700 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn btn-outline" onClick={() => setStep(2)}>← Back</button>
                    <button className="btn btn-accent btn-lg" style={{ flex: 1, justifyContent: 'center' }} onClick={handlePlaceOrder} disabled={loading}>
                      {loading ? (
                        <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Placing Order...</>
                      ) : (
                        <><FaLock size={14} /> Place Order — ₹{getTotal().toLocaleString('en-IN')}</>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden', position: 'sticky', top: 'calc(var(--navbar-height) + 20px)' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '15px' }}>Order Summary</div>
            <div style={{ padding: '16px 20px' }}>
              {cartItems.map((item) => (
                <div key={`${item.product._id}-${item.priceType}`} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)', flex: 1, marginRight: '10px' }}>{item.product.name} ×{item.quantity}</span>
                  <span style={{ fontWeight: 600, flexShrink: 0 }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                </div>
              ))}
              <div className="divider" />
              {[
                { label: 'Subtotal', value: `₹${getSubtotal().toLocaleString('en-IN')}` },
                ...(getDiscount() > 0 ? [{ label: 'Discount', value: `-₹${getDiscount().toLocaleString('en-IN')}`, color: 'var(--accent)' }] : []),
                { label: 'GST (18%)', value: `₹${getTax().toLocaleString('en-IN')}` },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span style={{ color: row.color || 'var(--text-primary)', fontWeight: 600 }}>{row.value}</span>
                </div>
              ))}
              <div className="divider" />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '16px' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>₹{getTotal().toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
