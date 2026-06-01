require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Patient = require('./models/Patient');
const Case = require('./models/Case');
const AuditLog = require('./models/AuditLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/openapex';

const treatments = [
  'Regenerative Endodontics', 'Apexification', 'Root Canal Treatment',
  'Follow-Up Monitoring', 'Specialist Referral'
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear
  await Promise.all([User.deleteMany(), Patient.deleteMany(), Case.deleteMany(), AuditLog.deleteMany()]);
  console.log('Cleared existing data');

  // Users
  const adminHash = await bcrypt.hash('admin123', 12);
  const doctorHash = await bcrypt.hash('doctor123', 12);
  const admin = await User.create({ name: 'Dr. Admin User', email: 'admin@openapex.com', passwordHash: adminHash, role: 'admin' });
  const doctor = await User.create({ name: 'Dr. Sarah Johnson', email: 'doctor@openapex.com', passwordHash: doctorHash, role: 'doctor' });
  const doctor2 = await User.create({ name: 'Dr. Raj Patel', email: 'raj@openapex.com', passwordHash: doctorHash, role: 'doctor' });
  console.log('✅ Users created');

  // Patients
  const patientData = [
    { patientName: 'Arjun Kumar', age: 11, gender: 'Male', chiefComplaint: 'Pain and swelling upper front tooth after fall', diagnosis: 'Traumatic pulp necrosis, open apex' },
    { patientName: 'Priya Sharma', age: 9, gender: 'Female', chiefComplaint: 'Discolored upper central incisor', diagnosis: 'Non-vital immature tooth' },
    { patientName: 'Mohammed Al-Rashid', age: 14, gender: 'Male', chiefComplaint: 'Chronic abscess upper right', diagnosis: 'Infected immature permanent tooth' },
    { patientName: 'Ananya Reddy', age: 8, gender: 'Female', chiefComplaint: 'Swelling and pain lower left', diagnosis: 'Acute apical abscess' },
    { patientName: 'Karan Singh', age: 16, gender: 'Male', chiefComplaint: 'Routine check, developmental anomaly noted', diagnosis: 'Dens invaginatus, open apex' },
    { patientName: 'Kavitha Nair', age: 12, gender: 'Female', chiefComplaint: 'Trauma — bicycle accident 3 months ago', diagnosis: 'Pulp necrosis post-trauma' },
    { patientName: 'Ravi Chandran', age: 10, gender: 'Male', chiefComplaint: 'Sensitivity and mild pain', diagnosis: 'Reversible pulpitis, open apex' },
    { patientName: 'Deepika Iyer', age: 7, gender: 'Female', chiefComplaint: 'Asymptomatic, incidental finding on OPG', diagnosis: 'Non-vital tooth, no lesion' },
  ];

  const patients = await Patient.insertMany(patientData.map(p => ({ ...p, createdBy: doctor._id })));
  console.log('✅ Patients created');

  // Cases
  const caseData = patients.map((p, i) => ({
    patientId: p._id,
    symptoms: i % 3 === 0 ? ['Pain on biting', 'Swelling'] : i % 3 === 1 ? ['Spontaneous pain', 'Discoloration'] : ['Asymptomatic'],
    pulpStatus: i % 2 === 0 ? 'Non-Vital' : 'Vital',
    apexStatus: i % 4 === 0 ? 'blunderbuss' : i % 4 === 1 ? 'wide' : 'moderate',
    periapicalLesion: i % 2 === 0,
    traumaHistory: i < 3,
    rootDevelopment: i % 3 === 0 ? 'less_50' : i % 3 === 1 ? '50_75' : 'more_75',
    diagnosis: p.diagnosis,
    recommendedTreatment: treatments[i % treatments.length],
    confidenceScore: 72 + (i * 5) % 23,
    radiographicFindings: 'Open apex with wide apical diameter. Root development incomplete.',
    clinicalFindings: p.chiefComplaint,
    createdBy: doctor._id,
  }));

  await Case.insertMany(caseData);
  console.log('✅ Cases created');

  // Audit logs
  await AuditLog.insertMany([
    { action: 'System initialized', user: 'system', timestamp: new Date() },
    { action: 'Seed data loaded', user: 'admin@openapex.com', timestamp: new Date() },
    { action: 'User login', user: 'admin@openapex.com', timestamp: new Date() },
    { action: 'Patient created', user: 'doctor@openapex.com', timestamp: new Date() },
    { action: 'Case assessment completed', user: 'doctor@openapex.com', timestamp: new Date() },
  ]);
  console.log('✅ Audit logs created');

  console.log('\n🎉 Database seeded successfully!');
  console.log('📋 Login credentials:');
  console.log('   Admin: admin@openapex.com / admin123');
  console.log('   Doctor: doctor@openapex.com / doctor123');
  process.exit(0);
}

seed().catch(err => { console.error('Seed error:', err); process.exit(1); });
