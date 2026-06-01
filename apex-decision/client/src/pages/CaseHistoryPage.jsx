import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiSearch, FiFilter, FiFolder, FiCalendar } from 'react-icons/fi';

const treatmentColors = {
  'Regenerative Endodontics': 'bg-teal-100 text-teal-800',
  'Apexification': 'bg-blue-100 text-blue-800',
  'Root Canal Treatment': 'bg-purple-100 text-purple-800',
  'Follow-Up Monitoring': 'bg-green-100 text-green-800',
  'Specialist Referral': 'bg-orange-100 text-orange-800',
};

export default function CaseHistoryPage() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterTreatment, setFilterTreatment] = useState('');

  useEffect(() => {
    api.get('/cases').then(r => {
      setCases(r.data.cases || []);
    }).catch(() => toast.error('Failed to load cases')).finally(() => setLoading(false));
  }, []);

  const filtered = cases.filter(c => {
    const matchSearch = !search || 
      c.recommendedTreatment?.toLowerCase().includes(search.toLowerCase()) ||
      c.diagnosis?.toLowerCase().includes(search.toLowerCase()) ||
      c.pulpStatus?.toLowerCase().includes(search.toLowerCase());
    const matchTreatment = !filterTreatment || c.recommendedTreatment === filterTreatment;
    return matchSearch && matchTreatment;
  });

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="page-header">
          <h1 className="page-title">Case History</h1>
          <p className="page-subtitle">{cases.length} total cases recorded</p>
        </div>

        {/* Filters */}
        <div className="card mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search cases..." className="input-field pl-11" />
          </div>
          <div className="relative sm:w-64">
            <FiFilter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <select value={filterTreatment} onChange={e => setFilterTreatment(e.target.value)} className="input-field pl-11">
              <option value="">All Treatments</option>
              {Object.keys(treatmentColors).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>

        {/* Cases Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <FiFolder className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 font-medium">No cases found</p>
            <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((c, i) => (
              <div key={c._id} className="card hover:shadow-medical transition-shadow duration-300">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
                      <FiFolder className="w-4 h-4 text-primary-600" />
                    </div>
                    <span className="text-xs font-mono text-gray-400">#{c._id?.slice(-6)}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-gray-400">
                    <FiCalendar className="w-3 h-3" />
                    {new Date(c.createdAt).toLocaleDateString()}
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-1">Treatment</p>
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold ${treatmentColors[c.recommendedTreatment] || 'bg-gray-100 text-gray-800'}`}>
                      {c.recommendedTreatment}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">Pulp</p>
                      <p className="text-sm font-medium text-gray-700">{c.pulpStatus || '—'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">Confidence</p>
                      <p className={`text-sm font-bold ${c.confidenceScore >= 85 ? 'text-green-600' : c.confidenceScore >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                        {c.confidenceScore}%
                      </p>
                    </div>
                  </div>

                  {c.diagnosis && (
                    <div>
                      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">Diagnosis</p>
                      <p className="text-xs text-gray-600 line-clamp-2">{c.diagnosis}</p>
                    </div>
                  )}

                  {c.symptoms?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {c.symptoms.slice(0, 3).map(s => (
                        <span key={s} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{s}</span>
                      ))}
                      {c.symptoms.length > 3 && (
                        <span className="text-xs text-gray-400">+{c.symptoms.length - 3} more</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
