import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { OUTCOMES } from '../utils/decisionTree';
import { FiArrowLeft, FiFileText, FiCheckCircle, FiAlertCircle, FiClock, FiRepeat } from 'react-icons/fi';

const urgencyConfig = {
  urgent: { label: 'Urgent — Within 24-48 hours', color: 'text-red-600', bg: 'bg-red-50', icon: FiAlertCircle },
  'semi-urgent': { label: 'Semi-Urgent — Within 1-2 weeks', color: 'text-amber-600', bg: 'bg-amber-50', icon: FiClock },
  routine: { label: 'Routine — Schedule at next visit', color: 'text-green-600', bg: 'bg-green-50', icon: FiCheckCircle },
};

const outcomeColors = {
  'Regenerative Endodontics': { gradient: 'from-teal-500 to-teal-700', light: 'bg-teal-50', text: 'text-teal-800', border: 'border-teal-200' },
  'Apexification': { gradient: 'from-blue-500 to-blue-700', light: 'bg-blue-50', text: 'text-blue-800', border: 'border-blue-200' },
  'Root Canal Treatment': { gradient: 'from-purple-500 to-purple-700', light: 'bg-purple-50', text: 'text-purple-800', border: 'border-purple-200' },
  'Follow-Up Monitoring': { gradient: 'from-green-500 to-green-700', light: 'bg-green-50', text: 'text-green-800', border: 'border-green-200' },
  'Specialist Referral': { gradient: 'from-orange-500 to-orange-700', light: 'bg-orange-50', text: 'text-orange-800', border: 'border-orange-200' },
};

export default function AIRecommendationPage() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);

  useEffect(() => {
    const r = sessionStorage.getItem('assessment_result');
    if (!r) { navigate('/assessment'); return; }
    setResult(JSON.parse(r));
  }, []);

  if (!result) return null;

  const details = result.details || OUTCOMES[result.outcome];
  const colors = outcomeColors[result.outcome] || outcomeColors['Follow-Up Monitoring'];
  const urgency = urgencyConfig[result.urgency] || urgencyConfig.routine;
  const UrgencyIcon = urgency.icon;

  const confColor = result.confidence >= 85 ? 'text-green-600' : result.confidence >= 70 ? 'text-amber-600' : 'text-red-600';
  const confBg = result.confidence >= 85 ? 'bg-green-500' : result.confidence >= 70 ? 'bg-amber-500' : 'bg-red-500';

  return (
    <Layout>
      <div className="max-w-3xl mx-auto animate-slide-up">
        <div className="page-header flex items-center justify-between">
          <div>
            <h1 className="page-title">AI Recommendation</h1>
            <p className="page-subtitle">Evidence-based treatment recommendation with clinical rationale</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/decision-tree')} className="btn-secondary flex items-center gap-2 text-sm">
              <FiArrowLeft className="w-4 h-4" /> Decision Tree
            </button>
          </div>
        </div>

        {/* Hero Recommendation Card */}
        <div className={`rounded-2xl bg-gradient-to-br ${colors.gradient} p-8 mb-6 text-white shadow-xl`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="text-white/60 text-sm font-semibold uppercase tracking-wider mb-2">AI Recommended Treatment</p>
              <h2 className="text-3xl font-bold font-heading mb-3">{result.outcome}</h2>
              <p className="text-white/80 text-sm leading-relaxed max-w-md">{result.rationale}</p>
            </div>
            <div className="text-center bg-white/10 rounded-2xl px-8 py-5 border border-white/20 flex-shrink-0">
              <div className={`text-5xl font-bold font-heading`}>{result.confidence}%</div>
              <p className="text-white/60 text-xs mt-1">Confidence Score</p>
            </div>
          </div>
        </div>

        {/* Confidence Meter */}
        <div className="card mb-6">
          <h3 className="section-title">Confidence Analysis</h3>
          <div className="flex items-center gap-4 mb-3">
            <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full ${confBg} rounded-full transition-all duration-1000`}
                style={{ width: `${result.confidence}%` }}
              ></div>
            </div>
            <span className={`text-lg font-bold font-heading ${confColor}`}>{result.confidence}%</span>
          </div>
          <p className="text-xs text-gray-400">
            {result.confidence >= 85
              ? 'High confidence — Strong clinical evidence supports this recommendation'
              : result.confidence >= 70
              ? 'Moderate confidence — Recommendation supported, clinical judgment advised'
              : 'Lower confidence — Multiple valid pathways exist; consult specialist'}
          </p>
          <div className="grid grid-cols-3 gap-3 mt-4">
            {[['Weak', '< 70%', 'bg-red-400'], ['Moderate', '70-84%', 'bg-amber-400'], ['Strong', '≥ 85%', 'bg-green-500']].map(([label, range, color]) => (
              <div key={label} className={`p-3 rounded-xl bg-gray-50 border ${result.confidence < 70 && label === 'Weak' ? 'border-red-200' : result.confidence >= 70 && result.confidence < 85 && label === 'Moderate' ? 'border-amber-200' : result.confidence >= 85 && label === 'Strong' ? 'border-green-200' : 'border-gray-100'} text-center`}>
                <div className={`w-3 h-3 ${color} rounded-full mx-auto mb-1`}></div>
                <p className="text-xs font-bold text-gray-700">{label}</p>
                <p className="text-xs text-gray-400">{range}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Urgency */}
        <div className={`card ${urgency.bg} border ${urgency.color.replace('text', 'border')?.replace('-600', '-200')} mb-6`}>
          <div className="flex items-center gap-3">
            <UrgencyIcon className={`w-6 h-6 ${urgency.color} flex-shrink-0`} />
            <div>
              <p className={`font-bold ${urgency.color}`}>{urgency.label}</p>
              <p className="text-sm text-gray-500 mt-0.5">
                Schedule patient accordingly and ensure appropriate pain management.
              </p>
            </div>
          </div>
        </div>

        {/* Treatment Protocol */}
        <div className="card mb-6">
          <h3 className="section-title">Clinical Protocol</h3>
          <p className="text-sm text-gray-600 mb-5">{details?.description}</p>
          <div className="space-y-3">
            {details?.steps?.map((step, i) => (
              <div key={i} className={`flex items-start gap-3 p-4 rounded-xl ${colors.light} border ${colors.border}`}>
                <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${colors.gradient} flex items-center justify-center flex-shrink-0 text-white text-xs font-bold shadow-sm`}>
                  {i + 1}
                </div>
                <p className={`text-sm font-medium ${colors.text}`}>{step}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="card bg-amber-50 border border-amber-200 mb-6">
          <div className="flex items-start gap-3">
            <FiAlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-800 text-sm mb-1">Clinical Disclaimer</p>
              <p className="text-amber-700 text-xs leading-relaxed">
                This AI recommendation is a decision support tool based on standardized protocols. 
                Final treatment decisions must be made by a qualified endodontist or dental clinician 
                based on complete clinical and radiographic examination, patient history, and professional judgment.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={() => navigate('/reports')} className="btn-primary flex items-center justify-center gap-2 flex-1 py-3.5">
            <FiFileText className="w-4 h-4" /> Generate Report
          </button>
          <button onClick={() => { sessionStorage.removeItem('assessment_form'); sessionStorage.removeItem('assessment_result'); navigate('/assessment'); }}
            className="btn-secondary flex items-center justify-center gap-2 flex-1 py-3.5">
            <FiRepeat className="w-4 h-4" /> New Assessment
          </button>
        </div>
      </div>
    </Layout>
  );
}
