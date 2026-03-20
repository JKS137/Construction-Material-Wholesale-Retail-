import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FaSearch, FaFilter, FaSortAmountDown, FaTimes, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import api from '../utils/api';
import ProductCard from '../components/ProductCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const categories = ['All', 'Cement', 'Bricks', 'Steel', 'Wood', 'Tiles', 'Sand', 'Paint', 'Roofing', 'Pipes', 'Electrical', 'Plumbing'];
const sortOptions = [
  { value: 'newest', label: 'Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'name_asc', label: 'Name: A-Z' },
];

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || 'All';
  const sort = searchParams.get('sort') || 'newest';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  const [searchInput, setSearchInput] = useState(search);
  const [priceRange, setPriceRange] = useState({ min: minPrice, max: maxPrice });

  const updateParam = (updates) => {
    const newParams = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([k, v]) => {
      if (v) newParams.set(k, v);
      else newParams.delete(k);
    });
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, sort };
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
      setTotalPages(data.totalPages || 1);
      setTotalProducts(data.total || 0);
    } catch {
      toast.error('Failed to load products. Please try again.');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort, page, minPrice, maxPrice]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam({ search: searchInput });
  };

  const handlePriceFilter = () => {
    updateParam({ minPrice: priceRange.min, maxPrice: priceRange.max });
  };

  const clearFilters = () => {
    setSearchInput('');
    setPriceRange({ min: '', max: '' });
    setSearchParams({ page: '1', sort: 'newest' });
  };

  const hasActiveFilters = search || (category && category !== 'All') || minPrice || maxPrice;

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="container">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h1 className="page-title">Construction Materials</h1>
              <p className="page-subtitle">
                {totalProducts > 0 ? `${totalProducts} products found` : 'Browse our complete catalog'}
              </p>
            </div>
            <button
              className="btn btn-outline"
              onClick={() => setShowFilters(!showFilters)}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <FaFilter size={13} />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        {/* Search bar */}
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <FaSearch size={14} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-gray)' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '36px' }}
              placeholder="Search products by name, category, brand..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            <FaSearch size={13} /> Search
          </button>
          {hasActiveFilters && (
            <button type="button" className="btn btn-outline" onClick={clearFilters}>
              <FaTimes size={13} /> Clear
            </button>
          )}
        </form>

        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start' }}>
          {/* Filter Sidebar */}
          {showFilters && (
            <div
              style={{
                width: '240px',
                flexShrink: 0,
                background: 'white',
                borderRadius: 'var(--radius-md)',
                border: '1px solid var(--border)',
                padding: '20px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <h3 style={{ fontSize: '14px', fontWeight: 700, marginBottom: '16px', color: 'var(--text-primary)' }}>
                Filters
              </h3>

              {/* Category */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                  Category
                </div>
                {categories.map((cat) => (
                  <label
                    key={cat}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '6px 8px',
                      borderRadius: 'var(--radius-sm)',
                      cursor: 'pointer',
                      background: category === cat || (cat === 'All' && !category) ? 'rgba(26,82,118,0.08)' : 'transparent',
                      color: category === cat ? 'var(--primary)' : 'var(--text-primary)',
                      fontSize: '13px',
                      fontWeight: category === cat ? 600 : 400,
                      marginBottom: '2px',
                      transition: 'background 0.15s',
                    }}
                    onClick={() => updateParam({ category: cat === 'All' ? '' : cat })}
                  >
                    {cat}
                  </label>
                ))}
              </div>

              {/* Price Range */}
              <div style={{ marginBottom: '20px' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                  Price Range (₹)
                </div>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input
                    type="number"
                    className="form-control"
                    style={{ fontSize: '13px', padding: '7px 10px' }}
                    placeholder="Min"
                    value={priceRange.min}
                    onChange={(e) => setPriceRange((p) => ({ ...p, min: e.target.value }))}
                    min="0"
                  />
                  <span style={{ color: 'var(--text-muted)', flexShrink: 0, fontSize: '12px' }}>to</span>
                  <input
                    type="number"
                    className="form-control"
                    style={{ fontSize: '13px', padding: '7px 10px' }}
                    placeholder="Max"
                    value={priceRange.max}
                    onChange={(e) => setPriceRange((p) => ({ ...p, max: e.target.value }))}
                    min="0"
                  />
                </div>
                <button className="btn btn-outline w-full btn-sm" style={{ marginTop: '10px' }} onClick={handlePriceFilter}>
                  Apply Price Filter
                </button>
              </div>
            </div>
          )}

          {/* Products Grid */}
          <div style={{ flex: 1 }}>
            {/* Sort & Count bar */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
                {loading ? 'Loading...' : `Showing ${products.length} of ${totalProducts} products`}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FaSortAmountDown size={13} style={{ color: 'var(--text-muted)' }} />
                <select
                  className="form-control form-select"
                  style={{ width: 'auto', padding: '7px 32px 7px 10px', fontSize: '13px' }}
                  value={sort}
                  onChange={(e) => updateParam({ sort: e.target.value })}
                >
                  {sortOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active filters display */}
            {hasActiveFilters && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
                {search && (
                  <span className="badge badge-primary" style={{ fontSize: '12px', padding: '4px 10px' }}>
                    Search: {search}
                    <FaTimes size={10} style={{ marginLeft: '5px', cursor: 'pointer' }} onClick={() => { setSearchInput(''); updateParam({ search: '' }); }} />
                  </span>
                )}
                {category && category !== 'All' && (
                  <span className="badge badge-secondary" style={{ fontSize: '12px', padding: '4px 10px' }}>
                    {category}
                    <FaTimes size={10} style={{ marginLeft: '5px', cursor: 'pointer' }} onClick={() => updateParam({ category: '' })} />
                  </span>
                )}
                {(minPrice || maxPrice) && (
                  <span className="badge badge-info" style={{ fontSize: '12px', padding: '4px 10px' }}>
                    ₹{minPrice || '0'} – ₹{maxPrice || '∞'}
                    <FaTimes size={10} style={{ marginLeft: '5px', cursor: 'pointer' }} onClick={() => { setPriceRange({ min: '', max: '' }); updateParam({ minPrice: '', maxPrice: '' }); }} />
                  </span>
                )}
              </div>
            )}

            {loading ? (
              <LoadingSpinner text="Loading products..." />
            ) : products.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📦</div>
                <h3>No products found</h3>
                <p>Try adjusting your search or filter criteria to find what you're looking for.</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear All Filters</button>
              </div>
            ) : (
              <>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
                    gap: '20px',
                  }}
                >
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      className="page-btn"
                      disabled={page <= 1}
                      onClick={() => updateParam({ page: String(page - 1) })}
                    >
                      <FaChevronLeft size={12} />
                    </button>

                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 7) pageNum = i + 1;
                      else if (page <= 4) pageNum = i + 1;
                      else if (page >= totalPages - 3) pageNum = totalPages - 6 + i;
                      else pageNum = page - 3 + i;
                      return pageNum;
                    }).map((p) => (
                      <button
                        key={p}
                        className={`page-btn ${p === page ? 'active' : ''}`}
                        onClick={() => updateParam({ page: String(p) })}
                      >
                        {p}
                      </button>
                    ))}

                    <button
                      className="page-btn"
                      disabled={page >= totalPages}
                      onClick={() => updateParam({ page: String(page + 1) })}
                    >
                      <FaChevronRight size={12} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Products;
