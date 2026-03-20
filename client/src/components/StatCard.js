import React from 'react';
import { FaArrowUp, FaArrowDown } from 'react-icons/fa';

const StatCard = ({ icon, label, value, trend, trendValue, color = '#1a5276', bgColor }) => {
  const bg = bgColor || `${color}18`;

  return (
    <div className="stat-card">
      <div>
        <div className="stat-card-label">{label}</div>
        <div className="stat-card-value">{value}</div>
        {trend !== undefined && (
          <div className={`stat-card-trend ${trend >= 0 ? 'trend-up' : 'trend-down'}`}>
            {trend >= 0 ? <FaArrowUp size={10} /> : <FaArrowDown size={10} />}
            {Math.abs(trendValue || trend)}% vs last month
          </div>
        )}
      </div>
      <div
        className="stat-card-icon"
        style={{ background: bg, color: color }}
      >
        {icon}
      </div>
    </div>
  );
};

export default StatCard;
