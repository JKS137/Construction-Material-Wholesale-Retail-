import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaBox, FaShoppingBag, FaGavel, FaArrowRight,
  FaPlus, FaEdit, FaTrash, FaSave, FaTimes, FaExclamationTriangle,
} from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import StatCard from '../../components/StatCard';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';

const categories = ['Cement', 'Bricks', 'Steel', 'Wood', 'Tiles', 'Sand', 'Paint', 'Roofing', 'Pipes', 'Electrical', 'Plumbing', 'Other'];
const units = ['bag', 'kg', 'ton', 'piece', 'sqft', 'sqm', 'liter', 'meter', 'unit', 'bundle'];

const defaultForm = { name: '', description: '', category: 'Cement', retailPrice: '', wholesalePrice: '', stock: '', unit: 'bag', brand: '' };

const SupplierDashboard = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bids, setBids] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, ordersRes, bidsRes] = await Promise.allSettled([
        api.get('/supplier/products'),
        api.get('/supplier/orders'),
        api.get('/supplier/bids'),
      ]);
      if (prodRes.status === 'fulfilled') setProducts(prodRes.value.data.products || []);
      if (ordersRes.status === 'fulfilled') setOrders(ordersRes.value.data.orders || []);
      if (bidsRes.status === 'fulfilled') setBids(bidsRes.value.data.bids || []);
    } catch {
      toast.error('Failed to load supplier data.');
    } finally {
      setLoading(false);
    }
  };

  const openAdd = () => {
    setEditingProduct(null);
    setForm(defaultForm);
    setFormErrors({});
    setShowProductModal(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({ name: product.name || '', description: product.description || '', category: product.category || 'Cement', retailPrice: product.retailPrice || '', wholesalePrice: product.wholesalePrice || '', stock: product.stock || '', unit: product.unit || 'bag', brand: product.brand || '' });
    setFormErrors({});
    setShowProductModal(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Required';
    if (!form.retailPrice || isNaN(form.retailPrice) || +form.retailPrice <= 0) errs.retailPrice = 'Required';
    if (!form.stock || isNaN(form.stock) || +form.stock < 0) errs.stock = 'Required';
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    try {
      const payload = { ...form, retailPrice: +form.retailPrice, wholesalePrice: form.wholesalePrice ? +form.wholesalePrice : undefined, stock: +form.stock };
      if (editingProduct) {
        await api.put(`/supplier/products/${editingProduct._id}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/supplier/products', payload);
        toast.success('Product added!');
      }
      setShowProductModal(false);
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    setDeleting(id);
    try {
      await api.delete(`/supplier/products/${id}`);
      toast.success('Product deleted.');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch {
      toast.error('Failed to delete product.');
    } finally {
      setDeleting(null);
    }
  };

  const lowStockProducts = products.filter((p) => p.stock <= 10);

  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' };

  return (
    <div className="dashboard-layout" style={{ paddingTop: 'var(--navbar-height)' }}>
      <Sidebar />
      <main className="dashboard-content">
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800 }}>Supplier Dashboard</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Welcome back, {user?.companyName || user?.name}
          </p>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading dashboard..." />
        ) : (
          <>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
              <StatCard icon={<FaBox size={22} />} label="My Products" value={products.length} color="#1a5276" bgColor="rgba(26,82,118,0.1)" />
              <StatCard icon={<FaShoppingBag size={22} />} label="Active Orders" value={orders.filter((o) => ['pending', 'confirmed', 'processing'].includes(o.status)).length} color="#e67e22" bgColor="rgba(230,126,34,0.1)" />
              <StatCard icon={<FaGavel size={22} />} label="Active Bids" value={bids.filter((b) => b.status === 'pending').length} color="#27ae60" bgColor="rgba(39,174,96,0.1)" />
              <StatCard icon={<FaExclamationTriangle size={22} />} label="Low Stock" value={lowStockProducts.length} color={lowStockProducts.length > 0 ? '#e74c3c' : '#27ae60'} bgColor={lowStockProducts.length > 0 ? 'rgba(231,76,60,0.1)' : 'rgba(39,174,96,0.1)'} />
            </div>

            {/* Products */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '24px' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, fontSize: '15px' }}>My Products</h3>
                <button className="btn btn-primary btn-sm" onClick={openAdd}>
                  <FaPlus size={11} /> Add Product
                </button>
              </div>
              {products.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  <p>No products yet.</p>
                  <button className="btn btn-primary btn-sm" onClick={openAdd} style={{ marginTop: '10px' }}><FaPlus size={11} /> Add Your First Product</button>
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="table" style={{ fontSize: '13px' }}>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Category</th>
                        <th>Retail ₹</th>
                        <th>Wholesale ₹</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((p) => (
                        <tr key={p._id}>
                          <td><div style={{ fontWeight: 600 }}>{p.name}</div>{p.brand && <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.brand}</div>}</td>
                          <td><span className="badge badge-secondary" style={{ textTransform: 'capitalize', fontSize: '11px' }}>{p.category}</span></td>
                          <td style={{ fontWeight: 600 }}>₹{p.retailPrice?.toLocaleString('en-IN')}</td>
                          <td style={{ color: 'var(--accent)' }}>{p.wholesalePrice ? `₹${p.wholesalePrice?.toLocaleString('en-IN')}` : '—'}</td>
                          <td><span style={{ fontWeight: 700, color: p.stock <= 0 ? 'var(--danger)' : p.stock <= 10 ? 'var(--warning)' : 'var(--accent)' }}>{p.stock} {p.unit}s</span></td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)} style={{ padding: '4px 8px' }}><FaEdit size={11} /></button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDeleteProduct(p._id)} disabled={deleting === p._id} style={{ padding: '4px 8px' }}>
                                {deleting === p._id ? <span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : <FaTrash size={11} />}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Recent Orders */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden', marginBottom: '24px' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, fontSize: '15px' }}>Incoming Orders</h3>
                <Link to="/supplier/bids" style={{ fontSize: '13px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>View Bids <FaArrowRight size={11} /></Link>
              </div>
              {orders.length === 0 ? (
                <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>No orders yet.</div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table className="table" style={{ fontSize: '13px' }}>
                    <thead><tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th></tr></thead>
                    <tbody>
                      {orders.slice(0, 6).map((order) => (
                        <tr key={order._id}>
                          <td style={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '12px', color: 'var(--primary)' }}>#{order.orderNumber || order._id.slice(-6).toUpperCase()}</td>
                          <td>{order.user?.name || 'N/A'}</td>
                          <td style={{ fontWeight: 700 }}>₹{order.total?.toLocaleString('en-IN')}</td>
                          <td><OrderStatusBadge status={order.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}

        {/* Product Modal */}
        {showProductModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '520px', boxShadow: 'var(--shadow-lg)', maxHeight: '85vh', overflowY: 'auto' }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px' }}>{editingProduct ? 'Edit Product' : 'Add Product'}</h3>
                <button onClick={() => setShowProductModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}><FaTimes size={16} /></button>
              </div>
              <form onSubmit={handleSave} style={{ padding: '22px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  {[
                    { name: 'name', label: 'Product Name', col: '1 / -1', placeholder: 'e.g., OPC Cement 50kg', required: true },
                    { name: 'brand', label: 'Brand', col: '1 / -1', placeholder: 'Brand name' },
                    { name: 'retailPrice', label: 'Retail Price (₹)', type: 'number', placeholder: 'Per unit', required: true },
                    { name: 'wholesalePrice', label: 'Wholesale Price (₹)', type: 'number', placeholder: 'Bulk price' },
                    { name: 'stock', label: 'Stock Qty', type: 'number', placeholder: 'Available', required: true },
                  ].map(({ name, label, col, placeholder, type = 'text', required }) => (
                    <div key={name} style={{ gridColumn: col }}>
                      <label style={labelStyle}>{label}{required && <span style={{ color: 'var(--danger)' }}>*</span>}</label>
                      <input type={type} className={`form-control ${formErrors[name] ? 'error' : ''}`} placeholder={placeholder} value={form[name]} onChange={(e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setFormErrors((er) => ({ ...er, [name]: '' })); }} />
                      {formErrors[name] && <div className="form-error">{formErrors[name]}</div>}
                    </div>
                  ))}

                  <div>
                    <label style={labelStyle}>Category</label>
                    <select className="form-control form-select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                      {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label style={labelStyle}>Unit</label>
                    <select className="form-control form-select" value={form.unit} onChange={(e) => setForm((f) => ({ ...f, unit: e.target.value }))}>
                      {units.map((u) => <option key={u} value={u}>{u}</option>)}
                    </select>
                  </div>

                  <div style={{ gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Description</label>
                    <textarea className="form-control" rows={2} placeholder="Product description..." value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', marginTop: '14px' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowProductModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                    {saving ? <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Saving...</> : <><FaSave size={13} /> Save</>}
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

export default SupplierDashboard;
