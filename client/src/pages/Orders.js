import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaEye, FaFilter, FaChevronRight, FaChevronLeft, FaShoppingBag } from 'react-icons/fa';
import api from '../utils/api';
import OrderStatusBadge from '../components/OrderStatusBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const statusFilters = ['All', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    fetchOrders();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter, page]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter !== 'All') params.status = statusFilter;
      const { data } = await api.get('/orders/my-orders', { params });
      setOrders(data.orders || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {
      toast.error('Failed to load orders.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title">My Orders</h1>
          <p className="page-subtitle">{total} total orders</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        {/* Status Filters */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px', alignItems: 'center' }}>
          <FaFilter size={13} style={{ color: 'var(--text-muted)' }} />
          {statusFilters.map((s) => (
            <button
              key={s}
              onClick={() => { setStatusFilter(s); setPage(1); }}
              style={{
                padding: '6px 14px',
                borderRadius: '20px',
                border: `1.5px solid ${statusFilter === s ? 'var(--primary)' : 'var(--border)'}`,
                background: statusFilter === s ? 'var(--primary)' : 'white',
                color: statusFilter === s ? 'white' : 'var(--text-secondary)',
                fontSize: '13px',
                fontWeight: statusFilter === s ? 600 : 400,
                cursor: 'pointer',
                transition: 'all 0.15s',
                textTransform: s === 'All' ? 'none' : 'capitalize',
              }}
            >
              {s}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner text="Loading your orders..." />
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaShoppingBag /></div>
            <h3>No orders found</h3>
            <p>{statusFilter !== 'All' ? `No ${statusFilter} orders found.` : "You haven't placed any orders yet."}</p>
            <Link to="/products" className="btn btn-primary">Start Shopping</Link>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Date</th>
                    <th>Items</th>
                    <th>Total</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id}>
                      <td>
                        <span style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace', fontSize: '13px' }}>
                          #{order.orderNumber || order._id.slice(-8).toUpperCase()}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                        {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                      </td>
                      <td style={{ fontWeight: 700, fontSize: '14px' }}>
                        ₹{order.total?.toLocaleString('en-IN')}
                      </td>
                      <td>
                        <span style={{ textTransform: 'capitalize', fontSize: '13px', color: 'var(--text-secondary)' }}>
                          {order.paymentMethod}
                        </span>
                      </td>
                      <td>
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td>
                        <Link to={`/orders/${order._id}`} className="btn btn-outline btn-sm" style={{ fontSize: '12px' }}>
                          <FaEye size={12} /> View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                <button className="page-btn" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                  <FaChevronLeft size={12} />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
                <button className="page-btn" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  <FaChevronRight size={12} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Orders;
