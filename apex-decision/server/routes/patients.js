const router = require('express').Router();
const Patient = require('../models/Patient');
const AuditLog = require('../models/AuditLog');
const { auth } = require('../middleware/auth');

router.use(auth);

// Get all patients
router.get('/', async (req, res) => {
  try {
    const { search, limit = 50, skip = 0 } = req.query;
    let query = {};
    if (search) query.$text = { $search: search };
    const patients = await Patient.find(query).sort({ createdAt: -1 }).limit(Number(limit)).skip(Number(skip));
    const total = await Patient.countDocuments(query);
    res.json({ patients, total });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Get one patient
router.get('/:id', async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    res.json(patient);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Create patient
router.post('/', async (req, res) => {
  try {
    const patient = await Patient.create({ ...req.body, createdBy: req.user._id });
    await AuditLog.create({ action: 'Patient created', user: req.user.email, userId: req.user._id, details: { patientName: patient.patientName } });
    res.status(201).json(patient);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Update patient
router.put('/:id', async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!patient) return res.status(404).json({ message: 'Patient not found' });
    await AuditLog.create({ action: 'Patient updated', user: req.user.email, userId: req.user._id });
    res.json(patient);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// Delete patient
router.delete('/:id', async (req, res) => {
  try {
    await Patient.findByIdAndDelete(req.params.id);
    await AuditLog.create({ action: 'Patient deleted', user: req.user.email, userId: req.user._id });
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
