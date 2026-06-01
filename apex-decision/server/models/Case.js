const mongoose = require('mongoose');

const caseSchema = new mongoose.Schema({
  caseId: { type: String, unique: true, default: () => 'CASE' + Date.now() },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', default: null },
  symptoms: [{ type: String }],
  radiographicFindings: { type: String },
  clinicalFindings: { type: String },
  pulpStatus: { type: String, enum: ['Vital', 'Non-Vital', 'Unknown'], default: 'Unknown' },
  apexStatus: { type: String },
  periapicalLesion: { type: Boolean, default: false },
  traumaHistory: { type: Boolean, default: false },
  rootDevelopment: { type: String },
  diagnosis: { type: String },
  recommendedTreatment: { type: String },
  confidenceScore: { type: Number, min: 0, max: 100 },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Case', caseSchema);
