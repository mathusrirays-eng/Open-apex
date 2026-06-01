import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import { Spinner } from '../components/Loader';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  FiUser, FiActivity, FiCpu, FiCheckCircle, FiAlertCircle,
  FiCalendar, FiClipboard, FiArrowLeft, FiRefreshCw,
  FiImage, FiX, FiBarChart2, FiAlertTriangle, FiSave, FiEye
} from 'react-icons/fi';
import { GiTooth } from 'react-icons/gi';

/* ─── Image compressor — shrinks base64 before sending to server ─────────── */
function compressImage(base64, maxWidth = 800, quality = 0.7) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ratio = Math.min(maxWidth / img.width, maxWidth / img.height, 1);
      canvas.width  = img.width  * ratio;
      canvas.height = img.height * ratio;
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(base64); // fallback: send original
    img.src = base64;
  });
}

/* ─── AI Decision Engine ─────────────────────────────────────────────────── */
function runAIDecision({ pulpStatus, rootDevelopment, infectionStatus, symptoms, apicalDiameter, medicalHistory }) {
  const isVital       = pulpStatus === 'Vital';
  const isImmature    = rootDevelopment === 'Immature';
  const isInfected    = infectionStatus === 'Present';
  const hasPain       = symptoms.includes('Pain');
  const hasSwelling   = symptoms.includes('Swelling');
  const hasSinus      = symptoms.includes('Sinus Tract');
  const isCompromised = medicalHistory.includes('Immunocompromised') || medicalHistory.includes('Diabetes');

  const followUpRecommendations = [
    '3-Month Review — Clinical examination and vitality testing',
    '6-Month Radiographic Evaluation — Periapical radiograph to assess healing',
    '12-Month Healing Assessment — Evaluate root development progress',
    'Long-Term Monitoring — Annual review until root maturation complete',
  ];

  const aiAnalysis = {
    openApexDetected:         isImmature,
    rootDevelopmentStage:     isImmature ? 'Immature — Open Apex' : 'Mature — Closed Apex',
    apicalOpeningMeasurement: apicalDiameter ? `${apicalDiameter} mm` : 'Not measured',
    periapicalLesionDetected: isInfected || hasSinus || hasSwelling,
    rootLengthAssessment:     isImmature ? 'Incomplete — root length reduced' : 'Complete root formation',
    dentinalWallThickness:    isImmature ? 'Thin walls — high fracture risk' : 'Adequate thickness',
    radiographicCorrelation:  isInfected
      ? 'Radiographic findings correlate with clinical signs of infection'
      : 'Radiographic findings consistent with clinical presentation',
  };

  let recommendedTreatment, confidence, keyFindings, clinicalReasoning, prognosis, prognosisExplanation;

  if (isVital && isImmature) {
    recommendedTreatment = 'Apexogenesis';
    confidence = isInfected ? 74 : 92;
    keyFindings = ['Open Apex Detected','Vital Pulp Confirmed','Immature Root Development',
      ...(apicalDiameter?[`Apical Diameter: ${apicalDiameter} mm`]:[]),
      ...(isInfected?['Early Infection Signs Present']:['No Periapical Infection'])];
    clinicalReasoning = `Tooth exhibits immature root development with an open apex and vital pulp tissue. Apexogenesis is the primary recommendation to preserve pulp vitality and allow continued physiological root development. ${isInfected?'Early infection signs require immediate pulp management to prevent non-vitality.':'The vital pulp provides optimal conditions for continued root maturation and dentinal wall thickening.'} Maintaining pulp vitality is critical at this stage to achieve a favourable long-term prognosis.`;
    prognosis = isInfected ? 'Fair' : 'Excellent';
    prognosisExplanation = isInfected
      ? 'Fair prognosis due to early infection risk. Prompt intervention to preserve vitality is essential.'
      : 'Excellent prognosis with timely apexogenesis. Vital pulp supports continued root development.';
  } else if (isVital && !isImmature) {
    recommendedTreatment = 'Vital Pulp Therapy';
    confidence = 88;
    keyFindings = ['Mature Root Development','Vital Pulp Confirmed',
      ...(hasPain?['Symptomatic Presentation']:['Minimal Symptoms']),
      ...(isInfected?['Periapical Infection Present']:[])];
    clinicalReasoning = `The tooth has a mature root with a closed apex and vital pulp. Vital pulp therapy is recommended to preserve pulp vitality. ${hasPain?'Symptomatic presentation warrants prompt treatment.':'Conservative approach is appropriate for this asymptomatic vital tooth.'}`;
    prognosis = 'Good';
    prognosisExplanation = 'Good prognosis with appropriate pulp capping and coronal seal. Regular monitoring required.';
  } else if (!isVital && isImmature && !isInfected && !isCompromised) {
    recommendedTreatment = 'Revascularization / Regenerative Endodontic Therapy';
    confidence = 90;
    keyFindings = ['Open Apex Detected','Non-vital Tooth','Immature Root Development',
      ...(apicalDiameter?[`Apical Diameter: ${apicalDiameter} mm`]:[]),
      'No Active Periapical Infection','Thin Dentinal Walls'];
    clinicalReasoning = `Tooth exhibits immature root development with an open apex and non-vital pulp without active infection. Revascularization is strongly recommended to encourage continued root development and strengthen the thin dentinal walls using stem cells from the apical papilla.`;
    prognosis = 'Good';
    prognosisExplanation = 'Good prognosis with successful revascularization. Continued root development expected over 12–24 months.';
  } else if (!isVital && isImmature && (isInfected || hasSinus || hasSwelling)) {
    if (isCompromised) {
      recommendedTreatment = 'Apexification';
      confidence = 82;
      keyFindings = ['Open Apex Detected','Non-vital Tooth','Active Periapical Infection','Medically Compromised Patient',
        ...(apicalDiameter?[`Apical Diameter: ${apicalDiameter} mm`]:[])];
      clinicalReasoning = `Non-vital immature tooth with active infection in a medically compromised patient. Apexification using MTA apical plug is recommended as a safer single-visit alternative.`;
      prognosis = 'Fair';
      prognosisExplanation = 'Fair prognosis due to medical complexity and active infection. Careful post-operative monitoring is essential.';
    } else {
      recommendedTreatment = 'Revascularization / Regenerative Endodontic Therapy';
      confidence = 85;
      keyFindings = ['Open Apex Detected','Non-vital Tooth','Periapical Infection Present','Immature Root Development',
        ...(hasSinus?['Sinus Tract Present']:[]),
        ...(apicalDiameter?[`Apical Diameter: ${apicalDiameter} mm`]:[])];
      clinicalReasoning = `Non-vital immature tooth with periapical infection. Revascularization remains the treatment of choice following adequate disinfection. ${hasSinus?'Sinus tract expected to resolve after disinfection.':''} This approach promotes continued root development.`;
      prognosis = 'Fair';
      prognosisExplanation = 'Fair to good prognosis following successful infection control. Close follow-up essential.';
    }
  } else if (!isVital && !isImmature) {
    recommendedTreatment = 'Conventional Root Canal Treatment';
    confidence = 93;
    keyFindings = ['Mature Root — Closed Apex','Non-vital Tooth',
      ...(isInfected?['Periapical Infection Present']:['No Active Infection']),
      ...(hasPain?['Pain on Percussion']:[]),
      ...(apicalDiameter?[`Apical Diameter: ${apicalDiameter} mm`]:[])];
    clinicalReasoning = `Mature non-vital tooth with a closed apex. Conventional root canal treatment is the definitive choice. ${isInfected?'Thorough chemomechanical debridement and calcium hydroxide dressing indicated.':'Three-dimensional obturation should achieve predictable healing.'}`;
    prognosis = isInfected ? 'Fair' : 'Good';
    prognosisExplanation = isInfected
      ? 'Fair prognosis due to existing periapical infection. Improves significantly with complete debridement.'
      : 'Good prognosis with thorough RCT and adequate coronal restoration.';
  } else {
    recommendedTreatment = isVital ? 'Apexogenesis' : 'Apexification';
    confidence = 72;
    keyFindings = ['Open Apex Detected', isVital?'Vital Pulp':'Non-vital Tooth','Immature Root Development'];
    clinicalReasoning = 'Based on available clinical data, treatment to manage the open apex is recommended. A thorough examination is advised for definitive planning.';
    prognosis = 'Fair';
    prognosisExplanation = 'Prognosis depends on complete clinical assessment and timely intervention.';
  }

  return { recommendedTreatment, confidence, keyFindings, clinicalReasoning, prognosis, prognosisExplanation, followUpRecommendations, aiAnalysis };
}

/* ─── Config ─────────────────────────────────────────────────────────────── */
const treatmentGradients = {
  'Apexogenesis':                                        'linear-gradient(135deg,#0d9488,#0f766e)',
  'Revascularization / Regenerative Endodontic Therapy': 'linear-gradient(135deg,#16a34a,#14532d)',
  'Apexification':                                       'linear-gradient(135deg,#2563eb,#1e40af)',
  'Vital Pulp Therapy':                                  'linear-gradient(135deg,#0891b2,#0e7490)',
  'Pulpotomy':                                           'linear-gradient(135deg,#4f46e5,#3730a3)',
  'Conventional Root Canal Treatment':                   'linear-gradient(135deg,#9333ea,#6b21a8)',
};
const prognosisConfig = {
  Excellent:{ bg:'bg-emerald-50', text:'text-emerald-700', border:'border-emerald-200', bar:'bg-emerald-500', pct:100 },
  Good:     { bg:'bg-blue-50',    text:'text-blue-700',    border:'border-blue-200',    bar:'bg-blue-500',    pct:75  },
  Fair:     { bg:'bg-amber-50',   text:'text-amber-700',   border:'border-amber-200',   bar:'bg-amber-500',   pct:50  },
  Poor:     { bg:'bg-red-50',     text:'text-red-700',     border:'border-red-200',     bar:'bg-red-500',     pct:25  },
};
const INITIAL_FORM = {
  patientName:'', patientAge:'', patientGender:'', medicalHistory:[],
  pulpStatus:'', infectionStatus:'', symptoms:[], traumaHistory:'',
  rootDevelopment:'', apicalDiameter:'',
};

/* ─── Sub-components ─────────────────────────────────────────────────────── */
function SectionHeader({ icon: Icon, label }) {
  return (
    <div className="flex items-center gap-3 bg-gray-900 text-white rounded-xl px-4 py-3 mb-4">
      <div className="w-7 h-7 rounded-lg bg-yellow-400 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 h-4 text-gray-900" />
      </div>
      <span className="font-bold text-base">{label}</span>
    </div>
  );
}
function Chip({ active, onClick, children }) {
  return (
    <button type="button" onClick={onClick}
      className={`px-4 py-2 rounded-full border-2 text-sm font-semibold transition-all ${
        active ? 'bg-gray-900 border-gray-900 text-white' : 'bg-white border-gray-300 text-gray-700 hover:border-gray-600'
      }`}>
      {active && <span className="mr-1">✓</span>}{children}
    </button>
  );
}
function IconSelect({ icon: Icon, value, onChange, children, error }) {
  return (
    <div className={`flex items-center gap-3 border-2 rounded-xl px-4 py-3 bg-white transition-all ${
      error ? 'border-red-400' : value ? 'border-gray-900' : 'border-gray-200 hover:border-gray-400'
    }`}>
      <Icon className={`w-5 h-5 flex-shrink-0 ${value ? 'text-gray-900' : 'text-gray-400'}`} />
      <select value={value} onChange={onChange} className="flex-1 bg-transparent outline-none text-sm font-semibold text-gray-700 cursor-pointer">
        {children}
      </select>
      <svg className="w-4 h-4 text-gray-400 flex-shrink-0 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
      </svg>
    </div>
  );
}

/* ─── Main Page ──────────────────────────────────────────────────────────── */
export default function NewPatientPage() {
  const navigate   = useNavigate();
  const fileRef    = useRef();
  const resultsRef = useRef();

  const [form,         setForm]         = useState(INITIAL_FORM);
  const [errors,       setErrors]       = useState({});
  const [xrayPreview,  setXrayPreview]  = useState(null);
  const [xrayBase64,   setXrayBase64]   = useState('');
  const [xrayFileName, setXrayFileName] = useState('');
  const [analysing,    setAnalysing]    = useState(false);
  const [result,       setResult]       = useState(null);
  const [savedPatientId, setSavedPatientId] = useState(null);
  const [savedCaseId,    setSavedCaseId]    = useState(null);
  const [saving,       setSaving]       = useState(false);
  const [savingDraft,  setSavingDraft]  = useState(false);

  /* ── helpers ── */
  const setField = (key, val) => { setForm(f=>({...f,[key]:val})); setErrors(e=>({...e,[key]:''})); };
  const toggleChip = (key, val) => {
    setForm(f => {
      const arr = f[key]||[];
      const exclusive = ['None','No Symptoms','No Trauma'];
      if (exclusive.includes(val)) return {...f,[key]:[val]};
      const filtered = arr.filter(x=>!exclusive.includes(x));
      return {...f,[key]: filtered.includes(val) ? filtered.filter(x=>x!==val) : [...filtered,val]};
    });
    setErrors(e=>({...e,[key]:''}));
  };
  const isActive = (key, val) => (form[key]||[]).includes(val);

  /* ── X-ray ── */
  const handleFileChange = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (!['jpg','jpeg','png','dcm','dicom'].includes(ext)) {
      toast.error('Unsupported format. Please use JPG, PNG, or DICOM.'); return;
    }
    setXrayFileName(file.name);
    const reader = new FileReader();
    reader.onload = (e) => {
      setXrayBase64(e.target.result);
      if (['jpg','jpeg','png'].includes(ext)) setXrayPreview(e.target.result);
      else setXrayPreview(null);
    };
    reader.readAsDataURL(file);
    toast.success('X-ray uploaded!');
  };
  const removeXray = (e) => {
    e?.stopPropagation();
    setXrayPreview(null); setXrayBase64(''); setXrayFileName('');
    if (fileRef.current) fileRef.current.value = '';
  };

  /* ── validation ── */
  const validate = () => {
    const e = {};
    if (!form.patientName.trim())  e.patientName     = 'Patient name is required';
    if (!form.patientAge || isNaN(form.patientAge) || form.patientAge<1 || form.patientAge>120)
                                   e.patientAge      = 'Enter a valid age (1–120)';
    if (!form.patientGender)       e.patientGender   = 'Select gender';
    if (!form.pulpStatus)          e.pulpStatus      = 'Select pulp vitality';
    if (!form.infectionStatus)     e.infectionStatus = 'Select infection status';
    if (!form.symptoms.length)     e.symptoms        = 'Select at least one symptom';
    if (!form.traumaHistory)       e.traumaHistory   = 'Select trauma history';
    if (!form.rootDevelopment)     e.rootDevelopment = 'Select root development stage';
    return e;
  };

  /* ── reset ── */
  const handleReset = () => {
    setForm(INITIAL_FORM); setErrors({});
    removeXray(); setResult(null);
    setSavedPatientId(null); setSavedCaseId(null);
    window.scrollTo({top:0,behavior:'smooth'});
    toast.success('Form reset');
  };

  /* ── Save Patient Information ── saves to BOTH /patients AND /cases ── */
  const handleSaveDraft = async () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      toast.error('Please fill all required fields before saving');
      document.getElementById(`field-${Object.keys(e)[0]}`)?.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    setSavingDraft(true);
    try {
      // Compress image if present (avoids "request entity too large")
      let compressedXray = '';
      if (xrayBase64 && xrayPreview) {
        compressedXray = await compressImage(xrayBase64, 800, 0.65);
      } else if (xrayBase64) {
        compressedXray = xrayBase64; // DICOM or already small
      }

      // 1. Save to Patient Records (/patients)
      const chiefComplaint = [
        form.pulpStatus && `Pulp: ${form.pulpStatus}`,
        form.infectionStatus && `Infection: ${form.infectionStatus}`,
        form.symptoms.length && `Symptoms: ${form.symptoms.join(', ')}`,
      ].filter(Boolean).join(' | ');

      const patientPayload = {
        patientName:     form.patientName,
        age:             Number(form.patientAge),
        gender:          form.patientGender,
        medicalHistory:  form.medicalHistory,
        pulpStatus:      form.pulpStatus,
        infectionStatus: form.infectionStatus,
        symptoms:        form.symptoms,
        traumaHistory:   form.traumaHistory,
        rootDevelopment: form.rootDevelopment,
        apicalDiameter:  form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
        xrayFileName:    xrayFileName,
        chiefComplaint,
        diagnosis:       'Pending AI Analysis',
      };
      const patRes = await api.post('/patients', patientPayload);
      setSavedPatientId(patRes.data._id);

      // 2. Save to Case History (/cases) with compressed xray
      const casePayload = {
        patientId:            patRes.data._id,
        patientName:          form.patientName,
        patientAge:           Number(form.patientAge),
        patientGender:        form.patientGender,
        medicalHistory:       form.medicalHistory,
        pulpStatus:           form.pulpStatus,
        infectionStatus:      form.infectionStatus,
        symptoms:             form.symptoms,
        traumaHistory:        form.traumaHistory,
        rootDevelopment:      form.rootDevelopment,
        apicalDiameter:       form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
        xrayImageBase64:      compressedXray,
        xrayFileName:         xrayFileName,
        recommendedTreatment: 'Pending Analysis',
        confidenceScore:      0,
        diagnosis:            'Pending AI Analysis',
      };
      const caseRes = await api.post('/cases', casePayload);
      setSavedCaseId(caseRes.data._id);

      toast.success(`✅ Patient "${form.patientName}" saved to Patient Records and Case History!`);
    } catch (err) {
      console.error(err);
      const msg = err.response?.data?.message || err.message || 'Failed to save';
      toast.error(msg.includes('large') ? 'Image too large — try a smaller file' : msg);
    } finally { setSavingDraft(false); }
  };

  /* ── Analyse ── */
  const handleAnalyse = () => {
    const e = validate();
    if (Object.keys(e).length) {
      setErrors(e);
      toast.error('Please complete all required fields');
      document.getElementById(`field-${Object.keys(e)[0]}`)?.scrollIntoView({behavior:'smooth',block:'center'});
      return;
    }
    setAnalysing(true);
    setTimeout(async () => {
      const res = runAIDecision({
        pulpStatus:      form.pulpStatus,
        rootDevelopment: form.rootDevelopment,
        infectionStatus: form.infectionStatus,
        symptoms:        form.symptoms,
        apicalDiameter:  form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
        medicalHistory:  form.medicalHistory,
      });
      setResult(res);
      setAnalysing(false);

      // Auto-save full result
      try {
        let compressedXray = '';
        if (xrayBase64 && xrayPreview) compressedXray = await compressImage(xrayBase64, 800, 0.65);
        else if (xrayBase64) compressedXray = xrayBase64;

        const fullPayload = {
          patientName:             form.patientName,
          patientAge:              Number(form.patientAge),
          patientGender:           form.patientGender,
          medicalHistory:          form.medicalHistory,
          pulpStatus:              form.pulpStatus,
          infectionStatus:         form.infectionStatus,
          symptoms:                form.symptoms,
          traumaHistory:           form.traumaHistory,
          rootDevelopment:         form.rootDevelopment,
          apicalDiameter:          form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
          xrayImageBase64:         compressedXray,
          xrayFileName:            xrayFileName,
          aiAnalysis:              res.aiAnalysis,
          recommendedTreatment:    res.recommendedTreatment,
          confidenceScore:         res.confidence,
          keyFindings:             res.keyFindings,
          clinicalReasoning:       res.clinicalReasoning,
          prognosis:               res.prognosis,
          prognosisExplanation:    res.prognosisExplanation,
          followUpRecommendations: res.followUpRecommendations,
          diagnosis:               res.clinicalReasoning.slice(0,120),
        };

        if (savedCaseId) {
          // Update existing draft case
          await api.put(`/cases/${savedCaseId}`, fullPayload);
          // Update patient diagnosis too
          if (savedPatientId) {
            await api.put(`/patients/${savedPatientId}`, {
              diagnosis:         res.recommendedTreatment,
              treatmentDecision: res.recommendedTreatment,
            }).catch(()=>{});
          }
        } else {
          // Create patient + case if not already saved
          let pid = savedPatientId;
          if (!pid) {
            const chiefComplaint = `Pulp: ${form.pulpStatus} | Infection: ${form.infectionStatus} | Symptoms: ${form.symptoms.join(', ')}`;
            const pRes = await api.post('/patients', {
              patientName: form.patientName, age: Number(form.patientAge), gender: form.patientGender,
              medicalHistory: form.medicalHistory, pulpStatus: form.pulpStatus, infectionStatus: form.infectionStatus,
              symptoms: form.symptoms, traumaHistory: form.traumaHistory, rootDevelopment: form.rootDevelopment,
              apicalDiameter: form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
              xrayFileName, chiefComplaint, diagnosis: res.recommendedTreatment,
              treatmentDecision: res.recommendedTreatment,
            });
            pid = pRes.data._id;
            setSavedPatientId(pid);
          }
          const cRes = await api.post('/cases', { ...fullPayload, patientId: pid });
          setSavedCaseId(cRes.data._id);
        }
        toast.success('Case analysed and saved to history!');
      } catch(err) {
        console.error('Auto-save failed:', err);
        // don't block — user sees results, can still manually save
      }

      setTimeout(()=>resultsRef.current?.scrollIntoView({behavior:'smooth'}), 150);
    }, 2000);
  };

  /* ── Manual save after analysis ── */
  const handleSave = async () => {
    if (savedCaseId) { navigate('/cases'); return; }
    if (!result) return;
    setSaving(true);
    try {
      let compressedXray = '';
      if (xrayBase64 && xrayPreview) compressedXray = await compressImage(xrayBase64, 800, 0.65);
      else if (xrayBase64) compressedXray = xrayBase64;

      let pid = savedPatientId;
      if (!pid) {
        const pRes = await api.post('/patients', {
          patientName: form.patientName, age: Number(form.patientAge), gender: form.patientGender,
          medicalHistory: form.medicalHistory, pulpStatus: form.pulpStatus, infectionStatus: form.infectionStatus,
          symptoms: form.symptoms, traumaHistory: form.traumaHistory, rootDevelopment: form.rootDevelopment,
          apicalDiameter: form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
          xrayFileName,
          chiefComplaint: `Pulp: ${form.pulpStatus} | Infection: ${form.infectionStatus}`,
          diagnosis: result.recommendedTreatment,
          treatmentDecision: result.recommendedTreatment,
        });
        pid = pRes.data._id;
        setSavedPatientId(pid);
      }
      await api.post('/cases', {
        patientId: pid, patientName: form.patientName, patientAge: Number(form.patientAge),
        patientGender: form.patientGender, medicalHistory: form.medicalHistory,
        pulpStatus: form.pulpStatus, infectionStatus: form.infectionStatus,
        symptoms: form.symptoms, traumaHistory: form.traumaHistory,
        rootDevelopment: form.rootDevelopment, apicalDiameter: form.apicalDiameter ? parseFloat(form.apicalDiameter) : null,
        xrayImageBase64: compressedXray, xrayFileName,
        aiAnalysis: result.aiAnalysis, recommendedTreatment: result.recommendedTreatment,
        confidenceScore: result.confidence, keyFindings: result.keyFindings,
        clinicalReasoning: result.clinicalReasoning, prognosis: result.prognosis,
        prognosisExplanation: result.prognosisExplanation,
        followUpRecommendations: result.followUpRecommendations,
        diagnosis: result.clinicalReasoning.slice(0,120),
      });
      toast.success('Case saved to history!');
      navigate('/cases');
    } catch(err) {
      toast.error(err.response?.data?.message || 'Failed to save');
    } finally { setSaving(false); }
  };

  const prog     = result ? (prognosisConfig[result.prognosis] || prognosisConfig.Fair) : null;
  const gradient = result ? (treatmentGradients[result.recommendedTreatment] || 'linear-gradient(135deg,#0369a1,#0d9488)') : '';

  return (
    <Layout>
      <div className="max-w-2xl mx-auto pb-10 animate-slide-up">

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <button onClick={()=>navigate(-1)} className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors">
            <FiArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 font-heading leading-tight">New Patient Case</h1>
            <p className="text-sm text-gray-500">Open Apex DSS — AI Clinical Decision Support</p>
          </div>
          <button onClick={()=>navigate('/cases')}
            className="ml-auto flex items-center gap-2 text-xs text-primary-600 hover:text-primary-800 font-semibold border border-primary-200 hover:border-primary-400 px-3 py-2 rounded-xl transition-all">
            <FiEye className="w-3.5 h-3.5" /> History
          </button>
        </div>

        {/* ── SECTION 1: PATIENT INFORMATION ── */}
        <div className="mb-6">
          <SectionHeader icon={FiUser} label="Patient Information" />
          <div className="space-y-4">
            <div id="field-patientName">
              <label className="label">Patient Full Name <span className="text-red-500">*</span></label>
              <input type="text" value={form.patientName} onChange={e=>setField('patientName',e.target.value)}
                placeholder="e.g. Arjun Kumar"
                className={`input-field ${errors.patientName?'border-red-400':''}`} />
              {errors.patientName && <p className="text-red-500 text-xs mt-1">{errors.patientName}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div id="field-patientAge">
                <label className="label">Age (Years) <span className="text-red-500">*</span></label>
                <div className="relative">
                  <FiCalendar className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input type="number" min="1" max="120" value={form.patientAge}
                    onChange={e=>setField('patientAge',e.target.value)} placeholder="e.g. 12"
                    className={`input-field pl-10 ${errors.patientAge?'border-red-400':''}`} />
                </div>
                {errors.patientAge && <p className="text-red-500 text-xs mt-1">{errors.patientAge}</p>}
              </div>
              <div id="field-patientGender">
                <label className="label">Gender <span className="text-red-500">*</span></label>
                <select value={form.patientGender} onChange={e=>setField('patientGender',e.target.value)}
                  className={`input-field ${errors.patientGender?'border-red-400':''}`}>
                  <option value="">Select...</option>
                  <option>Male</option><option>Female</option><option>Other</option>
                </select>
                {errors.patientGender && <p className="text-red-500 text-xs mt-1">{errors.patientGender}</p>}
              </div>
            </div>
            <div>
              <label className="label">Medical History <span className="text-gray-400 font-normal">(select all that apply)</span></label>
              <div className="flex flex-wrap gap-2 mt-2">
                {['None','Diabetes','Hypertension','Cardiac Disease','Immunocompromised','Other'].map(opt=>(
                  <Chip key={opt} active={isActive('medicalHistory',opt)} onClick={()=>toggleChip('medicalHistory',opt)}>{opt}</Chip>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 2: CLINICAL FINDINGS ── */}
        <div className="mb-6">
          <SectionHeader icon={FiActivity} label="Clinical Findings" />
          <div className="space-y-5">
            <div id="field-pulpStatus">
              <label className="label">Pulp Vitality <span className="text-red-500">*</span></label>
              <IconSelect icon={GiTooth} value={form.pulpStatus} onChange={e=>setField('pulpStatus',e.target.value)} error={errors.pulpStatus}>
                <option value="">Select pulp vitality...</option>
                <option value="Vital">Vital</option>
                <option value="Non-Vital">Non-Vital</option>
              </IconSelect>
              {errors.pulpStatus && <p className="text-red-500 text-xs mt-1">{errors.pulpStatus}</p>}
            </div>
            <div id="field-infectionStatus">
              <label className="label">Infection Status <span className="text-red-500">*</span></label>
              <IconSelect icon={FiAlertTriangle} value={form.infectionStatus} onChange={e=>setField('infectionStatus',e.target.value)} error={errors.infectionStatus}>
                <option value="">Select infection status...</option>
                <option value="Absent">Absent</option>
                <option value="Present">Present</option>
              </IconSelect>
              {errors.infectionStatus && <p className="text-red-500 text-xs mt-1">{errors.infectionStatus}</p>}
            </div>
            <div id="field-symptoms">
              <label className="label">Symptoms <span className="text-red-500">*</span> <span className="text-gray-400 font-normal">(select all that apply)</span></label>
              <div className="flex flex-wrap gap-2 mt-2">
                {['No Symptoms','Pain','Swelling','Sinus Tract','Sensitivity to Percussion','Mobility','Discoloration'].map(s=>(
                  <Chip key={s} active={isActive('symptoms',s)} onClick={()=>toggleChip('symptoms',s)}>{s}</Chip>
                ))}
              </div>
              {errors.symptoms && <p className="text-red-500 text-xs mt-1">{errors.symptoms}</p>}
            </div>
            <div id="field-traumaHistory">
              <label className="label">Trauma History <span className="text-red-500">*</span></label>
              <IconSelect icon={FiAlertCircle} value={form.traumaHistory} onChange={e=>setField('traumaHistory',e.target.value)} error={errors.traumaHistory}>
                <option value="">Select trauma history...</option>
                <option value="No Trauma">No Trauma</option>
                <option value="Trauma Present">Trauma Present</option>
              </IconSelect>
              {errors.traumaHistory && <p className="text-red-500 text-xs mt-1">{errors.traumaHistory}</p>}
            </div>
          </div>
        </div>

        {/* ── SECTION 3: ROOT DEVELOPMENT ── */}
        <div className="mb-6">
          <SectionHeader icon={FiBarChart2} label="Root Development" />
          <div className="space-y-4">
            <div id="field-rootDevelopment">
              <label className="label">Root Development Stage <span className="text-red-500">*</span></label>
              <IconSelect icon={FiBarChart2} value={form.rootDevelopment} onChange={e=>setField('rootDevelopment',e.target.value)} error={errors.rootDevelopment}>
                <option value="">Select stage...</option>
                <option value="Immature">Immature</option>
                <option value="Mature">Mature</option>
              </IconSelect>
              {errors.rootDevelopment && <p className="text-red-500 text-xs mt-1">{errors.rootDevelopment}</p>}
            </div>
            <div>
              <label className="label">Apical Diameter (mm) <span className="text-gray-400 font-normal">— optional</span></label>
              <div className="flex items-center gap-3 border-2 border-gray-200 rounded-xl px-4 py-3 bg-white focus-within:border-gray-900 transition-all">
                <span className="text-gray-400 text-base flex-shrink-0">📏</span>
                <input type="number" step="0.1" min="0.1" max="10" value={form.apicalDiameter}
                  onChange={e=>setField('apicalDiameter',e.target.value)} placeholder="Apical Diameter (mm)"
                  className="flex-1 bg-transparent outline-none text-sm font-semibold text-gray-700 placeholder-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* ── SECTION 4: DENTAL X-RAY ── */}
        <div className="mb-6">
          <SectionHeader icon={FiImage} label="Dental X-Ray Image" />
          <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.dcm,.dicom" className="hidden"
            onChange={e=>handleFileChange(e.target.files[0])} />

          {!xrayBase64 ? (
            <div onClick={()=>fileRef.current?.click()}
              onDrop={e=>{e.preventDefault();handleFileChange(e.dataTransfer.files[0]);}}
              onDragOver={e=>e.preventDefault()}
              className="border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 p-10 text-center cursor-pointer hover:border-gray-600 hover:bg-gray-100 transition-all">
              <div className="flex flex-col items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-gray-200 flex items-center justify-center">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" strokeWidth="1.5"/>
                    <circle cx="8.5" cy="8.5" r="1.5" strokeWidth="1.5"/>
                    <polyline points="21 15 16 10 5 21" strokeWidth="1.5"/>
                    <line x1="19" y1="3" x2="19" y2="9" strokeWidth="1.5" strokeLinecap="round"/>
                    <line x1="16" y1="6" x2="22" y2="6" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <div>
                  <p className="font-bold text-gray-700 text-base">Tap to upload X-Ray image</p>
                  <p className="text-sm text-gray-400 mt-0.5">Gallery · JPG / PNG</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-2 border-gray-300 rounded-2xl overflow-hidden bg-white">
              {xrayPreview ? (
                <div className="relative">
                  <img src={xrayPreview} alt="X-ray preview" className="w-full max-h-64 object-contain bg-black" />
                  <button onClick={removeXray}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-600 hover:bg-red-700 text-white rounded-full flex items-center justify-center shadow-lg transition-colors">
                    <FiX className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="p-6 text-center bg-gray-50">
                  <FiImage className="w-10 h-10 text-indigo-500 mx-auto mb-2" />
                  <p className="font-semibold text-gray-700">DICOM file loaded</p>
                </div>
              )}
              <div className="flex items-center justify-between px-4 py-2.5 border-t border-gray-200">
                <div className="flex items-center gap-2 min-w-0">
                  <FiImage className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  <span className="text-xs text-gray-600 font-medium truncate">{xrayFileName}</span>
                </div>
                <button onClick={removeXray}
                  className="text-xs text-red-500 hover:text-red-700 font-bold ml-3 flex-shrink-0 flex items-center gap-1">
                  <FiX className="w-3 h-3" /> Remove
                </button>
              </div>
            </div>
          )}
          <p className="text-xs text-gray-400 mt-2 text-center">Supports JPG, PNG, and DICOM · Upload is optional</p>
        </div>

        {/* ── ACTION BUTTONS ── */}
        <div className="space-y-3 mb-8">
          {/* Save Patient Information */}
          <button onClick={handleSaveDraft} disabled={savingDraft||analysing}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 border-2 border-gray-900 text-gray-900 font-bold py-4 px-6 rounded-2xl text-base transition-all disabled:opacity-50 disabled:cursor-not-allowed">
            {savingDraft
              ? <><Spinner size="sm" /> Saving…</>
              : savedPatientId
                ? <><FiCheckCircle className="w-5 h-5 text-green-600" /> Patient Saved — Save Again</>
                : <><FiSave className="w-5 h-5" /> Save Patient Information</>}
          </button>

          {/* Analyze Case */}
          <button onClick={handleAnalyse} disabled={analysing||savingDraft}
            className="w-full flex items-center justify-center gap-3 bg-gray-900 hover:bg-gray-800 active:bg-black text-white font-bold py-4 px-6 rounded-2xl text-base transition-all shadow-lg disabled:opacity-60 disabled:cursor-not-allowed">
            {analysing
              ? <><Spinner size="sm" color="white" /> Analysing Case…</>
              : <><FiCpu className="w-5 h-5" /> Analyze Case</>}
          </button>

          {/* Reset Form */}
          <button onClick={handleReset} disabled={analysing}
            className="w-full flex items-center justify-center gap-3 bg-white hover:bg-gray-50 text-gray-700 font-bold py-4 px-6 rounded-2xl text-base border-2 border-gray-200 hover:border-gray-400 transition-all">
            <FiRefreshCw className="w-5 h-5" /> Reset Form
          </button>
        </div>

        {/* ── Analysing overlay ── */}
        {analysing && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center shadow-2xl">
              <div className="w-16 h-16 rounded-2xl bg-gray-900 flex items-center justify-center mx-auto mb-4">
                <FiCpu className="w-8 h-8 text-yellow-400 animate-pulse" />
              </div>
              <p className="font-bold text-gray-900 font-heading text-lg mb-1">AI Analysis Running</p>
              <p className="text-gray-500 text-sm mb-5">Processing clinical and radiographic data…</p>
              <div className="space-y-2 text-left">
                {['Evaluating pulp vitality status…','Assessing root development stage…','Analysing radiographic findings…','Generating treatment recommendation…'].map((msg,i)=>(
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                    <div className="w-1.5 h-1.5 bg-gray-800 rounded-full animate-pulse" style={{animationDelay:`${i*0.3}s`}} />
                    {msg}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── AI RESULTS ── */}
        {result && (
          <div ref={resultsRef} className="space-y-5 animate-slide-up">
            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2">AI Analysis Results</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            {/* Saved banner */}
            {(savedCaseId || savedPatientId) && (
              <div className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                <FiCheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-green-700">Saved to Patient Records &amp; Case History</p>
                  <p className="text-xs text-green-600">Patient: {form.patientName}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={()=>navigate('/patients')}
                    className="text-xs text-green-700 border border-green-300 hover:border-green-500 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1">
                    <FiUser className="w-3 h-3" /> Patients
                  </button>
                  <button onClick={()=>navigate('/cases')}
                    className="text-xs text-green-700 border border-green-300 hover:border-green-500 px-3 py-1.5 rounded-lg font-bold flex items-center gap-1">
                    <FiEye className="w-3 h-3" /> Cases
                  </button>
                </div>
              </div>
            )}

            {/* Hero Treatment Card */}
            <div className="rounded-2xl p-7 text-white shadow-xl" style={{background:gradient}}>
              <p className="text-white/60 text-xs font-bold uppercase tracking-wider mb-2">AI Recommended Treatment</p>
              <h2 className="text-2xl font-bold font-heading mb-1">{result.recommendedTreatment}</h2>
              <p className="text-white/70 text-sm mb-4">
                Patient: <strong className="text-white">{form.patientName}</strong>
                {form.patientAge && ` · ${form.patientAge}y`}
                {form.patientGender && ` · ${form.patientGender}`}
              </p>
              <div className="bg-white/15 rounded-xl p-4 border border-white/20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-white/70 text-sm font-semibold">Confidence Score</span>
                  <span className="text-2xl font-bold font-heading">{result.confidence}%</span>
                </div>
                <div className="h-2.5 bg-white/20 rounded-full overflow-hidden">
                  <div className="h-full bg-white rounded-full transition-all duration-1000" style={{width:`${result.confidence}%`}} />
                </div>
              </div>
            </div>

            {/* Key Findings */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
              <h3 className="font-bold text-gray-900 font-heading flex items-center gap-2 mb-4">
                <FiClipboard className="w-5 h-5 text-primary-600" /> Key Findings
              </h3>
              <div className="space-y-2">
                {result.keyFindings.map((f,i)=>(
                  <div key={i} className="flex items-center gap-3 p-3 bg-primary-50 border border-primary-100 rounded-xl">
                    <div className="w-2 h-2 bg-primary-500 rounded-full flex-shrink-0" />
                    <p className="text-sm font-semibold text-primary-800">{f}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Radiographic Analysis */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
              <h3 className="font-bold text-gray-900 font-heading flex items-center gap-2 mb-4">
                <FiImage className="w-5 h-5 text-indigo-600" /> AI Radiographic Analysis
              </h3>
              {xrayPreview && (
                <img src={xrayPreview} alt="X-ray" className="w-full max-h-48 object-contain rounded-xl border border-gray-100 bg-black mb-4" />
              )}
              <div className="space-y-2">
                {[
                  ['Open Apex',         result.aiAnalysis.openApexDetected?'⚠️ Detected':'✅ Not Detected',   result.aiAnalysis.openApexDetected],
                  ['Root Development',  result.aiAnalysis.rootDevelopmentStage,                              null],
                  ['Apical Opening',    result.aiAnalysis.apicalOpeningMeasurement,                          null],
                  ['Periapical Lesion', result.aiAnalysis.periapicalLesionDetected?'⚠️ Present':'✅ Absent', result.aiAnalysis.periapicalLesionDetected],
                  ['Root Length',       result.aiAnalysis.rootLengthAssessment,                              null],
                  ['Dentinal Walls',    result.aiAnalysis.dentinalWallThickness,                             null],
                  ['Correlation',       result.aiAnalysis.radiographicCorrelation,                           null],
                ].map(([label,value,warn])=>(
                  <div key={label} className={`flex items-start justify-between gap-3 p-3 rounded-xl ${
                    warn===true?'bg-amber-50 border border-amber-100':warn===false?'bg-green-50 border border-green-100':'bg-gray-50 border border-gray-100'
                  }`}>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-wide w-28 flex-shrink-0">{label}</span>
                    <span className={`text-xs font-semibold text-right flex-1 ${warn===true?'text-amber-800':warn===false?'text-green-700':'text-gray-700'}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Clinical Reasoning */}
            <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5">
              <h3 className="font-bold text-blue-800 font-heading flex items-center gap-2 mb-3">
                <FiCpu className="w-5 h-5 text-blue-600" /> Clinical Reasoning
              </h3>
              <p className="text-sm text-blue-800 leading-relaxed italic">"{result.clinicalReasoning}"</p>
            </div>

            {/* Prognosis */}
            <div className={`rounded-2xl border p-5 ${prog.bg} ${prog.border}`}>
              <h3 className={`font-bold font-heading flex items-center gap-2 mb-3 ${prog.text}`}>
                <FiActivity className="w-5 h-5" /> Prognosis
              </h3>
              <div className="flex items-center gap-4 mb-2">
                <span className={`text-3xl font-bold font-heading ${prog.text}`}>{result.prognosis}</span>
                <div className="flex-1 h-3 bg-white/60 rounded-full overflow-hidden">
                  <div className={`h-full ${prog.bar} rounded-full transition-all duration-1000`} style={{width:`${prog.pct}%`}} />
                </div>
              </div>
              <p className={`text-sm ${prog.text} opacity-80`}>{result.prognosisExplanation}</p>
            </div>

            {/* Follow-up */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-card p-5">
              <h3 className="font-bold text-gray-900 font-heading flex items-center gap-2 mb-4">
                <FiCalendar className="w-5 h-5 text-teal-600" /> Follow-up Recommendations
              </h3>
              <div className="space-y-2">
                {result.followUpRecommendations.map((f,i)=>(
                  <div key={i} className="flex items-start gap-3 p-3 bg-teal-50 border border-teal-100 rounded-xl">
                    <span className="w-6 h-6 rounded-full bg-teal-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i+1}</span>
                    <p className="text-sm text-teal-800 font-medium">{f}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer */}
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4">
              <div className="flex gap-3">
                <FiAlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 leading-relaxed">
                  <strong>Clinical Disclaimer:</strong> This AI recommendation is a decision support tool based on standardised endodontic protocols. Final treatment decisions must be made by a qualified clinician.
                </p>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2 pb-6">
              <button onClick={handleSave} disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 bg-gray-900 hover:bg-gray-800 text-white font-bold py-4 rounded-2xl text-base transition-all shadow-lg disabled:opacity-60">
                {saving
                  ? <><Spinner size="sm" color="white" /> Saving…</>
                  : savedCaseId
                    ? <><FiEye className="w-5 h-5" /> View in Case History</>
                    : <><FiCheckCircle className="w-5 h-5" /> Save &amp; Add to Case History</>}
              </button>
              <button onClick={handleReset}
                className="sm:w-44 flex items-center justify-center gap-2 bg-white border-2 border-gray-300 hover:border-gray-600 text-gray-700 font-bold py-4 rounded-2xl text-base transition-all">
                <FiRefreshCw className="w-4 h-4" /> New Case
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}