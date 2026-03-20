import React, { useState, useRef, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  FaHardHat,
  FaShoppingCart,
  FaUser,
  FaChevronDown,
  FaClipboardList,
  FaBell,
  FaSignOutAlt,
  FaTachometerAlt,
  FaWarehouse,
  FaBars,
  FaTimes,
  FaStore,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { getCartCount } = useCart();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef(null);

  const cartCount = getCartCount();

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate('/');
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin/dashboard';
    if (user?.role === 'wholesaler' || user?.role === 'supplier') return '/supplier/dashboard';
    return '/orders';
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/suppliers', label: 'Suppliers' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        {/* Logo */}
        <Link to="/" className="navbar-logo">
          <div className="navbar-logo-icon">
            <FaHardHat />
          </div>
          <span className="navbar-logo-text">
            Build<span>Mart</span>
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <div className={`navbar-nav ${mobileOpen ? 'open' : ''}`}>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                `navbar-link ${isActive ? 'active' : ''}`
              }
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          {user?.role === 'admin' && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              Admin Panel
            </NavLink>
          )}
          {(user?.role === 'wholesaler' || user?.role === 'supplier') && (
            <NavLink
              to="/supplier/dashboard"
              className={({ isActive }) => `navbar-link ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              Supplier Hub
            </NavLink>
          )}
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          {/* Cart */}
          <Link to="/cart" className="cart-btn" style={{ position: 'relative' }}>
            <FaShoppingCart size={16} />
            <span style={{ display: cartCount === 0 ? 'none' : 'block' }}>Cart</span>
            {cartCount > 0 && (
              <span className="cart-badge">{cartCount > 99 ? '99+' : cartCount}</span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="user-dropdown" ref={dropdownRef}>
              <button
                className="user-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className="user-avatar">
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </div>
                <span
                  style={{
                    maxWidth: '100px',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {user?.name?.split(' ')[0]}
                </span>
                <FaChevronDown
                  size={12}
                  style={{
                    transition: 'transform 0.2s',
                    transform: dropdownOpen ? 'rotate(180deg)' : 'none',
                  }}
                />
              </button>

              {dropdownOpen && (
                <div className="dropdown-menu">
                  <div
                    style={{
                      padding: '10px 12px 8px',
                      borderBottom: '1px solid #dde2e8',
                      marginBottom: '4px',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: '14px', color: '#2c3e50' }}>
                      {user?.name}
                    </div>
                    <div style={{ fontSize: '12px', color: '#95a5a6' }}>{user?.email}</div>
                    <span
                      className="badge badge-primary"
                      style={{ marginTop: '4px', textTransform: 'capitalize', fontSize: '10px' }}
                    >
                      {user?.role}
                    </span>
                  </div>

                  <Link
                    to="/profile"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FaUser size={14} /> My Profile
                  </Link>
                  <Link
                    to="/orders"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FaClipboardList size={14} /> My Orders
                  </Link>
                  <Link
                    to="/notifications"
                    className="dropdown-item"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <FaBell size={14} /> Notifications
                  </Link>

                  {(user?.role === 'admin' ||
                    user?.role === 'wholesaler' ||
                    user?.role === 'supplier') && (
                    <>
                      <div className="dropdown-divider" />
                      <Link
                        to={getDashboardLink()}
                        className="dropdown-item"
                        onClick={() => setDropdownOpen(false)}
                      >
                        {user?.role === 'admin' ? (
                          <><FaTachometerAlt size={14} /> Admin Dashboard</>
                        ) : (
                          <><FaWarehouse size={14} /> Supplier Hub</>
                        )}
                      </Link>
                    </>
                  )}

                  <div className="dropdown-divider" />
                  <button className="dropdown-item danger" onClick={handleLogout}>
                    <FaSignOutAlt size={14} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <Link to="/login" className="btn btn-outline" style={{ borderColor: 'rgba(255,255,255,0.4)', color: 'white', padding: '8px 16px', fontSize: '13px' }}>
                Login
              </Link>
              <Link to="/register" className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>
                Register
              </Link>
            </div>
          )}

          {/* Hamburger */}
          <button
            className="hamburger"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <FaTimes size={20} color="white" />
            ) : (
              <>
                <span className="hamburger-line" />
                <span className="hamburger-line" />
                <span className="hamburger-line" />
              </>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
