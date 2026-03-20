import React from 'react';
import { Link } from 'react-router-dom';
import {
  FaHardHat,
  FaMapMarkerAlt,
  FaPhone,
  FaEnvelope,
  FaClock,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
  FaYoutube,
} from 'react-icons/fa';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  background: '#e67e22',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: '18px',
                }}
              >
                <FaHardHat />
              </div>
              <span style={{ fontSize: '20px', fontWeight: 800, color: 'white' }}>
                Build<span style={{ color: '#e67e22' }}>Mart</span>
              </span>
            </div>
            <p>
              Your trusted partner for premium construction materials. We supply everything from foundation to finish — serving contractors, builders, and homeowners across India.
            </p>
            <div className="footer-social" style={{ marginTop: '20px' }}>
              <a href="#facebook" className="social-link" aria-label="Facebook"><FaFacebook /></a>
              <a href="#twitter" className="social-link" aria-label="Twitter"><FaTwitter /></a>
              <a href="#instagram" className="social-link" aria-label="Instagram"><FaInstagram /></a>
              <a href="#linkedin" className="social-link" aria-label="LinkedIn"><FaLinkedin /></a>
              <a href="#youtube" className="social-link" aria-label="YouTube"><FaYoutube /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <div className="footer-title">Quick Links</div>
            <div className="footer-links">
              <Link to="/" className="footer-link">Home</Link>
              <Link to="/products" className="footer-link">Products</Link>
              <Link to="/suppliers" className="footer-link">Suppliers</Link>
              <Link to="/orders" className="footer-link">My Orders</Link>
              <Link to="/cart" className="footer-link">Cart</Link>
              <Link to="/profile" className="footer-link">My Account</Link>
            </div>
          </div>

          {/* Categories */}
          <div>
            <div className="footer-title">Categories</div>
            <div className="footer-links">
              <Link to="/products?category=cement" className="footer-link">Cement</Link>
              <Link to="/products?category=bricks" className="footer-link">Bricks & Blocks</Link>
              <Link to="/products?category=steel" className="footer-link">Steel & Iron</Link>
              <Link to="/products?category=wood" className="footer-link">Wood & Timber</Link>
              <Link to="/products?category=tiles" className="footer-link">Tiles & Flooring</Link>
              <Link to="/products?category=sand" className="footer-link">Sand & Aggregates</Link>
            </div>
          </div>

          {/* Contact */}
          <div>
            <div className="footer-title">Contact Us</div>
            <div className="footer-contact-item">
              <FaMapMarkerAlt size={14} />
              <span>123 Builder's Hub, Industrial Area, Mumbai, Maharashtra 400001</span>
            </div>
            <div className="footer-contact-item">
              <FaPhone size={14} />
              <span>+91 98765 43210</span>
            </div>
            <div className="footer-contact-item">
              <FaEnvelope size={14} />
              <span>support@buildmart.in</span>
            </div>
            <div className="footer-contact-item">
              <FaClock size={14} />
              <span>Mon – Sat: 9:00 AM – 6:00 PM</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {currentYear} BuildMart. All rights reserved.</p>
          <p style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <Link to="/privacy" className="footer-link" style={{ fontSize: '13px' }}>Privacy Policy</Link>
            <Link to="/terms" className="footer-link" style={{ fontSize: '13px' }}>Terms of Service</Link>
            <Link to="/returns" className="footer-link" style={{ fontSize: '13px' }}>Return Policy</Link>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
