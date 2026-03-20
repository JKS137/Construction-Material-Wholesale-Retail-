import React, { useState, useEffect, useCallback } from 'react';
import {
  FaPlus, FaEdit, FaTrash, FaSearch, FaTimes, FaSave, FaBox,
} from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const categories = ['Cement', 'Bricks', 'Steel', 'Wood', 'Tiles', 'Sand', 'Paint', 'Roofing', 'Pipes', 'Electrical', 'Plumbing', 'Other'];
const units = ['bag', 'kg', 'ton', 'piece', 'sqft', 'sqm', 'liter', 'meter', 'unit', 'bundle'];

const defaultForm = {
  name: '', description: '', category: 'Cement', retailPrice: '', wholesalePrice: '',
  stock: '', unit: 'bag', minOrderQty: '1', images: '', brand: '',
  specifications: '{}', tags: '',
};

const ManageProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (categoryFilter) params.category = categoryFilter;
      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {
      toast.error('Failed to load products.');
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, page]);

  useEffect(() => { fetchProducts(); }, [fetchProducts]);

  const openAdd = () => {
    setEditingProduct(null);
    setForm(defaultForm);
    setFormErrors({});
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    setForm({
      name: product.name || '',
      description: product.description || '',
      category: product.category || 'Cement',
      retailPrice: product.retailPrice || '',
      wholesalePrice: product.wholesalePrice || '',
      stock: product.stock || '',
      unit: product.unit || 'bag',
      minOrderQty: product.minOrderQty || '1',
      images: product.images?.join(', ') || '',
      brand: product.brand || '',
      specifications: JSON.stringify(product.specifications || {}),
      tags: product.tags?.join(', ') || '',
    });
    setFormErrors({});
    setShowModal(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Product name is required';
    if (!form.retailPrice || isNaN(form.retailPrice) || +form.retailPrice <= 0) errs.retailPrice = 'Valid retail price required';
    if (!form.stock || isNaN(form.stock) || +form.stock < 0) errs.stock = 'Valid stock quantity required';
    if (form.specifications) {
      try { JSON.parse(form.specifications); } catch { errs.specifications = 'Invalid JSON format'; }
    }
    return errs;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const errs = validateForm();
    if (Object.keys(errs).length) { setFormErrors(errs); return; }
    setSaving(true);
    try {
      let specs = {};
      try { specs = JSON.parse(form.specifications); } catch {}

      const payload = {
        ...form,
        retailPrice: +form.retailPrice,
        wholesalePrice: form.wholesalePrice ? +form.wholesalePrice : undefined,
        stock: +form.stock,
        minOrderQty: +form.minOrderQty || 1,
        images: form.images ? form.images.split(',').map((s) => s.trim()).filter(Boolean) : [],
        specifications: specs,
        tags: form.tags ? form.tags.split(',').map((s) => s.trim()).filter(Boolean) : [],
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, payload);
        toast.success('Product updated!');
      } else {
        await api.post('/products', payload);
        toast.success('Product added!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save product.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setDeleting(id);
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted.');
      fetchProducts();
    } catch {
      toast.error('Failed to delete product.');
    } finally {
      setDeleting(null);
    }
  };

  const F = ({ label, name, type = 'text', required, options, placeholder, rows }) => (
    <div className="form-group">
      <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label} {required && <span style={{ color: 'var(--danger)' }}>*</span>}
      </label>
      {options ? (
        <select className={`form-control form-select ${formErrors[name] ? 'error' : ''}`} value={form[name]} onChange={(e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setFormErrors((er) => ({ ...er, [name]: '' })); }}>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : rows ? (
        <textarea className={`form-control ${formErrors[name] ? 'error' : ''}`} rows={rows} placeholder={placeholder} value={form[name]} onChange={(e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setFormErrors((er) => ({ ...er, [name]: '' })); }} />
      ) : (
        <input type={type} className={`form-control ${formErrors[name] ? 'error' : ''}`} placeholder={placeholder} value={form[name]} onChange={(e) => { setForm((f) => ({ ...f, [name]: e.target.value })); setFormErrors((er) => ({ ...er, [name]: '' })); }} />
      )}
      {formErrors[name] && <div className="form-error">{formErrors[name]}</div>}
    </div>
  );

  return (
    <div className="dashboard-layout" style={{ paddingTop: 'var(--navbar-height)' }}>
      <Sidebar />
      <main className="dashboard-content">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '22px', fontWeight: 800 }}>Manage Products</h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{total} products total</p>
          </div>
          <button className="btn btn-primary" onClick={openAdd}>
            <FaPlus size={13} /> Add Product
          </button>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <FaSearch size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-gray)' }} />
            <input type="text" className="form-control" style={{ paddingLeft: '36px' }} placeholder="Search products..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="form-control form-select" style={{ width: 'auto' }} value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading products..." />
        ) : products.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaBox /></div>
            <h3>No products found</h3>
            <p>Add your first product or try different filters.</p>
            <button className="btn btn-primary" onClick={openAdd}><FaPlus size={13} /> Add Product</button>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Retail Price</th>
                    <th>Wholesale</th>
                    <th>Stock</th>
                    <th>Unit</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: 40, height: 40, borderRadius: 'var(--radius)', background: 'var(--light)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '20px', flexShrink: 0 }}>
                            {p.images?.[0] ? <img src={p.images[0]} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius)' }} /> : '📦'}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '13px' }}>{p.name}</div>
                            {p.brand && <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{p.brand}</div>}
                          </div>
                        </div>
                      </td>
                      <td><span className="badge badge-secondary" style={{ textTransform: 'capitalize' }}>{p.category}</span></td>
                      <td style={{ fontWeight: 600 }}>₹{p.retailPrice?.toLocaleString('en-IN')}</td>
                      <td style={{ color: 'var(--accent)', fontWeight: 500 }}>
                        {p.wholesalePrice ? `₹${p.wholesalePrice?.toLocaleString('en-IN')}` : '—'}
                      </td>
                      <td>
                        <span style={{ fontWeight: 700, color: p.stock <= 0 ? 'var(--danger)' : p.stock <= 10 ? 'var(--warning)' : 'var(--accent)' }}>
                          {p.stock}
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>{p.unit}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-outline btn-sm" onClick={() => openEdit(p)} style={{ padding: '5px 10px' }}>
                            <FaEdit size={12} />
                          </button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(p._id)} disabled={deleting === p._id} style={{ padding: '5px 10px' }}>
                            {deleting === p._id ? <span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> : <FaTrash size={12} />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}

        {/* Modal */}
        {showModal && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1100, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px', overflowY: 'auto' }}>
            <div style={{ background: 'white', borderRadius: 'var(--radius-lg)', width: '100%', maxWidth: '640px', boxShadow: 'var(--shadow-lg)' }}>
              <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontWeight: 700, fontSize: '16px' }}>{editingProduct ? 'Edit Product' : 'Add New Product'}</h3>
                <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: '4px' }}>
                  <FaTimes size={16} />
                </button>
              </div>
              <form onSubmit={handleSave} style={{ padding: '22px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div style={{ gridColumn: '1 / -1' }}><F label="Product Name" name="name" required placeholder="e.g., OPC Cement 50kg" /></div>
                  <F label="Category" name="category" options={categories} required />
                  <F label="Unit" name="unit" options={units} required />
                  <F label="Retail Price (₹)" name="retailPrice" type="number" required placeholder="Per unit price" />
                  <F label="Wholesale Price (₹)" name="wholesalePrice" type="number" placeholder="Bulk price (optional)" />
                  <F label="Stock Quantity" name="stock" type="number" required placeholder="Available qty" />
                  <F label="Min Order Qty" name="minOrderQty" type="number" placeholder="1" />
                  <div style={{ gridColumn: '1 / -1' }}><F label="Brand / Manufacturer" name="brand" placeholder="Brand name" /></div>
                  <div style={{ gridColumn: '1 / -1' }}><F label="Description" name="description" rows={3} placeholder="Detailed product description..." /></div>
                  <div style={{ gridColumn: '1 / -1' }}><F label="Image URLs (comma separated)" name="images" placeholder="https://..., https://..." /></div>
                  <div style={{ gridColumn: '1 / -1' }}><F label="Tags (comma separated)" name="tags" placeholder="cement, building, OPC" /></div>
                  <div style={{ gridColumn: '1 / -1' }}><F label='Specifications (JSON)' name="specifications" rows={3} placeholder='{"Grade": "OPC 53", "Weight": "50 kg"}' /></div>
                </div>
                <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                  <button type="button" className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                  <button type="submit" className="btn btn-primary" disabled={saving} style={{ flex: 1, justifyContent: 'center' }}>
                    {saving ? <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Saving...</> : <><FaSave size={13} /> {editingProduct ? 'Update Product' : 'Add Product'}</>}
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

export default ManageProducts;
