import React from 'react';
import {
  FaClock,
  FaCheckCircle,
  FaTruck,
  FaTimesCircle,
  FaBoxOpen,
  FaSpinner,
  FaUndo,
  FaMoneyBillWave,
} from 'react-icons/fa';

const statusConfig = {
  pending: {
    label: 'Pending',
    bg: '#fff3cd',
    color: '#856404',
    icon: <FaClock size={11} />,
  },
  confirmed: {
    label: 'Confirmed',
    bg: '#cce5ff',
    color: '#004085',
    icon: <FaCheckCircle size={11} />,
  },
  processing: {
    label: 'Processing',
    bg: '#e2d9f3',
    color: '#6f42c1',
    icon: <FaSpinner size={11} />,
  },
  shipped: {
    label: 'Shipped',
    bg: '#d1ecf1',
    color: '#0c5460',
    icon: <FaTruck size={11} />,
  },
  delivered: {
    label: 'Delivered',
    bg: '#d4edda',
    color: '#155724',
    icon: <FaBoxOpen size={11} />,
  },
  cancelled: {
    label: 'Cancelled',
    bg: '#f8d7da',
    color: '#721c24',
    icon: <FaTimesCircle size={11} />,
  },
  returned: {
    label: 'Returned',
    bg: '#fff3cd',
    color: '#856404',
    icon: <FaUndo size={11} />,
  },
  refunded: {
    label: 'Refunded',
    bg: '#d1ecf1',
    color: '#0c5460',
    icon: <FaMoneyBillWave size={11} />,
  },
};

const OrderStatusBadge = ({ status }) => {
  const config = statusConfig[status?.toLowerCase()] || {
    label: status || 'Unknown',
    bg: '#e9ecef',
    color: '#495057',
    icon: null,
  };

  return (
    <span
      className="status-badge"
      style={{
        background: config.bg,
        color: config.color,
      }}
    >
      {config.icon}
      {config.label}
    </span>
  );
};

export default OrderStatusBadge;
