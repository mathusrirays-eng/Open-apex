import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { PageLoader } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiEye, FiUser } from 'react-icons/fi';

export default function PatientRecordsPage() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleting, setDeleting] = useState(null);
  const navigate = useNavigate();

  const load = async (q = '') => {
    try {
      const res = await api.get(`/patients?search=${q}`);
      setPatients(res.data.patients || []);
    } catch { toast.error('Failed to load patients'); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    const t = setTimeout(() => load(e.target.value), 400);
    return () => clearTimeout(t);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this patient and all associated records?')) return;
    setDeleting(id);
    try {
      await api.delete(`/patients/${id}`);
      setPatients(p => p.filter(x => x._id !== id));
      toast.success('Patient deleted');
    } catch { toast.error('Failed to delete patient'); }
    finally { setDeleting(null); }
  };

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-title">Patient Records</h1>
            <p className="page-subtitle">{patients.length} patients registered</p>
          </div>
          <Link to="/patients/new" className="btn-primary flex items-center gap-2 self-start">
            <FiPlus className="w-4 h-4" /> New Patient
          </Link>
        </div>

        {/* Search */}
        <div className="card mb-6">
          <div className="relative">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={search} onChange={handleSearch}
              placeholder="Search by name, complaint, diagnosis..."
              className="input-field pl-11" />
          </div>
        </div>

        {/* Table */}
        <div className="card p-0 overflow-hidden">
          {patients.length === 0 ? (
            <div className="text-center py-16 px-4">
              <FiUser className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No patients found</p>
              <p className="text-gray-400 text-sm mt-1">
                {search ? `No results for "${search}"` : 'Add your first patient to get started'}
              </p>
              {!search && (
                <Link to="/patients/new" className="btn-primary inline-flex items-center gap-2 mt-4">
                  <FiPlus className="w-4 h-4" /> Add Patient
                </Link>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-100">
                  <tr>
                    <th className="table-header">Patient</th>
                    <th className="table-header">Age</th>
                    <th className="table-header hidden md:table-cell">Gender</th>
                    <th className="table-header hidden lg:table-cell">Chief Complaint</th>
                    <th className="table-header hidden md:table-cell">Registered</th>
                    <th className="table-header text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {patients.map((p) => (
                    <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                      <td className="table-cell">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                            {p.patientName?.[0]?.toUpperCase()}
                          </div>
                          <span className="font-semibold text-gray-800">{p.patientName}</span>
                        </div>
                      </td>
                      <td className="table-cell">{p.age}</td>
                      <td className="table-cell hidden md:table-cell">{p.gender}</td>
                      <td className="table-cell hidden lg:table-cell">
                        <span className="truncate block max-w-xs text-gray-500">{p.chiefComplaint || '—'}</span>
                      </td>
                      <td className="table-cell hidden md:table-cell text-gray-400">
                        {new Date(p.createdAt).toLocaleDateString()}
                      </td>
                      <td className="table-cell">
                        <div className="flex items-center gap-1 justify-end">
                          <Link to={`/patients/${p._id}`}
                            className="p-2 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors" title="View">
                            <FiEye className="w-4 h-4" />
                          </Link>
                          <Link to={`/patients/${p._id}/edit`}
                            className="p-2 text-gray-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors" title="Edit">
                            <FiEdit2 className="w-4 h-4" />
                          </Link>
                          <button onClick={() => handleDelete(p._id)}
                            disabled={deleting === p._id}
                            className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Delete">
                            <FiTrash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
