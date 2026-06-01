import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiUsers, FiShield, FiTrash2, FiActivity } from 'react-icons/fi';

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({});

  useEffect(() => {
    Promise.all([
      api.get('/admin/users'),
      api.get('/admin/logs'),
      api.get('/dashboard/stats'),
    ]).then(([u, l, s]) => {
      setUsers(u.data.users || []);
      setLogs(l.data.logs || []);
      setStats(s.data);
    }).catch(() => toast.error('Failed to load admin data'))
      .finally(() => setLoading(false));
  }, []);

  const handleDeleteUser = async (id) => {
    if (!confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(u => u.filter(x => x._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}`, { role });
      setUsers(u => u.map(x => x._id === id ? { ...x, role } : x));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
  };

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="page-header">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
              <FiShield className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <h1 className="page-title mb-0">Admin Dashboard</h1>
              <p className="page-subtitle">User management and system monitoring</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            ['Total Users', stats.totalUsers || users.length, 'text-primary-600'],
            ['Total Patients', stats.totalPatients || 0, 'text-teal-600'],
            ['Total Cases', stats.totalCases || 0, 'text-purple-600'],
            ['Audit Logs', logs.length, 'text-amber-600'],
          ].map(([label, val, tc]) => (
            <div key={label} className="stat-card text-center">
              <p className={`text-3xl font-bold font-heading ${tc} mb-1`}>{val}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        {/* Users Table */}
        <div className="card mb-6 p-0 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2">
            <FiUsers className="w-5 h-5 text-primary-600" />
            <h2 className="font-bold text-gray-900 font-heading">User Management</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  <th className="table-header">User</th>
                  <th className="table-header hidden md:table-cell">Email</th>
                  <th className="table-header">Role</th>
                  <th className="table-header hidden sm:table-cell">Joined</th>
                  <th className="table-header text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map(u => (
                  <tr key={u._id} className="hover:bg-gray-50">
                    <td className="table-cell">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center text-white text-xs font-bold">
                          {u.name?.[0]?.toUpperCase()}
                        </div>
                        <span className="font-semibold text-sm text-gray-800">{u.name}</span>
                      </div>
                    </td>
                    <td className="table-cell hidden md:table-cell text-gray-500">{u.email}</td>
                    <td className="table-cell">
                      <select value={u.role} onChange={e => handleRoleChange(u._id, e.target.value)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white focus:outline-none focus:border-primary-400">
                        <option value="doctor">Doctor</option>
                        <option value="admin">Admin</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    </td>
                    <td className="table-cell hidden sm:table-cell text-gray-400 text-xs">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td className="table-cell text-right">
                      <button onClick={() => handleDeleteUser(u._id)}
                        className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Audit Logs */}
        <div className="card p-0 overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center gap-2">
            <FiActivity className="w-5 h-5 text-teal-600" />
            <h2 className="font-bold text-gray-900 font-heading">Audit Logs</h2>
          </div>
          {logs.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <FiActivity className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No audit logs yet</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-50 max-h-96 overflow-y-auto scrollbar-thin">
              {logs.map((log, i) => (
                <div key={i} className="flex items-center gap-3 px-5 py-3 hover:bg-gray-50">
                  <div className="w-2 h-2 bg-primary-400 rounded-full flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{log.action}</p>
                    <p className="text-xs text-gray-400">{log.user}</p>
                  </div>
                  <span className="text-xs text-gray-400 flex-shrink-0">
                    {new Date(log.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
