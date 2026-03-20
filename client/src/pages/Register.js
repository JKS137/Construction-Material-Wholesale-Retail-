import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaUser, FaEnvelope, FaLock, FaPhone, FaMapMarkerAlt,
  FaBuilding, FaIdCard, FaEye, FaEyeSlash, FaHardHat, FaUserPlus,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const roles = [
  { value: 'customer', label: 'Customer', desc: 'Individual buyer for personal use' },
  { value: 'retailer', label: 'Retailer', desc: 'Shop owner buying for resale' },
  { value: 'wholesaler', label: 'Wholesaler / Supplier', desc: 'Bulk buyer or material supplier' },
];

const Register = () => {
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'customer',
    phone: '',
    address: '',
    companyName: '',
    gstNumber: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) navigate('/');
  }, [isAuthenticated, navigate]);

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) errs.name = 'Full name is required';
    else if (formData.name.trim().length < 3) errs.name = 'Name must be at least 3 characters';

    if (!formData.email) errs.email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(formData.email)) errs.email = 'Enter a valid email';

    if (!formData.password) errs.password = 'Password is required';
    else if (formData.password.length < 6) errs.password = 'Password must be at least 6 characters';

    if (!formData.confirmPassword) errs.confirmPassword = 'Please confirm your password';
    else if (formData.password !== formData.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';

    if (!formData.phone) errs.phone = 'Phone number is required';
    else if (!/^[6-9]\d{9}$/.test(formData.phone)) errs.phone = 'Enter a valid 10-digit Indian mobile number';

    if (!formData.address.trim()) errs.address = 'Address is required';

    if (formData.role === 'wholesaler') {
      if (!formData.companyName.trim()) errs.companyName = 'Company name is required for wholesalers';
      if (formData.gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(formData.gstNumber))
        errs.gstNumber = 'Enter a valid GST number (e.g., 22AAAAA0000A1Z5)';
    }

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    const { confirmPassword, ...submitData } = formData;
    const result = await register(submitData);
    setLoading(false);

    if (result.success) {
      const role = result.user?.role;
      if (role === 'wholesaler') navigate('/supplier/dashboard');
      else navigate('/products');
    }
  };

  const inputStyle = (field) => ({
    paddingLeft: '36px',
    ...(errors[field] ? { borderColor: 'var(--danger)' } : {}),
  });

  const IconWrap = ({ icon }) => (
    <span style={{
      position: 'absolute', left: '12px', top: '50%',
      transform: 'translateY(-50%)', color: 'var(--dark-gray)',
    }}>
      {icon}
    </span>
  );

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #1a5276 0%, #2e86c1 50%, #1a5276 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '80px 20px 40px',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '520px',
          background: 'white',
          borderRadius: 'var(--radius-lg)',
          boxShadow: 'var(--shadow-lg)',
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #1a5276, #154360)', padding: '28px 32px 22px', textAlign: 'center' }}>
          <div style={{ width: 52, height: 52, background: '#e67e22', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', fontSize: '22px', color: 'white' }}>
            <FaHardHat />
          </div>
          <h1 style={{ color: 'white', fontSize: '20px', fontWeight: 800, marginBottom: '4px' }}>Create Account</h1>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px' }}>Join BuildMart — India's #1 Construction Marketplace</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '26px 32px 32px' }}>
          {/* Role Selection */}
          <div className="form-group">
            <label className="form-label">I am a</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {roles.map((r) => (
                <label
                  key={r.value}
                  style={{
                    border: `2px solid ${formData.role === r.value ? 'var(--primary)' : 'var(--border)'}`,
                    borderRadius: 'var(--radius)',
                    padding: '10px 8px',
                    cursor: 'pointer',
                    background: formData.role === r.value ? 'rgba(26,82,118,0.06)' : 'transparent',
                    textAlign: 'center',
                    transition: 'all 0.2s',
                  }}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    checked={formData.role === r.value}
                    onChange={handleChange}
                    style={{ display: 'none' }}
                  />
                  <div style={{ fontSize: '13px', fontWeight: 600, color: formData.role === r.value ? 'var(--primary)' : 'var(--text-primary)' }}>
                    {r.label}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', marginTop: '3px' }}>
                    {r.desc}
                  </div>
                </label>
              ))}
            </div>
          </div>

          {/* Name */}
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div style={{ position: 'relative' }}>
              <IconWrap icon={<FaUser size={13} />} />
              <input type="text" name="name" className={`form-control ${errors.name ? 'error' : ''}`} style={inputStyle('name')} placeholder="John Doe" value={formData.name} onChange={handleChange} />
            </div>
            {errors.name && <div className="form-error">{errors.name}</div>}
          </div>

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div style={{ position: 'relative' }}>
              <IconWrap icon={<FaEnvelope size={13} />} />
              <input type="email" name="email" className={`form-control ${errors.email ? 'error' : ''}`} style={inputStyle('email')} placeholder="you@example.com" value={formData.email} onChange={handleChange} />
            </div>
            {errors.email && <div className="form-error">{errors.email}</div>}
          </div>

          {/* Phone */}
          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <div style={{ position: 'relative' }}>
              <IconWrap icon={<FaPhone size={13} />} />
              <input type="tel" name="phone" className={`form-control ${errors.phone ? 'error' : ''}`} style={inputStyle('phone')} placeholder="9876543210" value={formData.phone} onChange={handleChange} maxLength={10} />
            </div>
            {errors.phone && <div className="form-error">{errors.phone}</div>}
          </div>

          {/* Address */}
          <div className="form-group">
            <label className="form-label">Address</label>
            <div style={{ position: 'relative' }}>
              <span style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--dark-gray)' }}>
                <FaMapMarkerAlt size={13} />
              </span>
              <textarea
                name="address"
                className={`form-control ${errors.address ? 'error' : ''}`}
                style={{ paddingLeft: '36px', minHeight: '72px', resize: 'vertical' }}
                placeholder="Street, City, State, PIN"
                value={formData.address}
                onChange={handleChange}
              />
            </div>
            {errors.address && <div className="form-error">{errors.address}</div>}
          </div>

          {/* Wholesaler fields */}
          {formData.role === 'wholesaler' && (
            <>
              <div className="form-group">
                <label className="form-label">Company Name</label>
                <div style={{ position: 'relative' }}>
                  <IconWrap icon={<FaBuilding size={13} />} />
                  <input type="text" name="companyName" className={`form-control ${errors.companyName ? 'error' : ''}`} style={inputStyle('companyName')} placeholder="Your Company Pvt. Ltd." value={formData.companyName} onChange={handleChange} />
                </div>
                {errors.companyName && <div className="form-error">{errors.companyName}</div>}
              </div>
              <div className="form-group">
                <label className="form-label">GST Number <span style={{ fontWeight: 400, color: 'var(--text-muted)', textTransform: 'none', letterSpacing: 0 }}>(optional)</span></label>
                <div style={{ position: 'relative' }}>
                  <IconWrap icon={<FaIdCard size={13} />} />
                  <input type="text" name="gstNumber" className={`form-control ${errors.gstNumber ? 'error' : ''}`} style={{ ...inputStyle('gstNumber'), textTransform: 'uppercase' }} placeholder="22AAAAA0000A1Z5" value={formData.gstNumber} onChange={handleChange} maxLength={15} />
                </div>
                {errors.gstNumber && <div className="form-error">{errors.gstNumber}</div>}
              </div>
            </>
          )}

          {/* Password */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position: 'relative' }}>
                <IconWrap icon={<FaLock size={13} />} />
                <input type={showPassword ? 'text' : 'password'} name="password" className={`form-control ${errors.password ? 'error' : ''}`} style={{ paddingLeft: '36px', paddingRight: '36px' }} placeholder="Min 6 chars" value={formData.password} onChange={handleChange} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--dark-gray)', cursor: 'pointer' }}>
                  {showPassword ? <FaEyeSlash size={13} /> : <FaEye size={13} />}
                </button>
              </div>
              {errors.password && <div className="form-error">{errors.password}</div>}
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div style={{ position: 'relative' }}>
                <IconWrap icon={<FaLock size={13} />} />
                <input type={showConfirm ? 'text' : 'password'} name="confirmPassword" className={`form-control ${errors.confirmPassword ? 'error' : ''}`} style={{ paddingLeft: '36px', paddingRight: '36px' }} placeholder="Repeat password" value={formData.confirmPassword} onChange={handleChange} />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--dark-gray)', cursor: 'pointer' }}>
                  {showConfirm ? <FaEyeSlash size={13} /> : <FaEye size={13} />}
                </button>
              </div>
              {errors.confirmPassword && <div className="form-error">{errors.confirmPassword}</div>}
            </div>
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading} style={{ justifyContent: 'center', marginTop: '8px' }}>
            {loading ? (
              <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Creating Account...</>
            ) : (
              <><FaUserPlus size={15} /> Create Account</>
            )}
          </button>

          <div style={{ textAlign: 'center', marginTop: '18px', paddingTop: '18px', borderTop: '1px solid var(--border)', fontSize: '14px', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign In</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;
