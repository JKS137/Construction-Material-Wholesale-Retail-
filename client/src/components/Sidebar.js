import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FaTachometerAlt,
  FaBox,
  FaUsers,
  FaShoppingBag,
  FaTag,
  FaBuilding,
  FaGavel,
  FaList,
  FaBell,
  FaSignOutAlt,
  FaChartLine,
  FaWarehouse,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const adminLinks = [
  { to: '/admin/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
  { to: '/admin/products', icon: <FaBox />, label: 'Products' },
  { to: '/admin/orders', icon: <FaShoppingBag />, label: 'Orders' },
  { to: '/admin/users', icon: <FaUsers />, label: 'Users' },
  { to: '/admin/coupons', icon: <FaTag />, label: 'Coupons' },
];

const supplierLinks = [
  { to: '/supplier/dashboard', icon: <FaTachometerAlt />, label: 'Dashboard' },
  { to: '/supplier/products', icon: <FaWarehouse />, label: 'My Products' },
  { to: '/supplier/bids', icon: <FaGavel />, label: 'Bids' },
  { to: '/suppliers', icon: <FaList />, label: 'Supplier Directory' },
];

const commonLinks = [
  { to: '/notifications', icon: <FaBell />, label: 'Notifications' },
];

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const links = user?.role === 'admin' ? adminLinks : supplierLinks;

  return (
    <aside className="sidebar">
      <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: '#e67e22',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 700,
              color: 'white',
              fontSize: '15px',
              flexShrink: 0,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <div style={{ color: 'white', fontWeight: 600, fontSize: '14px' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px', textTransform: 'capitalize' }}>
              {user?.role}
            </div>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, overflowY: 'auto', paddingTop: '8px' }}>
        <div className="sidebar-section-title">Main Menu</div>
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}

        <div className="sidebar-section-title" style={{ marginTop: '20px' }}>Other</div>
        {commonLinks.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? 'active' : ''}`
            }
          >
            {link.icon}
            {link.label}
          </NavLink>
        ))}
      </div>

      <div style={{ padding: '12px 0', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
        <button
          onClick={handleLogout}
          className="sidebar-link"
          style={{
            width: '100%',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: 'rgba(255,99,99,0.85)',
          }}
        >
          <FaSignOutAlt />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
