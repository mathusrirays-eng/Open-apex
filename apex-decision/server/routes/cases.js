const router = require('express').Router();
const Case = require('../models/Case');
const AuditLog = require('../models/AuditLog');
const { auth } = require('../middleware/auth');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { patientId, limit = 100 } = req.query;
    const query = patientId ? { patientId } : {};
    const cases = await Case.find(query)
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .populate('patientId', 'patientName age gender')
      .select('-xrayImageBase64'); // exclude large base64 from list view
    const total = await Case.countDocuments(query);
    res.json({ cases, total });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const c = await Case.findById(req.params.id)
      .populate('patientId', 'patientName age gender');
    if (!c) return res.status(404).json({ message: 'Case not found' });
    res.json(c);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/', async (req, res) => {
  try {
    const c = await Case.create({ ...req.body, createdBy: req.user._id });
    await AuditLog.create({
      action: 'Case created',
      user: req.user.email,
      userId: req.user._id,
      details: { treatment: c.recommendedTreatment, patient: c.patientName }
    });
    res.status(201).json(c);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.put('/:id', async (req, res) => {
  try {
    const c = await Case.findByIdAndUpdate(
      req.params.id,
      { ...req.body },
      { new: true, runValidators: false }
    );
    if (!c) return res.status(404).json({ message: 'Case not found' });
    await AuditLog.create({
      action: 'Case updated',
      user: req.user.email,
      userId: req.user._id,
      details: { treatment: c.recommendedTreatment, patient: c.patientName }
    });
    res.json(c);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await Case.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
