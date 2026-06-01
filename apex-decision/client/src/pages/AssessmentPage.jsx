import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Spinner } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import { evaluateDecisionTree } from '../utils/decisionTree';
import { FiActivity, FiArrowRight, FiSave } from 'react-icons/fi';

const fields = [
  { section: 'Patient Information', items: [
    { key: 'patientId', label: 'Select Patient', type: 'patient-select' },
    { key: 'patientAge', label: 'Patient Age', type: 'number', placeholder: 'Years', note: 'Used for development stage assessment' },
  ]},
  { section: 'Vitality & Infection Status', items: [
    { key: 'vitalityStatus', label: 'Pulp Vitality Status', type: 'yesno', yesLabel: 'Vital', noLabel: 'Non-Vital' },
    { key: 'infectionPresence', label: 'Active Infection Present', type: 'yesno', yesLabel: 'Yes', noLabel: 'No' },
  ]},
  { section: 'Radiographic Findings', items: [
    { key: 'rootDevelopment', label: 'Root Development Stage', type: 'select', options: [
      { value: '', label: 'Select stage...' },
      { value: 'less_25', label: '< 25% complete (Stage 1)' },
      { value: 'less_50', label: '25-50% complete (Stage 2)' },
      { value: '50_75', label: '50-75% complete (Stage 3)' },
      { value: 'more_75', label: '> 75% complete (Stage 4)' },
    ]},
    { key: 'apicalDiameter', label: 'Apical Diameter', type: 'select', options: [
      { value: '', label: 'Select diameter...' },
      { value: 'narrow', label: 'Narrow (< 0.5mm)' },
      { value: 'moderate', label: 'Moderate (0.5-1mm)' },
      { value: 'wide', label: 'Wide (> 1mm)' },
      { value: 'blunderbuss', label: 'Blunderbuss (> 2mm)' },
    ]},
    { key: 'periapicalLesion', label: 'Periapical Lesion', type: 'yesno', yesLabel: 'Present', noLabel: 'Absent' },
  ]},
  { section: 'Clinical History', items: [
    { key: 'traumaHistory', label: 'History of Dental Trauma', type: 'yesno', yesLabel: 'Yes', noLabel: 'No' },
    { key: 'patientCompliance', label: 'Patient Compliance (expected)', type: 'yesno', yesLabel: 'Good', noLabel: 'Poor' },
    { key: 'medicallyCompromised', label: 'Medically Compromised Patient', type: 'yesno', yesLabel: 'Yes', noLabel: 'No' },
  ]},
  { section: 'Symptoms', items: [
    { key: 'symptoms', label: 'Presenting Symptoms', type: 'multicheck', options: [
      'Pain on biting', 'Spontaneous pain', 'Swelling', 'Sinus tract',
      'Discoloration', 'Mobility', 'Asymptomatic',
    ]},
  ]},
  { section: 'Additional Notes', items: [
    { key: 'clinicalNotes', label: 'Clinical Notes', type: 'textarea', placeholder: 'Any additional clinical observations...' },
  ]},
];

export default function AssessmentPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    patientId: '', patientAge: '', vitalityStatus: '', infectionPresence: '',
    rootDevelopment: '', apicalDiameter: '', periapicalLesion: '', traumaHistory: '',
    patientCompliance: '', medicallyCompromised: '', symptoms: [], clinicalNotes: ''
  });
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/patients?limit=100').then(r => setPatients(r.data.patients || [])).catch(() => {});
    // Load pre-filled data from session if coming back
    const saved = sessionStorage.getItem('assessment_form');
    if (saved) {
      try { setForm(JSON.parse(saved)); } catch {}
    }
  }, []);

  const handleYesNo = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleCheck = (key, val) => {
    setForm(f => {
      const arr = f[key] || [];
      return { ...f, [key]: arr.includes(val) ? arr.filter(x => x !== val) : [...arr, val] };
    });
  };

  const handleChange = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.vitalityStatus) { toast.error('Please complete the required fields'); return; }
    setLoading(true);
    try {
      // Run decision tree
      const result = evaluateDecisionTree(form);
      // Save to session for AI page
      sessionStorage.setItem('assessment_form', JSON.stringify(form));
      sessionStorage.setItem('assessment_result', JSON.stringify(result));
      // Save case to DB
      const caseData = {
        patientId: form.patientId || null,
        symptoms: form.symptoms,
        clinicalFindings: form.clinicalNotes,
        pulpStatus: form.vitalityStatus === 'yes' ? 'Vital' : 'Non-Vital',
        apexStatus: form.apicalDiameter,
        periapicalLesion: form.periapicalLesion === 'yes',
        traumaHistory: form.traumaHistory === 'yes',
        rootDevelopment: form.rootDevelopment,
        diagnosis: result.rationale,
        recommendedTreatment: result.outcome,
        confidenceScore: result.confidence,
        radiographicFindings: `Apical diameter: ${form.apicalDiameter}, Root development: ${form.rootDevelopment}`,
      };
      await api.post('/cases', caseData);
      toast.success('Assessment saved! Viewing analysis...');
      navigate('/decision-tree');
    } catch (err) {
      toast.error('Failed to save assessment');
    } finally {
      setLoading(false);
    }
  };

  const YesNo = ({ fieldKey, yesLabel = 'Yes', noLabel = 'No' }) => (
    <div className="flex gap-3">
      {[['yes', yesLabel, 'primary'], ['no', noLabel, 'gray']].map(([val, lbl, color]) => (
        <button key={val} type="button"
          onClick={() => handleYesNo(fieldKey, val)}
          className={`flex-1 py-2.5 px-4 rounded-xl border-2 font-semibold text-sm transition-all ${
            form[fieldKey] === val
              ? color === 'primary'
                ? 'bg-primary-600 border-primary-600 text-white shadow-sm'
                : 'bg-gray-700 border-gray-700 text-white shadow-sm'
              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
          }`}>
          {lbl}
        </button>
      ))}
    </div>
  );

  return (
    <Layout>
      <div className="max-w-2xl mx-auto animate-slide-up">
        <div className="page-header">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-primary-50 flex items-center justify-center">
              <FiActivity className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <h1 className="page-title mb-0">Open Apex Assessment</h1>
              <p className="page-subtitle">Complete clinical evaluation for AI analysis</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {fields.map((section) => (
            <div key={section.section} className="card">
              <h3 className="form-section-title text-base font-bold text-gray-700 mb-5 pb-3 border-b border-gray-100">
                {section.section}
              </h3>
              <div className="space-y-5">
                {section.items.map((field) => (
                  <div key={field.key}>
                    <label className="label">{field.label}</label>
                    {field.note && <p className="text-xs text-gray-400 mb-2">{field.note}</p>}

                    {field.type === 'patient-select' && (
                      <select value={form[field.key]} onChange={e => handleChange(field.key, e.target.value)} className="input-field">
                        <option value="">No patient selected (anonymous)</option>
                        {patients.map(p => (
                          <option key={p._id} value={p._id}>{p.patientName} — {p.age}y {p.gender}</option>
                        ))}
                      </select>
                    )}

                    {field.type === 'number' && (
                      <input type="number" value={form[field.key]} onChange={e => handleChange(field.key, e.target.value)}
                        placeholder={field.placeholder} className="input-field" min="1" max="120" />
                    )}

                    {field.type === 'yesno' && <YesNo fieldKey={field.key} yesLabel={field.yesLabel} noLabel={field.noLabel} />}

                    {field.type === 'select' && (
                      <select value={form[field.key]} onChange={e => handleChange(field.key, e.target.value)} className="input-field">
                        {field.options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                    )}

                    {field.type === 'multicheck' && (
                      <div className="flex flex-wrap gap-2">
                        {field.options.map(opt => (
                          <button key={opt} type="button"
                            onClick={() => handleCheck(field.key, opt)}
                            className={`px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${
                              form[field.key]?.includes(opt)
                                ? 'bg-primary-100 border-primary-400 text-primary-700'
                                : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                            }`}>
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}

                    {field.type === 'textarea' && (
                      <textarea value={form[field.key]} onChange={e => handleChange(field.key, e.target.value)}
                        placeholder={field.placeholder} rows={3} className="input-field resize-none" />
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="flex gap-3">
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3.5 text-base">
              {loading ? <><Spinner size="sm" color="white" /> Analyzing...</> : <><FiArrowRight className="w-4 h-4" /> Run AI Analysis</>}
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
