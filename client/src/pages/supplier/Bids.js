import React, { useState, useEffect } from 'react';
import {
  FaGavel, FaPlus, FaCheck, FaTimes, FaRupeeSign,
  FaClock, FaBoxes, FaSave,
} from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const Bids = () => {
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myBids, setMyBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('available');
  const [bidModal, setBidModal] = useState(null); // the order to bid on
  const [bidForm, setBidForm] = useState({ amount: '', message: '', deliveryDays: '7' });
  const [bidFormErrors, setBidFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [availRes, bidsRes] = await Promise.allSettled([
        api.get('/supplier/available-orders'),
        api.get('/supplier/bids'),
      ]);
      if (availRes.status === 'fulfilled') setAvailableOrders(availRes.value.data.orders || []);
      else setAvailableOrders([]);
      if (bidsRes.status === 'fulfilled') setMyBids(bidsRes.value.data.bids || []);
      else setMyBids([]);
    } catch {
      toast.error('Failed to load bids data.');
    } finally {
      setLoading(false);
    }
  };

  const openBidModal = (order) => {
    setBidModal(order);
    setBidForm({ amount: '', message: '', deliveryDays: '7' });
    setBidFormErrors({});
  };

  const validateBid = () => {
    const errs = {};
    if (!bidForm.amount || isNaN(bidForm.amount) || +bidForm.amount <= 0) errs.amount = 'Valid bid amount required';
    if (!bidForm.message.trim()) errs.message = 'Message is required';
    if (!bidForm.deliveryDays || isNaN(bidForm.deliveryDays) || +bidForm.deliveryDays < 1) errs.deliveryDays = 'Valid delivery days required';
    return errs;
  };

  const handleSubmitBid = async (e) => {
    e.preventDefault();
    const errs = validateBid();
    if (Object.keys(errs).length) { setBidFormErrors(errs); return; }
    setSubmitting(true);
    try {
      await api.post('/supplier/bids', {
        orderId: bidModal._id,
        amount: +bidForm.amount,
        message: bidForm.message,
        deliveryDays: +bidForm.deliveryDays,
      });
      toast.success('Bid submitted successfully!');
      setBidModal(null);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit bid.');
    } finally {
      setSubmitting(false);
    }
  };

  const getBidStatusBadge = (status) => {
    const map = {
      pending: { bg: '#fff3cd', color: '#856404', label: 'Pending' },
      accepted: { bg: '#d4edda', color: '#155724', label: 'Accepted' },
      rejected: { bg: '#f8d7da', color: '#721c24', label: 'Rejected' },
      withdrawn: { bg: '#e9ecef', color: '#495057', label: 'Withdrawn' },
    };
    const config = map[status] || map.pending;
    return (
      <span style={{ padding: '3px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 600, background: config.bg, color: config.color, textTransform: 'uppercase' }}>
        {config.label}
      </span>
    );
  };

  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' };

  return (
    <div className="dashboard-layout" style={{ paddingTop: 'var(--navbar-height)' }}>
      <Sidebar />
      <main className="dashboard-content">
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FaGavel style={{ color: 'var(--secondary)' }} />
            Bidding Center
          </h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Compete for bulk orders and grow your business
          </p>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '0', marginBottom: '24px', borderBottom: '2px solid var(--border)' }}>
          {[
            { id: 'available', label: `Available Orders (${availableOrders.length})` },
            { id: 'mybids', label: `My Bids (${myBids.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '10px 20px', border: 'none', background: 'none', cursor: 'pointer',
                fontSize: '14px', fontWeight: activeTab === tab.id ? 700 : 400,
                color: activeTab === tab.id ? 'var(--primary)' : 'var(--text-secondary)',
                borderBottom: `2px solid ${activeTab === tab.id ? 'var(--primary)' : 'transparent'}`,
                marginBottom: '-2px', transition: 'all 0.15s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <LoadingSpinner text="Loading bids..." />
        ) : activeTab === 'available' ? (
          availableOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FaBoxes /></div>
              <h3>No Available Orders</h3>
              <p>There are no bulk orders available for bidding right now. Check back later.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {availableOrders.map((order) => (
                <div key={order._id} style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '20px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                      <span style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '14px', color: 'var(--primary)' }}>
                        #{order.orderNumber || order._id?.slice(-8).toUpperCase()}
                      </span>
                      <span className="badge badge-primary">{order.items?.length} items</span>
                    </div>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '8px' }}>
                      {order.items?.map((item, i) => (
                        <span key={i}>{item.product?.name || 'Product'} × {item.quantity}{i < order.items.length - 1 ? ', ' : ''}</span>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <FaRupeeSign size={11} />
                        Budget: <strong style={{ color: 'var(--primary)' }}>₹{order.budgetMin?.toLocaleString('en-IN')} – ₹{order.budgetMax?.toLocaleString('en-IN')}</strong>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '13px', color: 'var(--text-muted)' }}>
                        <FaClock size={11} />
                        Deadline: {new Date(order.deadline || Date.now() + 7 * 86400000).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </div>
                    </div>
                    {order.notes && <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', fontStyle: 'italic' }}>{order.notes}</p>}
                  </div>
                  <button className="btn btn-primary btn-sm" onClick={() => openBidModal(order)}>
                    <FaGavel size={12} /> Submit Bid
                  </button>
                </div>
              ))}
            </div>
          )
        ) : (
          myBids.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><FaGavel /></div>
              <h3>No Bids Yet</h3>
              <p>You haven't submitted any bids. Browse available orders and start bidding!</p>
              <button className="btn btn-primary" onClick={() => setActiveTab('available')}>View Available Orders</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '14px' }}>
              {myBids.map((bid) => (
                <div key={bid._id} style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px', marginBottom: '4px' }}>
                      #{bid.order?.orderNumber || bid.orderId?.slice(-8).toUpperCase()}
                    </div>
                    <div style={{ fontSize: '22px', fontWeight: 800, color: 'var(--primary)' }}>
                      ₹{bid.amount?.toLocaleString('en-IN')}
                    </div>
                    {bid.message && <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '400px' }}>{bid.message}</p>}
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                      Delivery: {bid.deliveryDays} days • Submitted: {new Date(bid.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </div>
                  {getBidStatusBadge(bid.status)}
                </div>
              ))}
            </div>
          )
        )}

        {/* Bid Modal */}
        {bidModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '480px', boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px' }}>Submit Bid</h3>
                <button onClick={() => setBidModal(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><FaTimes size={16} /></button>
              </div>
              <form onSubmit={handleSubmitBid} style={{ padding: '22px' }}>
                <div style={{ background: 'var(--light)', borderRadius: 'var(--radius)', padding: '12px', marginBottom: '16px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Order: <strong>#{bidModal.orderNumber || bidModal._id?.slice(-8).toUpperCase()}</strong>
                  {bidModal.budgetMax && <span style={{ marginLeft: '10px', color: 'var(--primary)' }}>Max Budget: ₹{bidModal.budgetMax?.toLocaleString('en-IN')}</span>}
                </div>

                {[
                  { name: 'amount', label: 'Your Bid Amount (₹)', type: 'number', placeholder: 'Enter your competitive price', required: true },
                  { name: 'deliveryDays', label: 'Estimated Delivery (days)', type: 'number', placeholder: 'e.g., 7', required: true },
                ].map(({ name, label, type, placeholder, required }) => (
                  <div className="form-group" key={name}>
                    <label style={labelStyle}>{label}{required && <span style={{ color: 'var(--danger)' }}>*</span>}</label>
                    <input type={type} className={`form-control ${bidFormErrors[name] ? 'error' : ''}`} placeholder={placeholder} value={bidForm[name]} onChange={(e) => { setBidForm((f) => ({ ...f, [name]: e.target.value })); setBidFormErrors((er) => ({ ...er, [name]: '' })); }} min="0" />
                    {bidFormErrors[name] && <div className="form-error">{bidFormErrors[name]}</div>}
                  </div>
                ))}

                <div className="form-group">
                  <label style={labelStyle}>Message <span style={{ color: 'var(--danger)' }}>*</span></label>
                  <textarea className={`form-control ${bidFormErrors.message ? 'error' : ''}`} rows={3} placeholder="Describe your offer, quality assurance, delivery terms..." value={bidForm.message} onChange={(e) => { setBidForm((f) => ({ ...f, message: e.target.value })); setBidFormErrors((er) => ({ ...er, message: '' })); }} />
                  {bidFormErrors.message && <div className="form-error">{bidFormErrors.message}</div>}
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setBidModal(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={submitting} style={{ flex: 1, justifyContent: 'center' }}>
                    {submitting ? <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Submitting...</> : <><FaGavel size={13} /> Submit Bid</>}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Bids;
