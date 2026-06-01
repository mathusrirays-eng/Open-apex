import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { PageLoader } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import { FiFileText, FiDownload, FiPrinter } from 'react-icons/fi';

export default function ReportsPage() {
  const [cases, setCases] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    Promise.all([api.get('/cases'), api.get('/patients?limit=100')])
      .then(([c, p]) => { setCases(c.data.cases || []); setPatients(p.data.patients || []); })
      .catch(() => toast.error('Failed to load data'))
      .finally(() => setLoading(false));
  }, []);

  const exportCSV = () => {
    const headers = ['Case ID', 'Treatment', 'Pulp Status', 'Confidence', 'Periapical Lesion', 'Date'];
    const rows = cases.map(c => [
      c._id?.slice(-8), c.recommendedTreatment, c.pulpStatus,
      c.confidenceScore + '%', c.periapicalLesion ? 'Yes' : 'No',
      new Date(c.createdAt).toLocaleDateString()
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'openapex_cases.csv'; a.click();
    toast.success('CSV exported!');
  };

  const printReport = () => window.print();

  const generatePDF = async () => {
    setGenerating(true);
    try {
      const { default: jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF();
      doc.setFontSize(18);
      doc.setTextColor(3, 105, 161);
      doc.text('OpenApex AI — Case Report', 14, 22);
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
      doc.text(`Total Cases: ${cases.length} | Total Patients: ${patients.length}`, 14, 36);

      const treatmentCounts = cases.reduce((acc, c) => {
        acc[c.recommendedTreatment] = (acc[c.recommendedTreatment] || 0) + 1; return acc;
      }, {});
      doc.setFontSize(13); doc.setTextColor(30);
      doc.text('Treatment Summary', 14, 50);
      autoTable(doc, {
        startY: 54,
        head: [['Treatment', 'Count', 'Percentage']],
        body: Object.entries(treatmentCounts).map(([t, n]) => [t, n, ((n / cases.length) * 100).toFixed(1) + '%']),
        styles: { fontSize: 9 }, headStyles: { fillColor: [3, 105, 161] },
      });

      doc.setFontSize(13); doc.setTextColor(30);
      doc.text('Case Details', 14, doc.lastAutoTable.finalY + 14);
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 18,
        head: [['Case ID', 'Treatment', 'Pulp', 'Confidence', 'Date']],
        body: cases.map(c => [c._id?.slice(-8), c.recommendedTreatment, c.pulpStatus, c.confidenceScore + '%', new Date(c.createdAt).toLocaleDateString()]),
        styles: { fontSize: 8 }, headStyles: { fillColor: [13, 148, 136] },
      });

      doc.save('openapex_report.pdf');
      toast.success('PDF generated!');
    } catch (e) {
      toast.error('PDF generation failed');
    } finally { setGenerating(false); }
  };

  if (loading) return <Layout><PageLoader /></Layout>;

  const treatmentCounts = cases.reduce((acc, c) => {
    acc[c.recommendedTreatment] = (acc[c.recommendedTreatment] || 0) + 1; return acc;
  }, {});
  const avgConfidence = cases.length ? Math.round(cases.reduce((s, c) => s + (c.confidenceScore || 0), 0) / cases.length) : 0;

  return (
    <Layout>
      <div className="animate-slide-up">
        <div className="page-header flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="page-title">Reports</h1>
            <p className="page-subtitle">Generate and export clinical reports</p>
          </div>
          <div className="flex gap-3 flex-wrap no-print">
            <button onClick={exportCSV} className="btn-secondary flex items-center gap-2 text-sm">
              <FiDownload className="w-4 h-4" /> Export CSV
            </button>
            <button onClick={printReport} className="btn-secondary flex items-center gap-2 text-sm">
              <FiPrinter className="w-4 h-4" /> Print
            </button>
            <button onClick={generatePDF} disabled={generating} className="btn-primary flex items-center gap-2 text-sm">
              <FiFileText className="w-4 h-4" /> {generating ? 'Generating...' : 'Download PDF'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            ['Total Cases', cases.length, 'text-primary-600', 'bg-primary-50'],
            ['Total Patients', patients.length, 'text-teal-600', 'bg-teal-50'],
            ['Avg Confidence', avgConfidence + '%', 'text-green-600', 'bg-green-50'],
            ['Treatment Types', Object.keys(treatmentCounts).length, 'text-purple-600', 'bg-purple-50'],
          ].map(([label, val, tc, bg]) => (
            <div key={label} className="stat-card text-center">
              <p className={`text-3xl font-bold font-heading ${tc} mb-1`}>{val}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="card">
            <h2 className="section-title">Treatment Distribution</h2>
            {Object.entries(treatmentCounts).length === 0 ? (
              <p className="text-gray-400 text-sm">No data available</p>
            ) : (
              <div className="space-y-3">
                {Object.entries(treatmentCounts).sort((a, b) => b[1] - a[1]).map(([t, n]) => (
                  <div key={t}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-gray-700 truncate pr-2">{t}</span>
                      <span className="font-bold text-gray-900 flex-shrink-0">{n} ({Math.round((n / cases.length) * 100)}%)</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-primary-500 to-teal-500 rounded-full" style={{ width: `${(n / cases.length) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h2 className="section-title">Recent Cases</h2>
            {cases.length === 0 ? <p className="text-gray-400 text-sm">No cases yet</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-2 text-xs text-gray-400 font-bold uppercase tracking-wide">ID</th>
                      <th className="text-left py-2 text-xs text-gray-400 font-bold uppercase tracking-wide">Treatment</th>
                      <th className="text-left py-2 text-xs text-gray-400 font-bold uppercase tracking-wide">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {cases.slice(0, 8).map(c => (
                      <tr key={c._id}>
                        <td className="py-2 font-mono text-xs text-gray-500">{c._id?.slice(-6)}</td>
                        <td className="py-2 text-gray-700 truncate max-w-[140px]">{c.recommendedTreatment}</td>
                        <td className="py-2 font-bold text-green-600">{c.confidenceScore}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
