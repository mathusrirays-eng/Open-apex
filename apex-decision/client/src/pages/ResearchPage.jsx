import React from 'react';
import Layout from '../components/Layout';
import { FiBook, FiExternalLink } from 'react-icons/fi';

const sections = [
  {
    title: 'Background: Open Apex Management',
    content: `An open or immature apex (also termed blunderbuss canal) occurs when root development is incomplete at the time of pulp necrosis or irreversible pulpitis. This most commonly results from trauma, caries, or developmental anomalies affecting young permanent teeth. The challenge lies in the absence of an apical stop, which complicates traditional root canal obturation techniques.

The goal of treatment is to establish a sterile environment and either create an artificial apical barrier (apexification) or stimulate continued root development through biologically based regenerative procedures.`
  },
  {
    title: 'Regenerative Endodontic Procedures (REP)',
    content: `Regenerative endodontics represents a paradigm shift in the management of necrotic immature teeth. Based on tissue engineering principles — scaffold, stem cells, and growth factors — REP aims to replace damaged pulp-dentin complex with newly formed tissue.

The procedure involves disinfection with minimal instrumentation, placement of an intracanal antibiotic paste (triple antibiotic paste or double antibiotic paste — modified TAP), followed by induction of a blood clot scaffold from periapical tissues. A biocompatible coronal seal (MTA or Biodentine) is then placed.

Outcomes: Continued root development (thickening and lengthening) occurs in approximately 80% of cases. Resolution of apical periodontitis in >90%.`
  },
  {
    title: 'Apexification Procedures',
    content: `Apexification creates an apical barrier to facilitate obturation in teeth with wide open apices. Two main approaches exist:

1. Calcium Hydroxide Apexification: Traditional long-term approach (6-24 months). Multiple appointments required. Achieves calcific barrier in 74-100% of cases but weakens dentinal walls over time due to proteolytic enzyme inhibition.

2. MTA Apexification (Single-visit): Mineral Trioxide Aggregate placed as 4-5mm apical plug. Allows immediate obturation. Superior biocompatibility, antimicrobial properties, and sealing ability. Now considered the gold standard for apexification.

Biodentine is an emerging alternative with comparable sealing ability and superior handling properties.`
  },
  {
    title: 'Clinical Guidelines Summary (AAE 2016)',
    content: `The American Association of Endodontists recommends:

• For immature teeth with necrotic pulps: Regenerative endodontic procedures are the preferred treatment modality when patient factors permit.
• Copious irrigation with 1.5% NaOCl (to preserve stem cells of the apical papilla).
• 20-minute intracanal medication with modified triple antibiotic paste or calcium hydroxide.
• Induction of bleeding scaffold and placement of 3mm MTA/Biodentine collar.
• Follow-up at 6, 12, and 24 months for radiographic and clinical evaluation.
• Success criteria: resolution of symptoms, periapical healing, and evidence of continued root maturation.`
  },
];

const references = [
  { citation: 'AAE Clinical Considerations for REP (2016)', url: 'https://www.aae.org' },
  { citation: 'Diogenes A, et al. An update on clinical regenerative endodontics. Endodontic Topics. 2014;28(1):2-23.', url: '#' },
  { citation: 'Cvek M. Prognosis of luxated non-vital maxillary incisors treated with calcium hydroxide. Endod Dent Traumatol. 1992;8(2):45-55.', url: '#' },
  { citation: 'Torabinejad M, Turman M. Revitalization of tooth with necrotic pulp and open apex. JOE. 2011;37(4):571-574.', url: '#' },
  { citation: 'Murray PE, et al. Regenerative endodontics. JOE. 2007;33(4):377-390.', url: '#' },
  { citation: 'Hargreaves KM, et al. Regeneration potential of the young permanent tooth. JOE. 2008;34(7 Suppl):S51-S56.', url: '#' },
];

export default function ResearchPage() {
  return (
    <Layout>
      <div className="max-w-3xl mx-auto animate-slide-up">
        <div className="page-header">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center">
              <FiBook className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="page-title mb-0">Research & Guidelines</h1>
              <p className="page-subtitle">Evidence base for open apex management protocols</p>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {sections.map((s, i) => (
            <div key={i} className="card">
              <h2 className="text-lg font-bold font-heading text-gray-900 mb-4 pb-3 border-b border-gray-100">{s.title}</h2>
              <div className="prose prose-sm max-w-none">
                {s.content.split('\n\n').map((para, j) => (
                  <p key={j} className="text-gray-600 text-sm leading-relaxed mb-3 last:mb-0 whitespace-pre-line">{para}</p>
                ))}
              </div>
            </div>
          ))}

          <div className="card">
            <h2 className="text-lg font-bold font-heading text-gray-900 mb-4 pb-3 border-b border-gray-100">Key References</h2>
            <div className="space-y-3">
              {references.map((r, i) => (
                <div key={i} className="flex items-start gap-3 p-3 bg-gray-50 rounded-xl">
                  <span className="text-xs font-bold text-primary-600 bg-primary-100 rounded-full w-6 h-6 flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                  <div className="flex-1">
                    <p className="text-sm text-gray-700">{r.citation}</p>
                  </div>
                  {r.url !== '#' && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-primary-500 hover:text-primary-700 flex-shrink-0">
                      <FiExternalLink className="w-4 h-4" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
