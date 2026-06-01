import React from 'react';
import { Link } from 'react-router-dom';
import { FiArrowRight, FiCheckCircle, FiActivity, FiCpu, FiFileText, FiShield } from 'react-icons/fi';
import { GiTooth } from 'react-icons/gi';

const features = [
  { icon: FiCpu, title: 'AI-Driven Analysis', desc: 'Advanced decision algorithms based on AAE clinical guidelines for open apex management.' },
  { icon: FiActivity, title: 'Real-Time Assessment', desc: 'Instant clinical evaluation with visual decision tree pathways and confidence scoring.' },
  { icon: FiFileText, title: 'Comprehensive Reports', desc: 'Generate detailed PDF reports, export data, and maintain complete case histories.' },
  { icon: FiShield, title: 'Evidence-Based', desc: 'Built on peer-reviewed literature and standardized endodontic clinical protocols.' },
];

const outcomes = [
  { label: 'Regenerative Endodontics', color: 'bg-teal-500', desc: 'For immature teeth with viable pulp stem cells' },
  { label: 'Apexification', color: 'bg-blue-500', desc: 'MTA or calcium hydroxide apical barrier formation' },
  { label: 'Root Canal Treatment', color: 'bg-purple-500', desc: 'Conventional treatment for near-complete root development' },
  { label: 'Follow-Up Monitoring', color: 'bg-green-500', desc: 'Watchful waiting with scheduled recalls' },
  { label: 'Specialist Referral', color: 'bg-orange-500', desc: 'Complex cases requiring specialist management' },
];

const steps = [
  { num: '01', title: 'Patient Assessment', desc: 'Enter patient data, clinical findings, and radiographic information.' },
  { num: '02', title: 'Decision Analysis', desc: 'AI engine traverses the standardized clinical decision tree.' },
  { num: '03', title: 'Treatment Recommendation', desc: 'Receive evidence-based treatment plan with confidence score.' },
  { num: '04', title: 'Documentation', desc: 'Save case, generate reports, and maintain audit trail.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-sm border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-medical flex items-center justify-center">
              <GiTooth className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-gray-900 font-heading text-sm leading-none">OpenApex AI</p>
              <p className="text-xs text-gray-400">Clinical Decision Support</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-gray-600 hover:text-primary-700 px-4 py-2 rounded-xl hover:bg-primary-50 transition-all">
              Sign In
            </Link>
            <Link to="/register" className="btn-primary text-sm py-2 px-4">
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="gradient-hero min-h-screen flex items-center relative overflow-hidden pt-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-900/20 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse"></span>
            Evidence-Based Endodontic Decision Support
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white font-heading leading-tight mb-6">
            Standardized Decision Tree<br />
            <span className="text-gradient bg-gradient-to-r from-cyan-300 to-teal-300" style={{WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>Open Apex Management</span>
          </h1>
          <p className="text-lg sm:text-xl text-white/70 max-w-3xl mx-auto mb-10 leading-relaxed">
            An AI-powered clinical decision support application implementing standardized protocols 
            for managing open apex cases in endodontics. Built on AAE guidelines and evidence-based practice.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link to="/register" className="flex items-center gap-2 bg-white text-primary-700 font-bold py-3.5 px-8 rounded-xl hover:bg-gray-50 transition-all shadow-xl hover:shadow-2xl active:scale-95 text-base">
              Start Free Assessment <FiArrowRight className="w-4 h-4" />
            </Link>
            <Link to="/login" className="flex items-center gap-2 text-white/80 hover:text-white font-semibold py-3.5 px-8 rounded-xl border border-white/20 hover:border-white/40 transition-all text-base">
              Sign In to Dashboard
            </Link>
          </div>
          <div className="mt-12 grid grid-cols-3 gap-8 max-w-md mx-auto">
            {[['500+', 'Cases Analyzed'], ['5', 'Treatment Paths'], ['93%', 'Accuracy Rate']].map(([num, label]) => (
              <div key={label} className="text-center">
                <p className="text-2xl font-bold text-white font-heading">{num}</p>
                <p className="text-xs text-white/50 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 font-heading mb-4">
              Intelligent Clinical Features
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Comprehensive tools designed for endodontists and dental clinicians to support complex decision-making.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => (
              <div key={i} className="card hover:shadow-medical transition-shadow duration-300 group">
                <div className="w-12 h-12 rounded-xl bg-primary-50 flex items-center justify-center mb-4 group-hover:bg-primary-100 transition-colors">
                  <f.icon className="w-6 h-6 text-primary-600" />
                </div>
                <h3 className="font-bold text-gray-900 font-heading mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Decision Tree Workflow */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 font-heading mb-4">
              Decision Tree Workflow
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Four streamlined steps from assessment to treatment recommendation.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            <div className="hidden md:block absolute top-8 left-1/4 right-1/4 h-0.5 bg-gradient-to-r from-primary-200 via-teal-200 to-primary-200" style={{left:'12.5%',right:'12.5%'}}></div>
            {steps.map((s, i) => (
              <div key={i} className="relative text-center">
                <div className="w-16 h-16 rounded-2xl gradient-medical flex items-center justify-center mx-auto mb-4 shadow-medical">
                  <span className="text-white font-bold text-lg font-heading">{s.num}</span>
                </div>
                <h3 className="font-bold text-gray-900 font-heading mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Treatment Outcomes */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 font-heading mb-4">
              Treatment Decision Outcomes
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              The AI engine determines the most appropriate treatment from five evidence-based pathways.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {outcomes.map((o, i) => (
              <div key={i} className="bg-white rounded-2xl p-5 border border-gray-100 shadow-card hover:shadow-medical transition-shadow">
                <div className={`w-3 h-3 ${o.color} rounded-full mb-3`}></div>
                <p className="font-bold text-gray-900 text-sm font-heading mb-2">{o.label}</p>
                <p className="text-gray-400 text-xs leading-relaxed">{o.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl"></div>
        </div>
        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white font-heading mb-6">
            Start Your Clinical Assessment Today
          </h2>
          <p className="text-white/70 mb-10 text-lg">
            Join clinicians using OpenApex AI to make evidence-based decisions for complex endodontic cases.
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-primary-700 font-bold py-4 px-10 rounded-xl hover:bg-gray-50 transition-all shadow-xl hover:shadow-2xl active:scale-95 text-base">
            Create Free Account <FiArrowRight />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 py-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-lg gradient-medical flex items-center justify-center">
            <GiTooth className="w-4 h-4 text-white" />
          </div>
          <p className="font-bold text-white font-heading">OpenApex AI</p>
        </div>
        <p className="text-gray-500 text-sm">Clinical Decision Support for Open Apex Management</p>
        <p className="text-gray-600 text-xs mt-4">© {new Date().getFullYear()} OpenApex AI. For clinical decision support only. Not a substitute for professional judgment.</p>
      </footer>
    </div>
  );
}
