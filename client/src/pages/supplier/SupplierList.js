import React, { useState, useEffect } from 'react';
import {
  FaSearch, FaStar, FaBuilding, FaPhone, FaEnvelope,
  FaMapMarkerAlt, FaComments, FaShieldAlt, FaFilter,
} from 'react-icons/fa';
import api from '../../utils/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import { toast } from 'react-toastify';
import Footer from '../../components/Footer';

const SupplierList = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [materialFilter, setMaterialFilter] = useState('');
  const [cityFilter, setCityFilter] = useState('');

  const materialOptions = ['Cement', 'Bricks', 'Steel', 'Wood', 'Tiles', 'Sand', 'Paint', 'Roofing', 'Pipes'];

  useEffect(() => {
    fetchSuppliers();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, materialFilter, cityFilter]);

  const fetchSuppliers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (materialFilter) params.material = materialFilter;
      if (cityFilter) params.city = cityFilter;
      const { data } = await api.get('/suppliers', { params });
      setSuppliers(data.suppliers || data || []);
    } catch {
      // Use mock data for demonstration
      setSuppliers([
        { _id: '1', companyName: 'Sharma Building Supplies', name: 'Rajesh Sharma', email: 'rajesh@sharma.in', phone: '9876543210', city: 'Mumbai', rating: 4.8, numReviews: 124, materials: ['Cement', 'Sand', 'Steel'], verified: true, description: 'Premium quality construction materials supplier with 15+ years of experience.' },
        { _id: '2', companyName: 'Patel Construction Hub', name: 'Suresh Patel', email: 'suresh@patel.in', phone: '9765432109', city: 'Ahmedabad', rating: 4.6, numReviews: 89, materials: ['Bricks', 'Tiles', 'Wood'], verified: true, description: 'Specializing in tiles and flooring materials for residential and commercial projects.' },
        { _id: '3', companyName: 'Kapoor Steel Industries', name: 'Vikram Kapoor', email: 'vikram@kapoor.in', phone: '9654321098', city: 'Delhi', rating: 4.5, numReviews: 67, materials: ['Steel', 'Roofing', 'Pipes'], verified: true, description: 'Wholesale steel and structural material supplier for large-scale construction.' },
        { _id: '4', companyName: 'Kumar Timber & Woods', name: 'Anil Kumar', email: 'anil@kumar.in', phone: '9543210987', city: 'Bangalore', rating: 4.3, numReviews: 45, materials: ['Wood', 'Plywood', 'Timber'], verified: false, description: 'Best quality timber and wood products for all construction needs.' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleContactChat = (supplier) => {
    toast.info(`Opening chat with ${supplier.companyName}...`);
  };

  return (
    <div style={{ paddingTop: 'var(--navbar-height)' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, var(--primary-dark), var(--primary))', color: 'white', padding: '50px 0 40px' }}>
        <div className="container">
          <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '10px' }}>Verified Supplier Directory</h1>
          <p style={{ fontSize: '16px', color: 'rgba(255,255,255,0.75)', marginBottom: '28px' }}>
            Connect with trusted construction material suppliers across India
          </p>
          {/* Search */}
          <div style={{ display: 'flex', gap: '10px', maxWidth: '600px', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
              <FaSearch size={14} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-gray)' }} />
              <input type="text" style={{ width: '100%', padding: '12px 14px 12px 40px', borderRadius: 'var(--radius)', border: 'none', fontSize: '14px', outline: 'none', background: 'rgba(255,255,255,0.95)' }} placeholder="Search by company, name, city..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>
            <button className="btn btn-secondary btn-lg" onClick={fetchSuppliers}>
              <FaSearch size={14} /> Search
            </button>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '30px 20px 40px' }}>
        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
          <FaFilter size={13} style={{ color: 'var(--text-muted)' }} />
          <select className="form-control form-select" style={{ width: 'auto' }} value={materialFilter} onChange={(e) => setMaterialFilter(e.target.value)}>
            <option value="">All Materials</option>
            {materialOptions.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <input type="text" className="form-control" style={{ width: '200px' }} placeholder="Filter by city..." value={cityFilter} onChange={(e) => setCityFilter(e.target.value)} />
        </div>

        {loading ? (
          <LoadingSpinner text="Loading suppliers..." />
        ) : suppliers.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaBuilding /></div>
            <h3>No suppliers found</h3>
            <p>Try different search criteria.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '20px' }}>
            {suppliers.map((supplier) => (
              <div
                key={supplier._id}
                style={{
                  background: 'white', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
                  padding: '24px', display: 'flex', gap: '20px', alignItems: 'flex-start', flexWrap: 'wrap',
                  boxShadow: 'var(--shadow-sm)', transition: 'box-shadow 0.2s',
                }}
                onMouseEnter={(e) => e.currentTarget.style.boxShadow = 'var(--shadow)'}
                onMouseLeave={(e) => e.currentTarget.style.boxShadow = 'var(--shadow-sm)'}
              >
                {/* Logo/Avatar */}
                <div style={{ width: 68, height: 68, borderRadius: 'var(--radius-md)', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '28px', fontWeight: 800, flexShrink: 0 }}>
                  {supplier.companyName?.charAt(0)}
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h3 style={{ fontSize: '17px', fontWeight: 700, color: 'var(--text-primary)' }}>{supplier.companyName}</h3>
                        {supplier.verified && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', background: 'rgba(39,174,96,0.1)', color: 'var(--accent)', fontSize: '11px', fontWeight: 600, padding: '2px 8px', borderRadius: '10px' }}>
                            <FaShieldAlt size={10} /> Verified
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>{supplier.name}</div>
                    </div>

                    {/* Rating */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FaStar style={{ color: '#f39c12', fontSize: '16px' }} />
                        <span style={{ fontWeight: 700, fontSize: '16px' }}>{supplier.rating?.toFixed(1)}</span>
                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>({supplier.numReviews} reviews)</span>
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.6, margin: '10px 0' }}>
                    {supplier.description}
                  </p>

                  {/* Materials */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                    {supplier.materials?.map((m) => (
                      <span key={m} className="badge badge-primary" style={{ fontSize: '11px' }}>{m}</span>
                    ))}
                  </div>

                  {/* Contact row */}
                  <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    {supplier.city && (
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        <FaMapMarkerAlt size={12} style={{ color: 'var(--secondary)' }} /> {supplier.city}
                      </span>
                    )}
                    {supplier.phone && (
                      <a href={`tel:${supplier.phone}`} style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                        <FaPhone size={12} style={{ color: 'var(--primary)' }} /> {supplier.phone}
                      </a>
                    )}
                    {supplier.email && (
                      <a href={`mailto:${supplier.email}`} style={{ display: 'flex', alignItems: 'center', gap: '5px', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                        <FaEnvelope size={12} style={{ color: 'var(--primary)' }} /> {supplier.email}
                      </a>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => handleContactChat(supplier)}>
                    <FaComments size={13} /> Chat
                  </button>
                  <a href={`mailto:${supplier.email}`} className="btn btn-outline btn-sm">
                    <FaEnvelope size={13} /> Email
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default SupplierList;
