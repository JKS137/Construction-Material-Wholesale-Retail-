import React, { useState, useEffect, useCallback } from 'react';
import { FaSearch, FaUsers, FaToggleOn, FaToggleOff, FaEdit } from 'react-icons/fa';
import Sidebar from '../../components/Sidebar';
import LoadingSpinner from '../../components/LoadingSpinner';
import api from '../../utils/api';
import { toast } from 'react-toastify';

const roles = ['customer', 'retailer', 'wholesaler', 'supplier', 'admin'];

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [updating, setUpdating] = useState(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (roleFilter) params.role = roleFilter;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users || []);
      setTotalPages(data.totalPages || 1);
      setTotal(data.total || 0);
    } catch {
      toast.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleRoleChange = async (userId, newRole) => {
    setUpdating(userId + '-role');
    try {
      await api.put(`/admin/users/${userId}`, { role: newRole });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('User role updated.');
    } catch {
      toast.error('Failed to update role.');
    } finally {
      setUpdating(null);
    }
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
    setUpdating(userId + '-status');
    try {
      await api.put(`/admin/users/${userId}`, { status: newStatus });
      setUsers((prev) => prev.map((u) => u._id === userId ? { ...u, status: newStatus } : u));
      toast.success(`User ${newStatus === 'active' ? 'activated' : 'deactivated'}.`);
    } catch {
      toast.error('Failed to update user status.');
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="dashboard-layout" style={{ paddingTop: 'var(--navbar-height)' }}>
      <Sidebar />
      <main className="dashboard-content">
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800 }}>Manage Users</h1>
          <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginTop: '2px' }}>{total} registered users</p>
        </div>

        {/* Filters */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <FaSearch size={13} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--dark-gray)' }} />
            <input type="text" className="form-control" style={{ paddingLeft: '36px' }} placeholder="Search by name or email..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
          </div>
          <select className="form-control form-select" style={{ width: 'auto' }} value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setPage(1); }}>
            <option value="">All Roles</option>
            {roles.map((r) => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>)}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading users..." />
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaUsers /></div>
            <h3>No users found</h3>
            <p>Try different search criteria.</p>
          </div>
        ) : (
          <>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px', flexShrink: 0 }}>
                            {user.name?.charAt(0)?.toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: '13px' }}>{user.name}</div>
                            {user.companyName && <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{user.companyName}</div>}
                          </div>
                        </div>
                      </td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{user.email}</td>
                      <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{user.phone || '—'}</td>
                      <td>
                        <select
                          className="form-control form-select"
                          style={{ fontSize: '12px', padding: '5px 28px 5px 8px', width: 'auto', textTransform: 'capitalize' }}
                          value={user.role}
                          onChange={(e) => handleRoleChange(user._id, e.target.value)}
                          disabled={updating === user._id + '-role'}
                        >
                          {roles.map((r) => <option key={r} value={r} style={{ textTransform: 'capitalize' }}>{r}</option>)}
                        </select>
                      </td>
                      <td style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                        {new Date(user.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                      </td>
                      <td>
                        <span className={`badge ${user.status === 'active' || !user.status ? 'badge-success' : 'badge-danger'}`}>
                          {user.status || 'active'}
                        </span>
                      </td>
                      <td>
                        <button
                          onClick={() => handleToggleStatus(user._id, user.status || 'active')}
                          disabled={updating === user._id + '-status'}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '22px', color: user.status === 'inactive' ? 'var(--mid-gray)' : 'var(--accent)', display: 'flex', alignItems: 'center' }}
                          title={user.status === 'inactive' ? 'Activate user' : 'Deactivate user'}
                        >
                          {updating === user._id + '-status' ? (
                            <span className="spinner spinner-sm" />
                          ) : user.status === 'inactive' ? (
                            <FaToggleOff />
                          ) : (
                            <FaToggleOn />
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="pagination">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                ))}
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default ManageUsers;
