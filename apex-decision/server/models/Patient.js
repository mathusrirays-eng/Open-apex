const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  patientId: { type: String, unique: true, default: () => 'PAT' + Date.now() },
  patientName: { type: String, required: true, trim: true },
  age: { type: Number, required: true, min: 1, max: 120 },
  gender: { type: String, enum: ['Male', 'Female', 'Other'], required: true },
  chiefComplaint: { type: String, trim: true },
  diagnosis: { type: String, trim: true },
  treatmentDecision: { type: String, trim: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

patientSchema.index({ patientName: 'text', chiefComplaint: 'text', diagnosis: 'text' });

module.exports = mongoose.model('Patient', patientSchema);
