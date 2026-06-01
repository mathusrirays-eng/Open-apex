import React from 'react';
import Layout from '../components/Layout';
import { FiInfo, FiTarget, FiCode, FiTrendingUp } from 'react-icons/fi';
import { GiTooth } from 'react-icons/gi';

export default function AboutPage() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto animate-slide-up">
        <div className="page-header">
          <h1 className="page-title">About This Project</h1>
          <p className="page-subtitle">Standardized Decision Tree on Management of Open Apex Cases</p>
        </div>

        {/* Hero */}
        <div className="rounded-2xl gradient-hero p-8 mb-6 text-white relative overflow-hidden">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full"></div>
          <div className="relative flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
              <GiTooth className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold font-heading mb-2">OpenApex AI</h2>
              <p className="text-white/70 text-sm leading-relaxed">
                An AI-based clinical decision support application implementing a standardized decision tree
                for the management of open apex (immature) teeth in endodontics. Built on evidence-based
                protocols from the American Association of Endodontists.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          {[
            { icon: FiTarget, label: 'Objectives', color: 'bg-primary-50 text-primary-600' },
            { icon: FiCode, label: 'Methodology', color: 'bg-teal-50 text-teal-600' },
            { icon: FiTrendingUp, label: 'Future Scope', color: 'bg-purple-50 text-purple-600' },
          ].map((item, i) => (
            <div key={i} className="card text-center">
              <div className={`w-10 h-10 rounded-xl ${item.color} flex items-center justify-center mx-auto mb-3`}>
                <item.icon className="w-5 h-5" />
              </div>
              <p className="font-bold text-gray-800">{item.label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-6">
          <div className="card">
            <h2 className="text-lg font-bold font-heading text-gray-900 mb-4 flex items-center gap-2">
              <FiTarget className="w-5 h-5 text-primary-600" /> Project Objectives
            </h2>
            <ul className="space-y-3">
              {[
                'Standardize clinical decision-making for open apex (immature tooth) management',
                'Implement evidence-based AAE protocols in an accessible digital tool',
                'Reduce variability in treatment decisions across clinicians',
                'Provide visual decision tree pathways for education and documentation',
                'Enable comprehensive case tracking and reporting for audit purposes',
                'Support regenerative endodontic procedure selection with AI confidence scoring',
              ].map((obj, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                  <div className="w-5 h-5 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
                  </div>
                  {obj}
                </li>
              ))}
            </ul>
          </div>

          <div className="card">
            <h2 className="text-lg font-bold font-heading text-gray-900 mb-4 flex items-center gap-2">
              <FiCode className="w-5 h-5 text-teal-600" /> Methodology
            </h2>
            <div className="space-y-4 text-sm text-gray-600">
              <p><strong className="text-gray-800">Decision Tree Logic:</strong> The clinical decision tree is implemented as a recursive branching algorithm with 8 input variables: patient age, vitality status, infection presence, root development stage, apical diameter, periapical lesion status, trauma history, and medical status.</p>
              <p><strong className="text-gray-800">AI Engine:</strong> A rule-based expert system implementing the AAE 2016 clinical guidelines. Each pathway has an associated confidence score derived from literature evidence levels.</p>
              <p><strong className="text-gray-800">Tech Stack:</strong> React.js frontend with Tailwind CSS, Node.js/Express API backend, MongoDB database, JWT authentication, and jsPDF for report generation.</p>
              <p><strong className="text-gray-800">Validation:</strong> Decision tree logic validated against published case series and AAE clinical position statements.</p>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-bold font-heading text-gray-900 mb-4 flex items-center gap-2">
              <FiTrendingUp className="w-5 h-5 text-purple-600" /> Future Scope
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                'CBCT integration for automated apical diameter measurement',
                'Machine learning model trained on real patient outcome data',
                'Radiograph AI analysis for root development staging',
                'Longitudinal outcome tracking with 12-month follow-up',
                'Multi-clinician collaboration and peer review features',
                'Integration with hospital electronic health records (EHR)',
                'Mobile app with offline capability for field clinics',
                'Multi-language support for global deployment',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 p-3 bg-purple-50 rounded-xl">
                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full mt-2 flex-shrink-0"></div>
                  <p className="text-sm text-purple-800">{item}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="card bg-gray-50 border border-gray-100">
            <p className="text-xs text-gray-400 leading-relaxed">
              <strong className="text-gray-600">Disclaimer:</strong> OpenApex AI is a clinical decision support tool intended to assist qualified dental professionals. It does not replace clinical judgment, comprehensive examination, or professional expertise. All treatment decisions must be made by licensed dental practitioners in accordance with their professional obligations and applicable clinical guidelines.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
