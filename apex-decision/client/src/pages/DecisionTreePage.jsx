import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { FiArrowRight, FiArrowLeft, FiCpu } from 'react-icons/fi';

const outcomeColors = {
  'Regenerative Endodontics': { bg: 'bg-teal-50', border: 'border-teal-400', text: 'text-teal-800', badge: 'bg-teal-500' },
  'Apexification': { bg: 'bg-blue-50', border: 'border-blue-400', text: 'text-blue-800', badge: 'bg-blue-500' },
  'Root Canal Treatment': { bg: 'bg-purple-50', border: 'border-purple-400', text: 'text-purple-800', badge: 'bg-purple-500' },
  'Follow-Up Monitoring': { bg: 'bg-green-50', border: 'border-green-400', text: 'text-green-800', badge: 'bg-green-500' },
  'Specialist Referral': { bg: 'bg-orange-50', border: 'border-orange-400', text: 'text-orange-800', badge: 'bg-orange-500' },
};

export default function DecisionTreePage() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [form, setForm] = useState(null);

  useEffect(() => {
    const r = sessionStorage.getItem('assessment_result');
    const f = sessionStorage.getItem('assessment_form');
    if (!r) { navigate('/assessment'); return; }
    setResult(JSON.parse(r));
    if (f) setForm(JSON.parse(f));
  }, []);

  if (!result) return null;

  const colors = outcomeColors[result.outcome] || outcomeColors['Follow-Up Monitoring'];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto animate-slide-up">
        <div className="page-header flex items-center justify-between">
          <div>
            <h1 className="page-title">Decision Tree Analysis</h1>
            <p className="page-subtitle">Visual pathway of clinical reasoning</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => navigate('/assessment')} className="btn-secondary flex items-center gap-2 text-sm">
              <FiArrowLeft className="w-4 h-4" /> Reassess
            </button>
            <button onClick={() => navigate('/ai-recommendation')} className="btn-primary flex items-center gap-2 text-sm">
              AI Report <FiArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Outcome Badge */}
        <div className={`card ${colors.bg} border-2 ${colors.border} mb-8`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl ${colors.badge} flex items-center justify-center flex-shrink-0 shadow`}>
              <FiCpu className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <p className={`text-xs font-bold uppercase tracking-wider ${colors.text} opacity-70 mb-1`}>Recommended Treatment</p>
              <p className={`text-2xl font-bold font-heading ${colors.text}`}>{result.outcome}</p>
              <p className="text-gray-600 text-sm mt-1">{result.rationale}</p>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold font-heading ${colors.text}`}>{result.confidence}%</div>
              <p className="text-xs text-gray-500">Confidence</p>
            </div>
          </div>
        </div>

        {/* Visual Decision Path */}
        <div className="card mb-8">
          <h2 className="section-title">Clinical Decision Pathway</h2>
          <p className="text-sm text-gray-500 mb-6">The AI traversed the following decision nodes to reach the recommendation:</p>

          <div className="relative">
            {result.path?.map((node, i) => (
              <div key={i} className="flex items-start gap-4 mb-0">
                {/* Connector Line */}
                <div className="flex flex-col items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${
                    node.type === 'outcome'
                      ? `${colors.badge} text-white`
                      : 'bg-primary-600 text-white'
                  }`}>
                    {node.type === 'outcome' ? '✓' : i + 1}
                  </div>
                  {i < result.path.length - 1 && (
                    <div className="w-0.5 h-8 bg-gradient-to-b from-primary-300 to-primary-100 mt-1"></div>
                  )}
                </div>

                <div className={`flex-1 pb-6 ${i < result.path.length - 1 ? '' : ''}`}>
                  <div className={`rounded-xl p-4 border ${
                    node.type === 'outcome'
                      ? `${colors.bg} ${colors.border}`
                      : 'bg-gray-50 border-gray-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs font-bold uppercase tracking-wider ${
                        node.type === 'outcome' ? colors.text : 'text-primary-600'
                      }`}>
                        {node.type === 'outcome' ? 'Final Decision' : `Decision Node ${i + 1}`}
                      </span>
                    </div>
                    <p className={`font-semibold text-sm ${node.type === 'outcome' ? colors.text : 'text-gray-800'}`}>
                      {node.label}
                    </p>
                    {node.field && node.type !== 'outcome' && (
                      <p className="text-xs text-gray-400 mt-1">
                        Field: <span className="font-mono text-gray-600">{node.field}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Full Decision Tree Overview */}
        <div className="card">
          <h2 className="section-title">Complete Decision Tree Overview</h2>
          <p className="text-sm text-gray-500 mb-6">All possible treatment pathways based on the standardized open apex management protocol.</p>

          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Root Node */}
              <div className="flex justify-center mb-4">
                <div className="bg-primary-700 text-white px-5 py-3 rounded-xl text-sm font-semibold text-center max-w-xs shadow">
                  Open Apex Case Assessment
                </div>
              </div>

              {/* Level 1 */}
              <div className="flex justify-center gap-4 mb-4 relative">
                <div className="absolute top-0 left-1/2 -translate-x-px h-4 w-0.5 bg-gray-300 -translate-y-4"></div>
                <div className="w-0.5 bg-gray-300 absolute top-0 left-1/4 right-1/4 h-0"></div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                {/* Vital Branch */}
                <div>
                  <div className="bg-green-100 border border-green-300 rounded-xl px-4 py-3 text-center text-sm font-semibold text-green-800 mb-3">
                    🟢 Vital Pulp
                  </div>
                  <div className="space-y-2 pl-4 border-l-2 border-green-200">
                    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700">
                      <strong>Trauma + Lesion + Immature</strong> → Regenerative
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700">
                      <strong>Trauma + No Lesion</strong> → Follow-Up
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700">
                      <strong>No Trauma + Age &lt;18</strong> → Follow-Up
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700">
                      <strong>No Trauma + Adult</strong> → Referral
                    </div>
                  </div>
                </div>

                {/* Non-Vital Branch */}
                <div>
                  <div className="bg-red-100 border border-red-300 rounded-xl px-4 py-3 text-center text-sm font-semibold text-red-800 mb-3">
                    🔴 Non-Vital Pulp
                  </div>
                  <div className="space-y-2 pl-4 border-l-2 border-red-200">
                    <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
                      <strong>Infected + Immature + Healthy</strong> → Regenerative
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
                      <strong>Infected + Immature + Compromised</strong> → Referral
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
                      <strong>Infected + Blunderbuss Apex</strong> → Apexification
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
                      <strong>Infected + Near-Complete Root</strong> → RCT
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
                      <strong>No Infection + Lesion + Immature</strong> → Regenerative
                    </div>
                    <div className="bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-xs text-red-700">
                      <strong>No Infection + No Lesion</strong> → Follow-Up
                    </div>
                  </div>
                </div>
              </div>

              {/* Outcome Legend */}
              <div className="mt-6 pt-5 border-t border-gray-100">
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Treatment Outcome Legend</p>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(outcomeColors).map(([label, c]) => (
                    <span key={label} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${c.bg} ${c.text} border ${c.border}`}>
                      <span className={`w-2 h-2 rounded-full ${c.badge}`}></span>
                      {label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <button onClick={() => navigate('/ai-recommendation')} className="btn-primary flex items-center gap-2">
            View AI Recommendation <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Layout>
  );
}
