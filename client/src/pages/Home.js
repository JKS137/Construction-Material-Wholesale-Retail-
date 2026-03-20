import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaHardHat,
  FaShoppingCart,
  FaTruck,
  FaShieldAlt,
  FaHeadset,
  FaPercentage,
  FaStar,
  FaBuilding,
  FaUsers,
  FaBoxes,
  FaArrowRight,
  FaCheckCircle,
  FaFireAlt,
} from 'react-icons/fa';
import Footer from '../components/Footer';

const categories = [
  { name: 'Cement', icon: '🏗️', query: 'cement', desc: 'OPC, PPC & Specialty Cements' },
  { name: 'Bricks', icon: '🧱', query: 'bricks', desc: 'Red Bricks, Fly Ash, AAC Blocks' },
  { name: 'Steel', icon: '⚙️', query: 'steel', desc: 'TMT Bars, Structural Steel' },
  { name: 'Wood', icon: '🪵', query: 'wood', desc: 'Timber, Plywood, MDF Boards' },
  { name: 'Tiles', icon: '⬜', query: 'tiles', desc: 'Floor, Wall & Outdoor Tiles' },
  { name: 'Sand', icon: '🏖️', query: 'sand', desc: 'River Sand, M-Sand, Aggregates' },
  { name: 'Paint', icon: '🎨', query: 'paint', desc: 'Interior, Exterior, Primers' },
  { name: 'Roofing', icon: '🏠', query: 'roofing', desc: 'Sheets, Tiles, Membranes' },
];

const benefits = [
  {
    icon: <FaPercentage size={28} />,
    title: 'Bulk Discounts',
    desc: 'Get upto 30% off on wholesale orders. Special pricing for contractors and builders.',
    color: '#e67e22',
    bg: 'rgba(230,126,34,0.1)',
  },
  {
    icon: <FaShieldAlt size={28} />,
    title: 'Quality Assured',
    desc: 'Every product is tested to meet BIS and international standards before listing.',
    color: '#27ae60',
    bg: 'rgba(39,174,96,0.1)',
  },
  {
    icon: <FaTruck size={28} />,
    title: 'Fast Delivery',
    desc: 'Same-day dispatch for in-stock items. Pan-India delivery within 3–7 business days.',
    color: '#2980b9',
    bg: 'rgba(41,128,185,0.1)',
  },
  {
    icon: <FaHeadset size={28} />,
    title: '24/7 Support',
    desc: 'Dedicated customer care team available round the clock via chat, call, or email.',
    color: '#8e44ad',
    bg: 'rgba(142,68,173,0.1)',
  },
];

const testimonials = [
  {
    name: 'Rajesh Kumar',
    role: 'General Contractor',
    text: 'BuildMart has transformed how I source materials. The wholesale pricing and fast delivery saved me 25% on my last project.',
    rating: 5,
  },
  {
    name: 'Priya Sharma',
    role: 'Interior Designer',
    text: 'Excellent quality products and the online ordering system is very easy to use. Highly recommend for tiles and paint.',
    rating: 5,
  },
  {
    name: 'Amit Patel',
    role: 'Real Estate Developer',
    text: 'Bulk ordering for multiple projects is seamless. The dedicated account manager and credit payment options are game-changers.',
    rating: 4,
  },
];

const Home = () => {
  return (
    <div style={{ paddingTop: 'var(--navbar-height)' }}>
      {/* Hero Section */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              <FaFireAlt size={12} />
              India's #1 Construction Materials Platform
            </div>
            <h1>
              Premium Construction <span>Materials</span> at Best Prices
            </h1>
            <p>
              One-stop destination for all your construction needs. Source directly from verified suppliers with wholesale pricing, assured quality, and pan-India delivery.
            </p>
            <div className="hero-actions">
              <Link to="/products" className="btn btn-secondary btn-lg">
                <FaShoppingCart size={16} />
                Shop Now
              </Link>
              <Link to="/register" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.15)', color: 'white', border: '2px solid rgba(255,255,255,0.3)' }}>
                Get Wholesale Access
                <FaArrowRight size={14} />
              </Link>
            </div>
            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">50,000+</div>
                <div className="hero-stat-label">Products Listed</div>
              </div>
              <div>
                <div className="hero-stat-value">12,000+</div>
                <div className="hero-stat-label">Verified Suppliers</div>
              </div>
              <div>
                <div className="hero-stat-value">85,000+</div>
                <div className="hero-stat-label">Happy Customers</div>
              </div>
              <div>
                <div className="hero-stat-value">500+</div>
                <div className="hero-stat-label">Cities Served</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Grid */}
      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Browse by Category</div>
            <h2 className="section-title">Everything You Need to Build</h2>
            <p className="section-subtitle">
              From foundation to finishing, find all construction materials organized by category.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))',
              gap: '16px',
            }}
          >
            {categories.map((cat) => (
              <Link
                key={cat.query}
                to={`/products?category=${cat.query}`}
                className="category-card"
              >
                <span className="category-icon" style={{ fontSize: '40px' }}>
                  {cat.icon}
                </span>
                <div>
                  <div className="category-name">{cat.name}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {cat.desc}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="section" style={{ background: 'var(--light)' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Why BuildMart</div>
            <h2 className="section-title">Your Trusted Construction Partner</h2>
            <p className="section-subtitle">
              We go beyond just selling materials — we partner with you at every stage of your project.
            </p>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: '24px',
            }}
          >
            {benefits.map((b, i) => (
              <div
                key={i}
                style={{
                  background: 'white',
                  borderRadius: 'var(--radius-md)',
                  padding: '28px 24px',
                  boxShadow: 'var(--shadow-sm)',
                  border: '1px solid var(--border)',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-4px)';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                  e.currentTarget.style.borderColor = b.color;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = '';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                  e.currentTarget.style.borderColor = 'var(--border)';
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 60,
                    background: b.bg,
                    borderRadius: 'var(--radius-md)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: b.color,
                    marginBottom: '18px',
                  }}
                >
                  {b.icon}
                </div>
                <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>
                  {b.title}
                </h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: 1.7 }}>
                  {b.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trusted Brands / Stats Banner */}
      <section
        style={{
          background: 'linear-gradient(135deg, var(--primary-dark) 0%, var(--primary) 100%)',
          padding: '60px 0',
          color: 'white',
        }}
      >
        <div className="container">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
              gap: '32px',
              textAlign: 'center',
            }}
          >
            {[
              { icon: <FaBuilding size={32} />, value: '15+', label: 'Years in Business' },
              { icon: <FaBoxes size={32} />, value: '50K+', label: 'Products Available' },
              { icon: <FaUsers size={32} />, value: '85K+', label: 'Satisfied Customers' },
              { icon: <FaTruck size={32} />, value: '500+', label: 'Cities Covered' },
            ].map((stat, i) => (
              <div key={i}>
                <div style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '12px' }}>{stat.icon}</div>
                <div style={{ fontSize: '36px', fontWeight: 800, marginBottom: '6px' }}>{stat.value}</div>
                <div style={{ fontSize: '14px', color: 'rgba(255,255,255,0.7)' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section" style={{ background: 'var(--white)' }}>
        <div className="container">
          <div className="section-header">
            <div className="section-tag">Testimonials</div>
            <h2 className="section-title">What Our Customers Say</h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '24px',
            }}
          >
            {testimonials.map((t, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--light)',
                  borderRadius: 'var(--radius-md)',
                  padding: '24px',
                  border: '1px solid var(--border)',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '16px',
                    right: '20px',
                    fontSize: '40px',
                    color: 'var(--primary)',
                    opacity: 0.1,
                    fontFamily: 'Georgia, serif',
                    lineHeight: 1,
                  }}
                >
                  "
                </div>
                <div style={{ display: 'flex', gap: '3px', marginBottom: '12px', color: '#f39c12' }}>
                  {Array.from({ length: t.rating }).map((_, j) => <FaStar key={j} size={14} />)}
                </div>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '16px', fontStyle: 'italic' }}>
                  "{t.text}"
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: '50%',
                      background: 'var(--primary)',
                      color: 'white',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 700,
                      fontSize: '16px',
                    }}
                  >
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '14px', color: 'var(--text-primary)' }}>{t.name}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        style={{
          background: 'linear-gradient(135deg, #e67e22 0%, #f39c12 100%)',
          padding: '70px 0',
          textAlign: 'center',
        }}
      >
        <div className="container">
          <h2 style={{ fontSize: '34px', fontWeight: 800, color: 'white', marginBottom: '14px' }}>
            Ready to Start Your Project?
          </h2>
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.85)', marginBottom: '32px', maxWidth: '500px', margin: '0 auto 32px' }}>
            Join thousands of builders and contractors who trust BuildMart for their material needs.
          </p>
          <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/register"
              className="btn btn-lg"
              style={{ background: 'white', color: '#e67e22', border: '2px solid white', fontWeight: 700 }}
            >
              <FaHardHat size={16} />
              Create Free Account
            </Link>
            <Link
              to="/products"
              className="btn btn-lg"
              style={{ background: 'transparent', color: 'white', border: '2px solid rgba(255,255,255,0.6)' }}
            >
              Browse Products
              <FaArrowRight size={14} />
            </Link>
          </div>
          <div style={{ display: 'flex', gap: '24px', justifyContent: 'center', marginTop: '32px', flexWrap: 'wrap' }}>
            {[
              'Free registration',
              'No hidden charges',
              'Wholesale pricing',
              'Verified suppliers',
            ].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255,255,255,0.9)', fontSize: '14px' }}>
                <FaCheckCircle size={14} />
                {item}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
