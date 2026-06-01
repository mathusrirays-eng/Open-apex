/**
 * Standardized Clinical Decision Tree for Management of Open Apex Cases
 * Based on AAE Guidelines and Evidence-Based Endodontics
 */

export const decisionTree = {
  id: 'root',
  question: 'Is the tooth vital (pulp vitality present)?',
  field: 'vitalityStatus',
  yes: {
    id: 'vital_yes',
    question: 'Is there evidence of trauma history?',
    field: 'traumaHistory',
    yes: {
      id: 'trauma_yes',
      question: 'Is there a periapical lesion present?',
      field: 'periapicalLesion',
      yes: {
        id: 'trauma_lesion',
        question: 'Is root development less than 50% complete?',
        field: 'rootDevelopment',
        trueCondition: 'less_than_50',
        true: {
          id: 'outcome_regen_1',
          outcome: 'Regenerative Endodontics',
          rationale: 'Immature root with periapical lesion post-trauma. Regenerative procedures recommended to allow continued root development.',
          urgency: 'urgent',
          confidence: 92
        },
        false: {
          id: 'outcome_followup_1',
          outcome: 'Follow-Up Monitoring',
          rationale: 'Vital tooth with trauma history and periapical lesion but adequate root development. Monitor for resolution; consider CBCT evaluation.',
          urgency: 'routine',
          confidence: 78
        }
      },
      no: {
        id: 'outcome_followup_2',
        outcome: 'Follow-Up Monitoring',
        rationale: 'Vital tooth with trauma history but no periapical lesion. Regular monitoring every 3-6 months recommended.',
        urgency: 'routine',
        confidence: 85
      }
    },
    no: {
      id: 'no_trauma',
      question: 'Is patient age < 18 years?',
      field: 'patientAge',
      trueCondition: 'under_18',
      true: {
        id: 'young_vital',
        outcome: 'Follow-Up Monitoring',
        rationale: 'Young patient with vital tooth and open apex — normal physiological development. Routine monitoring recommended.',
        urgency: 'routine',
        confidence: 95
      },
      false: {
        id: 'adult_vital',
        outcome: 'Specialist Referral',
        rationale: 'Adult patient with vital tooth and open apex without trauma. Unusual presentation requiring specialist evaluation.',
        urgency: 'semi-urgent',
        confidence: 80
      }
    }
  },
  no: {
    id: 'non_vital',
    question: 'Is there active infection present?',
    field: 'infectionPresence',
    yes: {
      id: 'infected',
      question: 'Is root development < 2/3 complete (wide apical diameter)?',
      field: 'apicalDiameter',
      trueCondition: 'wide',
      true: {
        id: 'immature_infected',
        question: 'Is the patient immunocompromised or medically compromised?',
        field: 'medicallyCompromised',
        yes: {
          id: 'outcome_referral_1',
          outcome: 'Specialist Referral',
          rationale: 'Infected immature tooth in medically compromised patient. Specialist management needed for safe regenerative procedures.',
          urgency: 'urgent',
          confidence: 91
        },
        no: {
          id: 'outcome_regen_2',
          outcome: 'Regenerative Endodontics',
          rationale: 'Non-vital infected immature tooth. Regenerative endodontic procedure (REP) indicated with antibiotics and proper disinfection protocol.',
          urgency: 'urgent',
          confidence: 88
        }
      },
      false: {
        id: 'mature_infected',
        question: 'Is the apical diameter ≥ 1mm (blunderbuss apex)?',
        field: 'apicalDiameterSize',
        trueCondition: 'blunderbuss',
        true: {
          id: 'outcome_apexification',
          outcome: 'Apexification',
          rationale: 'Non-vital tooth with infected canal and blunderbuss apex. MTA apexification or calcium hydroxide apexification indicated.',
          urgency: 'urgent',
          confidence: 93
        },
        false: {
          id: 'outcome_rct',
          outcome: 'Root Canal Treatment',
          rationale: 'Non-vital infected tooth with near-complete root development. Conventional RCT with appropriate obturation indicated.',
          urgency: 'urgent',
          confidence: 90
        }
      }
    },
    no: {
      id: 'non_vital_no_infection',
      question: 'Is there a periapical lesion on radiograph?',
      field: 'periapicalLesion',
      yes: {
        id: 'lesion_no_infection',
        question: 'Is root development < 50% complete?',
        field: 'rootDevelopmentLevel',
        trueCondition: 'very_immature',
        true: {
          id: 'outcome_regen_3',
          outcome: 'Regenerative Endodontics',
          rationale: 'Very immature tooth with periapical lesion. Regenerative approach gives best chance of continued root maturation.',
          urgency: 'semi-urgent',
          confidence: 87
        },
        false: {
          id: 'apexification_or_regen',
          question: 'Is patient compliant and systemically healthy?',
          field: 'patientCompliance',
          yes: {
            id: 'outcome_regen_4',
            outcome: 'Regenerative Endodontics',
            rationale: 'Non-vital tooth with lesion in compliant patient. REP preferred for potential root thickening and continued development.',
            urgency: 'semi-urgent',
            confidence: 82
          },
          no: {
            id: 'outcome_apexification_2',
            outcome: 'Apexification',
            rationale: 'Non-vital tooth with lesion in non-compliant patient. Single-visit MTA apexification reduces follow-up requirements.',
            urgency: 'semi-urgent',
            confidence: 79
          }
        }
      },
      no: {
        id: 'outcome_monitoring',
        outcome: 'Follow-Up Monitoring',
        rationale: 'Non-vital tooth without infection or periapical lesion — early diagnosis. Close monitoring with 3-month recall and CBCT if indicated.',
        urgency: 'routine',
        confidence: 75
      }
    }
  }
};

export const OUTCOMES = {
  'Regenerative Endodontics': {
    color: 'teal',
    icon: '🌱',
    description: 'Regenerative endodontic procedures aim to replace damaged pulp tissue with regenerated tissue, allowing continued root development.',
    steps: [
      'Remove infection with minimal instrumentation',
      'Irrigate with NaOCl and EDTA',
      'Apply antibiotic paste (TAP or modified TAP)',
      'Induce bleeding to create blood clot scaffold',
      'Place MTA or Biodentine cervically',
      'Restore coronally with composite',
    ]
  },
  'Apexification': {
    color: 'blue',
    icon: '🦷',
    description: 'Apexification creates an apical barrier to allow obturation of an immature root with wide open apex.',
    steps: [
      'Debride canal with copious irrigation',
      'Dry canal thoroughly',
      'Place MTA plug (4-5mm) at apex',
      'Verify placement with radiograph',
      'Restore with glass ionomer and composite',
      'Review at 3, 6, and 12 months',
    ]
  },
  'Root Canal Treatment': {
    color: 'purple',
    icon: '🔧',
    description: 'Conventional endodontic treatment with full mechanical and chemical debridement followed by three-dimensional obturation.',
    steps: [
      'Access cavity preparation',
      'Working length determination with CBCT',
      'Careful apical enlargement (avoid perforation)',
      'Irrigation with NaOCl, EDTA, CHX',
      'Obturation with appropriate technique',
      'Coronal seal and restoration',
    ]
  },
  'Follow-Up Monitoring': {
    color: 'green',
    icon: '📋',
    description: 'Regular clinical and radiographic monitoring to track changes and guide future treatment decisions.',
    steps: [
      'Baseline clinical and radiographic documentation',
      '3-month recall for clinical examination',
      '6-month radiographic review',
      'CBCT if periapical changes suspected',
      'Reassess treatment need at each visit',
    ]
  },
  'Specialist Referral': {
    color: 'orange',
    icon: '🏥',
    description: 'Complex case requiring specialist endodontist or multidisciplinary team management.',
    steps: [
      'Document full clinical and radiographic records',
      'Write detailed referral letter',
      'Provide interim pain management',
      'Communicate urgency to specialist',
      'Follow up on specialist recommendations',
    ]
  }
};

export function evaluateDecisionTree(inputs) {
  const path = [];
  let current = decisionTree;
  
  function evaluate(node) {
    if (node.outcome) {
      path.push({ type: 'outcome', label: node.outcome, id: node.id });
      return {
        outcome: node.outcome,
        rationale: node.rationale,
        urgency: node.urgency,
        confidence: node.confidence,
        details: OUTCOMES[node.outcome],
        path
      };
    }

    path.push({ type: 'question', label: node.question, id: node.id, field: node.field });
    
    const value = inputs[node.field];
    let branch;

    if (node.trueCondition) {
      let isTrue = false;
      if (node.trueCondition === 'under_18') isTrue = parseInt(value) < 18;
      else if (node.trueCondition === 'less_than_50') isTrue = value === 'less_50';
      else if (node.trueCondition === 'very_immature') isTrue = value === 'less_50' || value === 'less_25';
      else if (node.trueCondition === 'wide') isTrue = value === 'wide' || value === 'blunderbuss';
      else if (node.trueCondition === 'blunderbuss') isTrue = value === 'blunderbuss';
      branch = isTrue ? node.true : node.false;
    } else {
      const isYes = value === true || value === 'yes' || value === 'true';
      branch = isYes ? node.yes : node.no;
    }

    if (!branch) {
      return { outcome: 'Follow-Up Monitoring', rationale: 'Insufficient data for full analysis. Monitoring recommended.', urgency: 'routine', confidence: 60, details: OUTCOMES['Follow-Up Monitoring'], path };
    }

    return evaluate(branch);
  }

  return evaluate(current);
}
