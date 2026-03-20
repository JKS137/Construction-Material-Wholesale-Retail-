import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  FaStar, FaStarHalfAlt, FaRegStar, FaShoppingCart,
  FaTruck, FaShieldAlt, FaUndo, FaMinus, FaPlus,
  FaChevronRight, FaBox, FaBuilding, FaPhone,
} from 'react-icons/fa';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import { toast } from 'react-toastify';

const StarRow = ({ rating, count }) => {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      <div className="stars">
        {Array.from({ length: full }).map((_, i) => <FaStar key={i} />)}
        {half && <FaStarHalfAlt />}
        {Array.from({ length: 5 - full - (half ? 1 : 0) }).map((_, i) => <FaRegStar key={i} />)}
      </div>
      <span style={{ fontSize: '14px', color: 'var(--text-secondary)', fontWeight: 600 }}>{rating?.toFixed(1)}</span>
      {count !== undefined && <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>({count} reviews)</span>}
    </div>
  );
};

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isWholesaleEligible } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [priceType, setPriceType] = useState('retail');
  const [activeImage, setActiveImage] = useState(0);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    fetchProduct();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (isAuthenticated && isWholesaleEligible()) {
      setPriceType('wholesale');
    }
  }, [isAuthenticated, isWholesaleEligible]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct(data.product || data);
    } catch {
      toast.error('Product not found.');
      navigate('/products');
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async () => {
    if (!product || product.stock <= 0) return;
    setAddingToCart(true);
    await addToCart(product, quantity, priceType);
    setAddingToCart(false);
  };

  if (loading) return <div className="page-wrapper"><LoadingSpinner text="Loading product details..." /></div>;
  if (!product) return null;

  const selectedPrice = priceType === 'wholesale' ? product.wholesalePrice : product.retailPrice;
  const stockStatus = product.stock <= 0 ? 'out-of-stock' : product.stock <= 10 ? 'low-stock' : 'in-stock';
  const stockLabel = product.stock <= 0 ? 'Out of Stock' : product.stock <= 10 ? `Only ${product.stock} left` : 'In Stock';

  const images = product.images?.length ? product.images : [`https://via.placeholder.com/500x400?text=${encodeURIComponent(product.name)}`];

  return (
    <div className="page-wrapper">
      <div className="container" style={{ paddingTop: '20px', paddingBottom: '40px' }}>
        {/* Breadcrumb */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '20px', fontSize: '13px', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
          <Link to="/" style={{ color: 'var(--text-muted)' }}>Home</Link>
          <FaChevronRight size={10} />
          <Link to="/products" style={{ color: 'var(--text-muted)' }}>Products</Link>
          <FaChevronRight size={10} />
          <Link to={`/products?category=${product.category}`} style={{ color: 'var(--text-muted)', textTransform: 'capitalize' }}>{product.category}</Link>
          <FaChevronRight size={10} />
          <span style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{product.name}</span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '36px', alignItems: 'start' }}>
          {/* Images */}
          <div>
            <div style={{ borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border)', marginBottom: '12px', background: 'var(--light)', height: '380px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <img
                src={images[activeImage]}
                alt={product.name}
                style={{ maxWidth: '100%', maxHeight: '380px', objectFit: 'contain' }}
                onError={(e) => { e.target.src = `https://via.placeholder.com/500x400?text=${encodeURIComponent(product.name)}`; }}
              />
            </div>
            {images.length > 1 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveImage(i)}
                    style={{
                      width: 72,
                      height: 72,
                      border: `2px solid ${i === activeImage ? 'var(--primary)' : 'var(--border)'}`,
                      borderRadius: 'var(--radius)',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      background: 'var(--light)',
                    }}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div>
            <span className="badge badge-secondary" style={{ textTransform: 'capitalize', marginBottom: '10px' }}>{product.category}</span>
            <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '10px', lineHeight: 1.3 }}>{product.name}</h1>

            <StarRow rating={product.rating || 0} count={product.numReviews} />

            {/* Pricing */}
            <div style={{ background: 'var(--light)', borderRadius: 'var(--radius-md)', padding: '16px', margin: '18px 0', border: '1px solid var(--border)' }}>
              {isAuthenticated && isWholesaleEligible() && (
                <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
                  {['retail', 'wholesale'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setPriceType(type)}
                      style={{
                        flex: 1,
                        padding: '7px',
                        borderRadius: 'var(--radius)',
                        border: `2px solid ${priceType === type ? 'var(--primary)' : 'var(--border)'}`,
                        background: priceType === type ? 'var(--primary)' : 'white',
                        color: priceType === type ? 'white' : 'var(--text-secondary)',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        textTransform: 'capitalize',
                      }}
                    >
                      {type} Price
                    </button>
                  ))}
                </div>
              )}
              <div style={{ fontSize: '32px', fontWeight: 800, color: 'var(--primary)' }}>
                ₹{selectedPrice?.toLocaleString('en-IN')}
                <span style={{ fontSize: '14px', color: 'var(--text-muted)', fontWeight: 400 }}> /{product.unit || 'unit'}</span>
              </div>
              {priceType === 'retail' && product.wholesalePrice && (
                <div style={{ fontSize: '13px', color: 'var(--accent)', marginTop: '4px', fontWeight: 600 }}>
                  Wholesale: ₹{product.wholesalePrice?.toLocaleString('en-IN')} /{product.unit}
                  {isAuthenticated && isWholesaleEligible() ? '' : ' — Login as wholesaler to unlock'}
                </div>
              )}
              {product.minOrderQty > 1 && (
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  Minimum order: {product.minOrderQty} {product.unit}s
                </div>
              )}
            </div>

            {/* Stock */}
            <div className={`product-card-stock ${stockStatus}`} style={{ marginBottom: '16px', fontSize: '14px' }}>
              <FaBox size={12} style={{ marginRight: 6 }} />
              {stockLabel}
              {product.stock > 0 && <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}> ({product.stock} {product.unit}s available)</span>}
            </div>

            {/* Quantity */}
            {product.stock > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)' }}>Qty:</span>
                <div style={{ display: 'flex', alignItems: 'center', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
                  <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} style={{ width: 36, height: 36, border: 'none', background: 'var(--light)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    <FaMinus />
                  </button>
                  <span style={{ width: 44, textAlign: 'center', fontWeight: 700, fontSize: '15px' }}>{quantity}</span>
                  <button onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))} style={{ width: 36, height: 36, border: 'none', background: 'var(--light)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
                    <FaPlus />
                  </button>
                </div>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>
                  Total: ₹{(selectedPrice * quantity).toLocaleString('en-IN')}
                </span>
              </div>
            )}

            <div style={{ display: 'flex', gap: '10px', marginBottom: '24px' }}>
              <button
                className="btn btn-primary btn-lg"
                style={{ flex: 1, justifyContent: 'center' }}
                onClick={handleAddToCart}
                disabled={product.stock <= 0 || addingToCart}
              >
                {addingToCart ? (
                  <span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} />
                ) : (
                  <FaShoppingCart size={16} />
                )}
                {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>

            {/* Badges */}
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
              {[
                { icon: <FaTruck size={14} />, text: 'Free Delivery on ₹5000+' },
                { icon: <FaShieldAlt size={14} />, text: 'Quality Guaranteed' },
                { icon: <FaUndo size={14} />, text: '7-Day Easy Returns' },
              ].map((b, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  <span style={{ color: 'var(--accent)' }}>{b.icon}</span>
                  {b.text}
                </div>
              ))}
            </div>

            {/* Supplier */}
            {product.supplier && (
              <div style={{ background: 'var(--light)', borderRadius: 'var(--radius)', padding: '14px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', color: 'var(--text-secondary)', marginBottom: '8px' }}>Supplier</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: 38, height: 38, background: 'var(--primary)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700 }}>
                    <FaBuilding size={15} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '14px' }}>{product.supplier.companyName || product.supplier.name}</div>
                    {product.supplier.phone && (
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                        <FaPhone size={10} /> {product.supplier.phone}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Description & Specs */}
        <div style={{ marginTop: '40px', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
          <div>
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '16px' }}>Product Description</div>
              <div style={{ padding: '20px', fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.8 }}>
                {product.description || 'No description available for this product.'}
              </div>
            </div>
          </div>

          <div>
            {product.specifications && Object.keys(product.specifications).length > 0 && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '16px' }}>Specifications</div>
                <div style={{ padding: '12px 20px' }}>
                  {Object.entries(product.specifications).map(([key, value]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--light-gray)', fontSize: '13px' }}>
                      <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>{key}</span>
                      <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
