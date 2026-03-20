import React, { useState, useEffect } from 'react';
import {
  FaUsers, FaShoppingBag, FaRupeeSign, FaBox,
  FaExclamationTriangle, FaArrowRight,
} from 'react-icons/fa';
import {
  Chart as ChartJS,
  CategoryScale, LinearScale, PointElement, LineElement,
  Title, Tooltip, Legend, Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { Link } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import StatCard from '../../components/StatCard';
import OrderStatusBadge from '../../components/OrderStatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../utils/api';
import { toast } from 'react-toastify';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, lowStockRes, revenueRes] = await Promise.allSettled([
        api.get('/admin/stats'),
        api.get('/admin/recent-orders'),
        api.get('/admin/low-stock'),
        api.get('/admin/revenue-chart'),
      ]);

      if (statsRes.status === 'fulfilled') setStats(statsRes.value.data);
      else setStats({ totalUsers: 0, totalOrders: 0, totalRevenue: 0, totalProducts: 0 });

      if (ordersRes.status === 'fulfilled') setRecentOrders(ordersRes.value.data.orders || []);
      if (lowStockRes.status === 'fulfilled') setLowStockProducts(lowStockRes.value.data.products || []);

      if (revenueRes.status === 'fulfilled') {
        setRevenueData(revenueRes.value.data);
      } else {
        // Default chart data
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const now = new Date();
        const labels = Array.from({ length: 7 }, (_, i) => months[(now.getMonth() - 6 + i + 12) % 12]);
        setRevenueData({
          labels,
          revenue: [45000, 62000, 55000, 78000, 90000, 105000, 120000],
          orders: [24, 32, 28, 41, 48, 55, 62],
        });
      }
    } catch {
      toast.error('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  const chartData = {
    labels: revenueData?.labels || [],
    datasets: [
      {
        label: 'Revenue (₹)',
        data: revenueData?.revenue || [],
        borderColor: '#1a5276',
        backgroundColor: 'rgba(26, 82, 118, 0.08)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#1a5276',
        pointBorderColor: 'white',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx) => `₹${ctx.raw?.toLocaleString('en-IN')}`,
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: 'rgba(0,0,0,0.05)' },
        ticks: {
          callback: (v) => `₹${(v / 1000).toFixed(0)}K`,
          font: { size: 11 },
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 11 } },
      },
    },
  };

  return (
    <div className="dashboard-layout" style={{ paddingTop: 'var(--navbar-height)' }}>
      <Sidebar />
      <main className="dashboard-content">
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)' }}>Admin Dashboard</h1>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '2px' }}>
            Overview of your BuildMart platform
          </p>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading dashboard..." />
        ) : (
          <>
            {/* Stat Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '18px', marginBottom: '28px' }}>
              <StatCard
                icon={<FaUsers size={22} />}
                label="Total Users"
                value={stats?.totalUsers?.toLocaleString('en-IN') || '0'}
                trend={8}
                color="#1a5276"
                bgColor="rgba(26,82,118,0.1)"
              />
              <StatCard
                icon={<FaShoppingBag size={22} />}
                label="Total Orders"
                value={stats?.totalOrders?.toLocaleString('en-IN') || '0'}
                trend={12}
                color="#e67e22"
                bgColor="rgba(230,126,34,0.1)"
              />
              <StatCard
                icon={<FaRupeeSign size={22} />}
                label="Total Revenue"
                value={`₹${(stats?.totalRevenue / 100000)?.toFixed(1) || '0'}L`}
                trend={15}
                color="#27ae60"
                bgColor="rgba(39,174,96,0.1)"
              />
              <StatCard
                icon={<FaBox size={22} />}
                label="Products Listed"
                value={stats?.totalProducts?.toLocaleString('en-IN') || '0'}
                trend={5}
                color="#8e44ad"
                bgColor="rgba(142,68,173,0.1)"
              />
            </div>

            {/* Revenue Chart */}
            <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '22px', marginBottom: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
                <div>
                  <h3 style={{ fontWeight: 700, fontSize: '16px' }}>Revenue Overview</h3>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>Last 7 months performance</p>
                </div>
                <span className="badge badge-success">+15% vs last year</span>
              </div>
              <div style={{ height: '260px' }}>
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '24px' }}>
              {/* Recent Orders */}
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h3 style={{ fontWeight: 700, fontSize: '15px' }}>Recent Orders</h3>
                  <Link to="/admin/orders" style={{ fontSize: '13px', color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    View All <FaArrowRight size={11} />
                  </Link>
                </div>
                {recentOrders.length === 0 ? (
                  <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>No recent orders</div>
                ) : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="table" style={{ fontSize: '13px' }}>
                      <thead>
                        <tr>
                          <th>Order #</th>
                          <th>Customer</th>
                          <th>Amount</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recentOrders.slice(0, 8).map((order) => (
                          <tr key={order._id}>
                            <td>
                              <Link to={`/orders/${order._id}`} style={{ fontWeight: 700, color: 'var(--primary)', fontFamily: 'monospace', fontSize: '12px' }}>
                                #{order.orderNumber || order._id.slice(-6).toUpperCase()}
                              </Link>
                            </td>
                            <td style={{ color: 'var(--text-secondary)' }}>{order.user?.name || 'N/A'}</td>
                            <td style={{ fontWeight: 700 }}>₹{order.total?.toLocaleString('en-IN')}</td>
                            <td><OrderStatusBadge status={order.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Low Stock Alerts */}
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaExclamationTriangle style={{ color: 'var(--warning)' }} />
                  <h3 style={{ fontWeight: 700, fontSize: '15px' }}>Low Stock Alerts</h3>
                  {lowStockProducts.length > 0 && (
                    <span className="badge badge-warning">{lowStockProducts.length}</span>
                  )}
                </div>
                {lowStockProducts.length === 0 ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                    All products are well-stocked!
                  </div>
                ) : (
                  <div>
                    {lowStockProducts.slice(0, 8).map((product) => (
                      <div key={product._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 18px', borderBottom: '1px solid var(--light-gray)', fontSize: '13px' }}>
                        <div>
                          <div style={{ fontWeight: 600 }}>{product.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{product.category}</div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontWeight: 700, color: product.stock <= 5 ? 'var(--danger)' : 'var(--warning)' }}>
                            {product.stock} left
                          </div>
                          <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{product.unit}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
