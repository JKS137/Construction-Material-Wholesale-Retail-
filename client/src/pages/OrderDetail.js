import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import {
  FaDownload, FaMapMarkerAlt, FaCreditCard, FaCheckCircle,
  FaTruck, FaBox, FaBoxOpen, FaClock, FaTimesCircle, FaSpinner,
  FaChevronRight,
} from 'react-icons/fa';
import api from '../utils/api';
import OrderStatusBadge from '../components/OrderStatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const timelineSteps = [
  { status: 'pending', icon: <FaClock size={16} />, label: 'Order Placed' },
  { status: 'confirmed', icon: <FaCheckCircle size={16} />, label: 'Confirmed' },
  { status: 'processing', icon: <FaSpinner size={16} />, label: 'Processing' },
  { status: 'shipped', icon: <FaTruck size={16} />, label: 'Shipped' },
  { status: 'delivered', icon: <FaBoxOpen size={16} />, label: 'Delivered' },
];

const statusOrder = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];

const OrderDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const isNewOrder = location.state?.newOrder;

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloadingInvoice, setDownloadingInvoice] = useState(false);

  useEffect(() => {
    fetchOrder();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchOrder = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order || data);
    } catch {
      toast.error('Failed to load order details.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadInvoice = async () => {
    setDownloadingInvoice(true);
    try {
      const response = await api.get(`/orders/${id}/invoice`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${order.orderNumber || id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded!');
    } catch {
      toast.error('Failed to download invoice.');
    } finally {
      setDownloadingInvoice(false);
    }
  };

  if (loading) return <div className="page-wrapper"><LoadingSpinner text="Loading order details..." /></div>;
  if (!order) return <div className="page-wrapper"><div className="container" style={{ paddingTop: '40px' }}><p>Order not found.</p></div></div>;

  const currentStatusIndex = statusOrder.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="page-wrapper">
      {isNewOrder && (
        <div style={{ background: 'var(--accent)', color: 'white', padding: '14px', textAlign: 'center', fontSize: '15px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          <FaCheckCircle size={18} />
          Order placed successfully! Thank you for shopping with BuildMart.
        </div>
      )}

      <div className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>
            <Link to="/orders" style={{ color: 'var(--text-muted)' }}>My Orders</Link>
            <FaChevronRight size={10} />
            <span>#{order.orderNumber || id.slice(-8).toUpperCase()}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 className="page-title">Order #{order.orderNumber || id.slice(-8).toUpperCase()}</h1>
              <p className="page-subtitle">
                Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <OrderStatusBadge status={order.status} />
              <button className="btn btn-outline btn-sm" onClick={handleDownloadInvoice} disabled={downloadingInvoice} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {downloadingInvoice ? <span className="spinner spinner-sm" /> : <FaDownload size={12} />}
                Invoice
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        {/* Timeline */}
        {!isCancelled && (
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '24px', marginBottom: '24px' }}>
            <h3 style={{ fontWeight: 700, marginBottom: '20px', fontSize: '15px' }}>Order Tracking</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'relative', flexWrap: 'wrap', gap: '16px' }}>
              <div style={{ position: 'absolute', top: '20px', left: '10%', right: '10%', height: '2px', background: 'var(--light-gray)', zIndex: 0 }} />
              {timelineSteps.map((step, idx) => {
                const done = idx <= currentStatusIndex;
                const active = idx === currentStatusIndex;
                return (
                  <div key={step.status} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', zIndex: 1, minWidth: '80px' }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: '50%',
                      background: done ? 'var(--primary)' : 'white',
                      border: `2px solid ${done ? 'var(--primary)' : 'var(--border)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: done ? 'white' : 'var(--text-muted)',
                      boxShadow: active ? '0 0 0 4px rgba(26,82,118,0.15)' : 'none',
                      transition: 'all 0.3s',
                    }}>
                      {step.icon}
                    </div>
                    <span style={{ fontSize: '12px', fontWeight: done ? 600 : 400, color: done ? 'var(--primary)' : 'var(--text-muted)', textAlign: 'center' }}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {isCancelled && (
          <div className="alert alert-danger" style={{ marginBottom: '24px' }}>
            <FaTimesCircle size={16} />
            This order has been cancelled.
            {order.cancellationReason && ` Reason: ${order.cancellationReason}`}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px', alignItems: 'start' }}>
          <div>
            {/* Items */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '20px' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '15px' }}>
                <FaBox style={{ marginRight: 8, color: 'var(--secondary)' }} />
                Order Items ({order.items?.length})
              </div>
              {order.items?.map((item, idx) => (
                <div key={idx} style={{ display: 'flex', gap: '14px', padding: '14px 20px', borderBottom: '1px solid var(--light-gray)', alignItems: 'center' }}>
                  <div style={{ width: 68, height: 68, borderRadius: 'var(--radius)', background: 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', flexShrink: 0 }}>
                    {item.product?.images?.[0] ? (
                      <img src={item.product.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius)' }} />
                    ) : '📦'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <Link to={`/products/${item.product?._id}`} style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>
                      {item.product?.name || 'Product'}
                    </Link>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '3px' }}>
                      Qty: {item.quantity} × ₹{item.price?.toLocaleString('en-IN')}
                      {item.priceType && <span style={{ marginLeft: '8px', textTransform: 'capitalize', color: 'var(--accent)' }}>({item.priceType})</span>}
                    </div>
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--primary)', flexShrink: 0 }}>
                    ₹{(item.price * item.quantity).toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping Address */}
            {order.shippingAddress && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '20px', marginBottom: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', fontWeight: 700, fontSize: '15px' }}>
                  <FaMapMarkerAlt style={{ color: 'var(--secondary)' }} />
                  Shipping Address
                </div>
                <div style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  <div style={{ fontWeight: 600 }}>{order.shippingAddress.fullName}</div>
                  <div>{order.shippingAddress.street}</div>
                  {order.shippingAddress.city && <div>{order.shippingAddress.city}, {order.shippingAddress.state} — {order.shippingAddress.pincode}</div>}
                  {order.shippingAddress.phone && <div>Phone: {order.shippingAddress.phone}</div>}
                </div>
              </div>
            )}
          </div>

          {/* Summary */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '15px' }}>Payment Info</div>
            <div style={{ padding: '16px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px', padding: '10px', background: 'var(--light)', borderRadius: 'var(--radius)' }}>
                <FaCreditCard style={{ color: 'var(--primary)' }} />
                <span style={{ fontSize: '14px', fontWeight: 500, textTransform: 'capitalize' }}>{order.paymentMethod}</span>
                <span className={`badge ${order.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'}`} style={{ marginLeft: 'auto' }}>
                  {order.paymentStatus || 'pending'}
                </span>
              </div>

              {[
                { label: 'Subtotal', value: `₹${order.subtotal?.toLocaleString('en-IN') || '—'}` },
                ...(order.discount > 0 ? [{ label: 'Discount', value: `-₹${order.discount?.toLocaleString('en-IN')}`, color: 'var(--accent)' }] : []),
                { label: 'GST (18%)', value: `₹${order.tax?.toLocaleString('en-IN') || '—'}` },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: row.color || 'var(--text-primary)' }}>{row.value}</span>
                </div>
              ))}
              <div className="divider" />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '18px' }}>
                <span>Total</span>
                <span style={{ color: 'var(--primary)' }}>₹{order.total?.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
