import React, { useState } from 'react';
import {
  FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaBuilding,
  FaIdCard, FaSave, FaLock, FaEye, FaEyeSlash, FaEdit,
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user, updateProfile, changePassword } = useAuth();

  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: typeof user?.address === 'string' ? user.address : user?.address?.street || '',
    companyName: user?.companyName || '',
    gstNumber: user?.gstNumber || '',
  });

  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [profileErrors, setProfileErrors] = useState({});
  const [passwordErrors, setPasswordErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false });
  const [activeTab, setActiveTab] = useState('profile');

  const validateProfile = () => {
    const errs = {};
    if (!profileData.name.trim()) errs.name = 'Name is required';
    if (profileData.phone && !/^[6-9]\d{9}$/.test(profileData.phone)) errs.phone = 'Enter valid 10-digit phone';
    return errs;
  };

  const validatePassword = () => {
    const errs = {};
    if (!passwordData.currentPassword) errs.currentPassword = 'Current password is required';
    if (!passwordData.newPassword) errs.newPassword = 'New password is required';
    else if (passwordData.newPassword.length < 6) errs.newPassword = 'At least 6 characters';
    if (passwordData.newPassword !== passwordData.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const errs = validateProfile();
    if (Object.keys(errs).length) { setProfileErrors(errs); return; }
    setSavingProfile(true);
    await updateProfile(profileData);
    setSavingProfile(false);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const errs = validatePassword();
    if (Object.keys(errs).length) { setPasswordErrors(errs); return; }
    setSavingPassword(true);
    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
    if (result.success) setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    setSavingPassword(false);
  };

  const labelStyle = { display: 'block', fontSize: '12px', fontWeight: 700, color: 'var(--text-secondary)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.5px' };

  const IconField = ({ icon, name, label, type = 'text', value, onChange, error, placeholder, readOnly }) => (
    <div className="form-group">
      <label style={labelStyle}>{label}</label>
      <div style={{ position: 'relative' }}>
        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-gray)' }}>{icon}</span>
        {type === 'textarea' ? (
          <textarea className={`form-control ${error ? 'error' : ''}`} style={{ paddingLeft: '36px', minHeight: '72px', resize: 'vertical', ...(readOnly ? { background: 'var(--light)', cursor: 'not-allowed' } : {}) }} value={value} onChange={onChange} placeholder={placeholder} readOnly={readOnly} />
        ) : (
          <input type={type} className={`form-control ${error ? 'error' : ''}`} style={{ paddingLeft: '36px', ...(readOnly ? { background: 'var(--light)', cursor: 'not-allowed' } : {}) }} value={value} onChange={onChange} placeholder={placeholder} readOnly={readOnly} />
        )}
      </div>
      {error && <div className="form-error">{error}</div>}
    </div>
  );

  return (
    <div className="page-wrapper">
      <div className="page-header">
        <div className="container">
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your account information and security settings</p>
        </div>
      </div>

      <div className="container" style={{ paddingBottom: '40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: '24px', alignItems: 'start' }}>
          {/* Profile Card */}
          <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', padding: '24px', textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '32px', fontWeight: 800, margin: '0 auto 14px' }}>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <div style={{ fontWeight: 700, fontSize: '16px', marginBottom: '4px' }}>{user?.name}</div>
            <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '8px' }}>{user?.email}</div>
            <span className="badge badge-primary" style={{ textTransform: 'capitalize' }}>{user?.role}</span>

            <div className="divider" style={{ margin: '16px 0' }} />

            {[
              { tab: 'profile', label: 'Edit Profile', icon: <FaEdit size={14} /> },
              { tab: 'password', label: 'Change Password', icon: <FaLock size={14} /> },
            ].map((t) => (
              <button
                key={t.tab}
                onClick={() => setActiveTab(t.tab)}
                style={{
                  width: '100%', display: 'flex', alignItems: 'center', gap: '10px',
                  padding: '10px 14px', borderRadius: 'var(--radius)', border: 'none',
                  background: activeTab === t.tab ? 'rgba(26,82,118,0.08)' : 'transparent',
                  color: activeTab === t.tab ? 'var(--primary)' : 'var(--text-secondary)',
                  fontSize: '14px', fontWeight: activeTab === t.tab ? 600 : 400,
                  cursor: 'pointer', marginBottom: '4px', textAlign: 'left',
                  transition: 'all 0.15s',
                }}
              >
                {t.icon}{t.label}
              </button>
            ))}
          </div>

          {/* Edit Forms */}
          <div>
            {activeTab === 'profile' && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaUser style={{ color: 'var(--secondary)' }} />
                  Personal Information
                </div>
                <form onSubmit={handleProfileSave} style={{ padding: '22px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <IconField icon={<FaUser size={13} />} name="name" label="Full Name" value={profileData.name} onChange={(e) => setProfileData((p) => ({ ...p, name: e.target.value }))} error={profileErrors.name} placeholder="Your full name" />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <IconField icon={<FaEnvelope size={13} />} name="email" label="Email Address" value={user?.email || ''} readOnly placeholder="Email" />
                    </div>
                    <IconField icon={<FaPhone size={13} />} name="phone" label="Phone Number" value={profileData.phone} onChange={(e) => setProfileData((p) => ({ ...p, phone: e.target.value }))} error={profileErrors.phone} placeholder="10-digit mobile" />
                  </div>

                  <IconField icon={<FaMapMarkerAlt size={13} />} name="address" label="Address" type="textarea" value={profileData.address} onChange={(e) => setProfileData((p) => ({ ...p, address: e.target.value }))} placeholder="Street, City, State, PIN" />

                  {user?.role === 'wholesaler' && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <IconField icon={<FaBuilding size={13} />} name="companyName" label="Company Name" value={profileData.companyName} onChange={(e) => setProfileData((p) => ({ ...p, companyName: e.target.value }))} placeholder="Company name" />
                      <IconField icon={<FaIdCard size={13} />} name="gstNumber" label="GST Number" value={profileData.gstNumber} onChange={(e) => setProfileData((p) => ({ ...p, gstNumber: e.target.value.toUpperCase() }))} placeholder="GST number" />
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary" disabled={savingProfile} style={{ marginTop: '8px' }}>
                    {savingProfile ? (
                      <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Saving...</>
                    ) : (
                      <><FaSave size={14} /> Save Changes</>
                    )}
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'password' && (
              <div style={{ background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', overflow: 'hidden' }}>
                <div style={{ padding: '18px 22px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <FaLock style={{ color: 'var(--secondary)' }} />
                  Change Password
                </div>
                <form onSubmit={handlePasswordChange} style={{ padding: '22px', maxWidth: '440px' }}>
                  {[
                    { field: 'currentPassword', label: 'Current Password', show: 'current' },
                    { field: 'newPassword', label: 'New Password', show: 'new' },
                    { field: 'confirmPassword', label: 'Confirm New Password', show: 'confirm' },
                  ].map(({ field, label, show }) => (
                    <div className="form-group" key={field}>
                      <label style={labelStyle}>{label}</label>
                      <div style={{ position: 'relative' }}>
                        <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-gray)' }}><FaLock size={13} /></span>
                        <input
                          type={showPasswords[show] ? 'text' : 'password'}
                          className={`form-control ${passwordErrors[field] ? 'error' : ''}`}
                          style={{ paddingLeft: '36px', paddingRight: '38px' }}
                          value={passwordData[field]}
                          onChange={(e) => {
                            setPasswordData((p) => ({ ...p, [field]: e.target.value }));
                            if (passwordErrors[field]) setPasswordErrors((errs) => ({ ...errs, [field]: '' }));
                          }}
                          placeholder="••••••••"
                        />
                        <button type="button" onClick={() => setShowPasswords((s) => ({ ...s, [show]: !s[show] }))} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--dark-gray)', cursor: 'pointer' }}>
                          {showPasswords[show] ? <FaEyeSlash size={13} /> : <FaEye size={13} />}
                        </button>
                      </div>
                      {passwordErrors[field] && <div className="form-error">{passwordErrors[field]}</div>}
                    </div>
                  ))}

                  <button type="submit" className="btn btn-primary" disabled={savingPassword}>
                    {savingPassword ? (
                      <><span className="spinner spinner-sm" style={{ borderTopColor: 'white' }} /> Updating...</>
                    ) : (
                      <><FaLock size={13} /> Update Password</>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
