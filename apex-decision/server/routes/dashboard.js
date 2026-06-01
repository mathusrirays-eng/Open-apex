const router = require('express').Router();
const User = require('../models/User');
const Patient = require('../models/Patient');
const Case = require('../models/Case');
const { auth } = require('../middleware/auth');

router.use(auth);

router.get('/stats', async (req, res) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const [totalPatients, totalCases, totalUsers, thisMonth] = await Promise.all([
      Patient.countDocuments(),
      Case.countDocuments(),
      User.countDocuments(),
      Case.countDocuments({ createdAt: { $gte: startOfMonth } }),
    ]);
    res.json({ totalPatients, totalCases, totalUsers, thisMonth, totalAssessments: totalCases });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
