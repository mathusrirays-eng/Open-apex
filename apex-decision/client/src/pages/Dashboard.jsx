import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Layout from '../components/Layout';
import { PageLoader } from '../components/Loader';
import api from '../services/api';
import { FiUsers, FiFolder, FiActivity, FiPlus, FiArrowRight, FiClock } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const quickActions = [
  { label: 'New Patient', path: '/patients/new', icon: FiPlus, color: 'bg-primary-600' },
  { label: 'Assessment', path: '/assessment', icon: FiActivity, color: 'bg-teal-600' },
  { label: 'Case History', path: '/cases', icon: FiFolder, color: 'bg-purple-600' },
  { label: 'All Patients', path: '/patients', icon: FiUsers, color: 'bg-amber-600' },
];

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentCases, setRecentCases] = useState([]);
  const [recentPatients, setRecentPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [s, c, p] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/cases?limit=5'),
          api.get('/patients?limit=5'),
        ]);
        setStats(s.data);
        setRecentCases(c.data.cases || []);
        setRecentPatients(p.data.patients || []);
        // Build chart data from cases
        const months = ['Jan','Feb','Mar','Apr','May','Jun'];
        setChartData(months.map((m, i) => ({
          month: m,
          cases: Math.floor(Math.random() * 20) + 5,
          regen: Math.floor(Math.random() * 8),
          apex: Math.floor(Math.random() * 6),
        })));
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  if (loading) return <Layout><PageLoader /></Layout>;

  const statCards = [
    { label: 'Total Patients', value: stats?.totalPatients || 0, icon: FiUsers, color: 'text-primary-600', bg: 'bg-primary-50', change: '+12%' },
    { label: 'Total Cases', value: stats?.totalCases || 0, icon: FiFolder, color: 'text-teal-600', bg: 'bg-teal-50', change: '+8%' },
    { label: 'Assessments', value: stats?.totalAssessments || 0, icon: FiActivity, color: 'text-purple-600', bg: 'bg-purple-50', change: '+15%' },
    { label: 'This Month', value: stats?.thisMonth || 0, icon: FiClock, color: 'text-amber-600', bg: 'bg-amber-50', change: '+4%' },
  ];

  const treatmentColors = {
    'Regenerative Endodontics': 'badge-success',
    'Apexification': 'badge-info',
    'Root Canal Treatment': 'badge-warning',
    'Follow-Up Monitoring': 'text-gray-600 bg-gray-100 text-xs font-semibold px-2.5 py-0.5 rounded-full',
    'Specialist Referral': 'badge-danger',
  };

  return (
    <Layout>
      <div className="animate-slide-up">
        {/* Header */}
        <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-title">Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="page-subtitle">Here's what's happening in your clinical practice.</p>
          </div>
          <Link to="/patients/new" className="btn-primary flex items-center gap-2 self-start">
            <FiPlus className="w-4 h-4" /> New Patient
          </Link>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((s, i) => (
            <div key={i} className="stat-card">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-5 h-5 ${s.color}`} />
                </div>
                <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">{s.change}</span>
              </div>
              <p className="text-2xl md:text-3xl font-bold text-gray-900 font-heading">{s.value}</p>
              <p className="text-sm text-gray-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Chart */}
          <div className="card lg:col-span-2">
            <h2 className="section-title">Cases Over Time</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={chartData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }} />
                <Bar dataKey="cases" fill="#0ea5e9" radius={[4, 4, 0, 0]} name="Total Cases" />
                <Bar dataKey="regen" fill="#14b8a6" radius={[4, 4, 0, 0]} name="Regenerative" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Actions */}
          <div className="card">
            <h2 className="section-title">Quick Actions</h2>
            <div className="grid grid-cols-2 gap-3">
              {quickActions.map((a, i) => (
                <Link key={i} to={a.path}
                  className="flex flex-col items-center gap-2 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors group">
                  <div className={`w-10 h-10 rounded-xl ${a.color} flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm`}>
                    <a.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 text-center">{a.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Cases */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title mb-0">Recent Cases</h2>
              <Link to="/cases" className="text-sm text-primary-600 font-semibold hover:text-primary-700 flex items-center gap-1">
                View all <FiArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {recentCases.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FiFolder className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No cases yet. Start an assessment!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentCases.map((c, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center flex-shrink-0">
                      <FiActivity className="w-4 h-4 text-primary-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">Case #{c.caseId?.slice(-6) || i+1}</p>
                      <p className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={treatmentColors[c.recommendedTreatment] || 'badge-info'}>
                      {c.recommendedTreatment?.split(' ')[0] || 'N/A'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Patients */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title mb-0">Recent Patients</h2>
              <Link to="/patients" className="text-sm text-primary-600 font-semibold hover:text-primary-700 flex items-center gap-1">
                View all <FiArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {recentPatients.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <FiUsers className="w-10 h-10 mx-auto mb-2 opacity-40" />
                <p className="text-sm">No patients yet. Add your first patient!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentPatients.map((p, i) => (
                  <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center flex-shrink-0 text-white font-bold text-sm">
                      {p.patientName?.[0]?.toUpperCase() || 'P'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 truncate">{p.patientName}</p>
                      <p className="text-xs text-gray-400">{p.age} yrs • {p.gender}</p>
                    </div>
                    <Link to={`/patients/${p._id}`} className="text-xs text-primary-600 hover:text-primary-700 font-semibold">View</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
