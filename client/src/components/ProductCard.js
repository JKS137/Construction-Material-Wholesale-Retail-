import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaStar,
  FaStarHalfAlt,
  FaRegStar,
  FaShoppingCart,
  FaBox,
} from 'react-icons/fa';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const StarRating = ({ rating }) => {
  const stars = [];
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);

  for (let i = 0; i < full; i++) stars.push(<FaStar key={`f${i}`} />);
  if (half) stars.push(<FaStarHalfAlt key="h" />);
  for (let i = 0; i < empty; i++) stars.push(<FaRegStar key={`e${i}`} />);
  return <div className="stars">{stars}</div>;
};

const categoryIconMap = {
  cement: '🏗️',
  bricks: '🧱',
  steel: '⚙️',
  wood: '🪵',
  tiles: '⬜',
  sand: '🏖️',
  paint: '🎨',
  pipes: '🔧',
  roofing: '🏠',
  electrical: '⚡',
  plumbing: '💧',
  default: '📦',
};

const ProductCard = ({ product }) => {
  const { addToCart, isWholesaleEligible } = useCart();
  const { isAuthenticated } = useAuth();

  const categoryKey = product.category?.toLowerCase() || 'default';
  const categoryEmoji = categoryIconMap[categoryKey] || categoryIconMap.default;

  const stockStatus =
    product.stock <= 0
      ? { label: 'Out of Stock', cls: 'out-of-stock' }
      : product.stock <= 10
      ? { label: `Low Stock (${product.stock} left)`, cls: 'low-stock' }
      : { label: 'In Stock', cls: 'in-stock' };

  const priceType =
    isAuthenticated && isWholesaleEligible() ? 'wholesale' : 'retail';

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (product.stock <= 0) return;
    addToCart(product, 1, priceType);
  };

  return (
    <div className="product-card">
      <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
        {product.images && product.images[0] ? (
          <img
            src={product.images[0]}
            alt={product.name}
            className="product-card-image"
            onError={(e) => {
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div
          className="product-card-image-placeholder"
          style={{ display: product.images && product.images[0] ? 'none' : 'flex' }}
        >
          <span style={{ fontSize: '52px' }}>{categoryEmoji}</span>
        </div>
      </Link>

      <div className="product-card-body">
        <div className="product-card-category">{product.category}</div>
        <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
          <div className="product-card-name">{product.name}</div>
        </Link>

        <div className="product-card-rating">
          <StarRating rating={product.rating || 0} />
          <span className="rating-count">({product.numReviews || 0})</span>
        </div>

        <div className="product-card-prices">
          <div className="price-retail">
            ₹{product.retailPrice?.toLocaleString('en-IN')}
            <span className="price-label"> /{product.unit || 'unit'}</span>
          </div>
          {product.wholesalePrice && (
            <div className="price-wholesale">
              Wholesale: ₹{product.wholesalePrice?.toLocaleString('en-IN')}
              <span className="price-label"> /{product.unit || 'unit'}</span>
            </div>
          )}
        </div>

        <div className={`product-card-stock ${stockStatus.cls}`}>
          <FaBox size={11} style={{ marginRight: 5 }} />
          {stockStatus.label}
        </div>
      </div>

      <div className="product-card-footer">
        <button
          className={`btn w-full ${product.stock <= 0 ? 'btn-ghost' : 'btn-primary'}`}
          style={{ fontSize: '13px', padding: '9px' }}
          onClick={handleAddToCart}
          disabled={product.stock <= 0}
        >
          <FaShoppingCart size={14} />
          {product.stock <= 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
