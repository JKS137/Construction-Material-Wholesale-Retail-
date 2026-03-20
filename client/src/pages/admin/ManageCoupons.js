import React, { useState, useEffect } from 'react';
import { FaPlus, FaEdit, FaTrash, FaTag, FaSave, FaTimes } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const defaultForm = {
  code: '',
  discountType: 'percentage',
  discountValue: '',
  minOrderAmount: '',
  maxDiscount: '',
  usageLimit: '',
  expiryDate: '',
  isActive: true,
  description: '',
};

const ManageCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => { fetchCoupons(); }, []);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/coupons');
      setCoupons(data.coupons || data || []);
    } catch {
      toast.error('Failed to load coupons.');
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingCoupon(null);
    setForm({ ...defaultForm, expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0] });
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (coupon) => {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code || '',
      discountType: coupon.discountType || 'percentage',
      discountValue: coupon.discountValue || '',
      minOrderAmount: coupon.minOrderAmount || '',
      maxDiscount: coupon.maxDiscount || '',
      usageLimit: coupon.usageLimit || '',
      expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate).toISOString().split('T')[0] : '',
      isActive: coupon.isActive !== false,
      description: coupon.description || '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!form.code.trim()) errs.code = 'Coupon code is required';
    else if (!/^[A-Z0-9_-]{3,20}$/.test(form.code.toUpperCase())) errs.code = 'Code must be 3-20 alphanumeric characters';
    if (!form.discountValue || isNaN(form.discountValue) || +form.discountValue <= 0) errs.discountValue = 'Valid discount value required';
    if (form.discountType === 'percentage' && +form.discountValue > 100) errs.discountValue = 'Percentage cannot exceed 100';
    if (!form.expiryDate) errs.expiryDate = 'Expiry date is required';
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        code: form.code.toUpperCase().trim(),
        discountValue: +form.discountValue,
        minOrderAmount: form.minOrderAmount ? +form.minOrderAmount : undefined,
        maxDiscount: form.maxDiscount ? +form.maxDiscount : undefined,
        usageLimit: form.usageLimit ? +form.usageLimit : undefined,
      };
      if (editingCoupon) {
        await api.put(`/admin/coupons/${editingCoupon._id}`, payload);
        toast.success('Coupon updated!');
      } else {
        await api.post('/admin/coupons', payload);
        toast.success('Coupon created!');
      }
      setShowModal(false);
      fetchCoupons();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save coupon.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this coupon?')) return;
    setDeleting(id);
    try {
      await api.delete(`/admin/coupons/${id}`);
      toast.success('Coupon deleted.');
      setCoupons((prev) => prev.filter((c) => c._id !== id));
    } catch {
      toast.error('Failed to delete coupon.');
    } finally {
      setDeleting(null);
    }
  };

  const isExpired = (date) => new Date(date) < new Date();

  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' };

  return (
    <div className="dashboard-layout" style={{ paddingTop: 'var(--navbar-height)' }}>
      <Sidebar />
      <main className="dashboard-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 800 }}>Manage Coupons</h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{coupons.length} coupons total</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <FaPlus size={13} /> Create Coupon
          </button>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading coupons..." />
        ) : coupons.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaTag /></div>
            <h3>No coupons yet</h3>
            <p>Create discount coupons to attract customers.</p>
            <button className="btn btn-primary" onClick={openAdd}><FaPlus size={13} /> Create First Coupon</button>
          </div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Max Discount</th>
                  <th>Usage</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon._id}>
                    <td>
                      <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '14px', background: 'var(--light)', padding: '3px 10px', borderRadius: 'var(--radius-sm)', color: 'var(--primary)', letterSpacing: '1px' }}>
                        {coupon.code}
                      </span>
                      {coupon.description && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>{coupon.description}</div>}
                    </td>
                    <td style={{ fontWeight: 700, fontSize: '14px', color: 'var(--accent)' }}>
                      {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue?.toLocaleString('en-IN')}`}
                    </td>
                    <td style={{ fontSize: '13px' }}>
                      {coupon.minOrderAmount ? `₹${coupon.minOrderAmount?.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td style={{ fontSize: '13px' }}>
                      {coupon.maxDiscount ? `₹${coupon.maxDiscount?.toLocaleString('en-IN')}` : '—'}
                    </td>
                    <td style={{ fontSize: '13px' }}>
                      {coupon.usedCount || 0}{coupon.usageLimit ? ` / ${coupon.usageLimit}` : ' / ∞'}
                    </td>
                    <td style={{ fontSize: '12px', color: isExpired(coupon.expiryDate) ? 'var(--danger)' : 'var(--text-secondary)' }}>
                      {new Date(coupon.expiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      {isExpired(coupon.expiryDate) && <div style={{ fontSize: '10px', color: 'var(--danger)', fontWeight: 600 }}>EXPIRED</div>}
                    </td>
                    <td>
                      <span className={`badge ${coupon.isActive && !isExpired(coupon.expiryDate) ? 'badge-success' : 'badge-danger'}`}>
                        {coupon.isActive && !isExpired(coupon.expiryDate) ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-outline btn-sm" onClick={() => openEdit(coupon)} style={{ padding: '5px 10px' }}>
                          <FaEdit size={12} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(coupon._id)} disabled={deleting === coupon._id} style={{ padding: '5px 10px' }}>
                          {deleting === coupon._id ? <span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : <FaTrash size={12} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '520px', boxShadow: 'var(--shadow-lg)', maxHeight: '90vh', overflowY: 'auto' }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px' }}>{editingCoupon ? 'Edit Coupon' : 'Create Coupon'}</h3>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                  <FaTimes size={16} />
                </button>
              </div>
              <form onSubmit={handleSave} style={{ padding: '22px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Coupon Code <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="text" className={`form-control ${formErrors.code ? 'error' : ''}`} style={{ textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 700 }} placeholder="e.g., SAVE20" value={form.code} onChange={(e) => { setForm((f) => ({ ...f, code: e.target.value.toUpperCase() })); setFormErrors((er) => ({ ...er, code: '' })); }} />
                    {formErrors.code && <div className="form-error">{formErrors.code}</div>}
                  </div>

                  <div>
                    <label style={labelStyle}>Discount Type</label>
                    <select className="form-control form-select" value={form.discountType} onChange={(e) => setForm((f) => ({ ...f, discountType: e.target.value }))}>
                      <option value="percentage">Percentage (%)</option>
                      <option value="fixed">Fixed Amount (₹)</option>
                    </select>
                  </div>

                  <div>
                    <label style={labelStyle}>Discount Value <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="number" className={`form-control ${formErrors.discountValue ? 'error' : ''}`} placeholder={form.discountType === 'percentage' ? 'e.g., 15' : 'e.g., 500'} value={form.discountValue} onChange={(e) => { setForm((f) => ({ ...f, discountValue: e.target.value })); setFormErrors((er) => ({ ...er, discountValue: '' })); }} min="0" />
                    {formErrors.discountValue && <div className="form-error">{formErrors.discountValue}</div>}
                  </div>

                  <div>
                    <label style={labelStyle}>Min Order Amount (₹)</label>
                    <input type="number" className="form-control" placeholder="Optional" value={form.minOrderAmount} onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: e.target.value }))} min="0" />
                  </div>

                  <div>
                    <label style={labelStyle}>Max Discount (₹)</label>
                    <input type="number" className="form-control" placeholder="Optional cap" value={form.maxDiscount} onChange={(e) => setForm((f) => ({ ...f, maxDiscount: e.target.value }))} min="0" />
                  </div>

                  <div>
                    <label style={labelStyle}>Usage Limit</label>
                    <input type="number" className="form-control" placeholder="∞ unlimited" value={form.usageLimit} onChange={(e) => setForm((f) => ({ ...f, usageLimit: e.target.value }))} min="1" />
                  </div>

                  <div>
                    <label style={labelStyle}>Expiry Date <span style={{ color: 'var(--danger)' }}>*</span></label>
                    <input type="date" className={`form-control ${formErrors.expiryDate ? 'error' : ''}`} value={form.expiryDate} onChange={(e) => { setForm((f) => ({ ...f, expiryDate: e.target.value })); setFormErrors((er) => ({ ...er, expiryDate: '' })); }} min={new Date().toISOString().split('T')[0]} />
                    {formErrors.expiryDate && <div className="form-error">{formErrors.expiryDate}</div>}
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Description</label>
                    <input type="text" className="form-control" placeholder="Optional description for this coupon" value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                      <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} style={{ accentColor: 'var(--primary)', width: 16, height: 16 }} />
                      <span style={{ fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>Coupon is active</span>
                    </label>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                    {saving ? <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Saving...</> : <><FaSave size={13} /> {editingCoupon ? 'Update Coupon' : 'Create Coupon'}</>}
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

export default ManageCoupons;
