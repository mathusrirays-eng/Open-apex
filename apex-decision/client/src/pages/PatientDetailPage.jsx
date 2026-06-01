import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { PageLoader, Spinner } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiEdit2, FiTrash2, FiArrowLeft, FiActivity, FiCalendar, FiUser } from 'react-icons/fi';

export default function PatientDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [p, c] = await Promise.all([
          api.get(`/patients/${id}`),
          api.get(`/cases?patientId=${id}`),
        ]);
        setPatient(p.data);
        setForm(p.data);
        setCases(c.data.cases || []);
      } catch { toast.error('Failed to load patient'); navigate('/patients'); }
      finally { setLoading(false); }
    };
    load();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/patients/${id}`, form);
      setPatient(res.data);
      setEditing(false);
      toast.success('Patient updated');
    } catch { toast.error('Failed to update'); }
    finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this patient?')) return;
    try {
      await api.delete(`/patients/${id}`);
      toast.success('Patient deleted');
      navigate('/patients');
    } catch { toast.error('Failed to delete'); }
  };

  if (loading) return <Layout><PageLoader /></Layout>;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate(-1)} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="page-title mb-0">{patient?.patientName}</h1>
            <p className="page-subtitle">{patient?.age} years • {patient?.gender}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setEditing(!editing)}
              className="p-2 text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-xl transition-colors">
              <FiEdit2 className="w-4 h-4" />
            </button>
            <button onClick={handleDelete}
              className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-xl transition-colors">
              <FiTrash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="card mb-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-teal-400 flex items-center justify-center text-white text-xl font-bold">
              {patient?.patientName?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="font-bold text-gray-900 font-heading">{patient?.patientName}</p>
              <p className="text-sm text-gray-500">Patient ID: {patient?.patientId || patient?._id?.slice(-8)}</p>
            </div>
          </div>

          {editing ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Name</label>
                  <input className="input-field" value={form.patientName || ''} onChange={e => setForm(f => ({...f, patientName: e.target.value}))} />
                </div>
                <div>
                  <label className="label">Age</label>
                  <input type="number" className="input-field" value={form.age || ''} onChange={e => setForm(f => ({...f, age: e.target.value}))} />
                </div>
                <div>
                  <label className="label">Gender</label>
                  <select className="input-field" value={form.gender || ''} onChange={e => setForm(f => ({...f, gender: e.target.value}))}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="label">Diagnosis</label>
                  <input className="input-field" value={form.diagnosis || ''} onChange={e => setForm(f => ({...f, diagnosis: e.target.value}))} />
                </div>
              </div>
              <div>
                <label className="label">Chief Complaint</label>
                <textarea className="input-field resize-none" rows={2} value={form.chiefComplaint || ''} onChange={e => setForm(f => ({...f, chiefComplaint: e.target.value}))} />
              </div>
              <div className="flex gap-3">
                <button onClick={handleSave} disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <Spinner size="sm" color="white" /> : null} Save
                </button>
                <button onClick={() => { setEditing(false); setForm(patient); }} className="btn-secondary">Cancel</button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                ['Chief Complaint', patient?.chiefComplaint],
                ['Diagnosis', patient?.diagnosis],
                ['Treatment Decision', patient?.treatmentDecision],
                ['Registered', new Date(patient?.createdAt).toLocaleDateString()],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">{label}</p>
                  <p className="text-gray-700 font-medium">{value || '—'}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Cases */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title mb-0">Associated Cases</h2>
            <Link to="/assessment" className="btn-primary text-sm py-2 px-4 flex items-center gap-2">
              <FiActivity className="w-3 h-3" /> New Assessment
            </Link>
          </div>
          {cases.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <FiActivity className="w-10 h-10 mx-auto mb-2 opacity-40" />
              <p className="text-sm">No cases for this patient yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {cases.map((c) => (
                <div key={c._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                  <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
                    <FiActivity className="w-4 h-4 text-primary-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-800">{c.recommendedTreatment}</p>
                    <p className="text-xs text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="text-xs font-semibold text-green-600 bg-green-50 px-2 py-0.5 rounded-full">
                    {c.confidenceScore}%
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
