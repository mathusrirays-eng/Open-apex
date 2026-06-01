/**
 * OpenApex AI — MongoDB Schema Documentation
 * ============================================
 * Database: openapex
 */

const schemas = {
  users: {
    collection: 'users',
    fields: {
      _id: 'ObjectId (auto)',
      userId: 'String (USR + timestamp, unique)',
      name: 'String (required)',
      email: 'String (required, unique, lowercase)',
      passwordHash: 'String (bcrypt, required)',
      role: 'String (enum: admin|doctor|viewer, default: doctor)',
      createdAt: 'Date (auto)',
      updatedAt: 'Date (auto)',
    }
  },

  patients: {
    collection: 'patients',
    fields: {
      _id: 'ObjectId (auto)',
      patientId: 'String (PAT + timestamp, unique)',
      patientName: 'String (required)',
      age: 'Number (1-120, required)',
      gender: 'String (enum: Male|Female|Other, required)',
      chiefComplaint: 'String',
      diagnosis: 'String',
      treatmentDecision: 'String',
      createdBy: 'ObjectId (ref: User)',
      createdAt: 'Date (auto)',
      updatedAt: 'Date (auto)',
    },
    indexes: ['$text on patientName, chiefComplaint, diagnosis']
  },

  cases: {
    collection: 'cases',
    fields: {
      _id: 'ObjectId (auto)',
      caseId: 'String (CASE + timestamp, unique)',
      patientId: 'ObjectId (ref: Patient, nullable)',
      symptoms: '[String]',
      radiographicFindings: 'String',
      clinicalFindings: 'String',
      pulpStatus: 'String (enum: Vital|Non-Vital|Unknown)',
      apexStatus: 'String',
      periapicalLesion: 'Boolean',
      traumaHistory: 'Boolean',
      rootDevelopment: 'String',
      diagnosis: 'String',
      recommendedTreatment: 'String',
      confidenceScore: 'Number (0-100)',
      createdBy: 'ObjectId (ref: User)',
      createdAt: 'Date (auto)',
    }
  },

  auditlogs: {
    collection: 'auditlogs',
    fields: {
      _id: 'ObjectId (auto)',
      action: 'String (required)',
      user: 'String (email)',
      userId: 'ObjectId (ref: User)',
      details: 'Mixed',
      timestamp: 'Date (default: now)',
    }
  }
};

module.exports = schemas;
