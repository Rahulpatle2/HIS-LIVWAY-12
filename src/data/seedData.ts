import type { CatalogTest, PatientRecord, QuickPickDrug } from '../types/clinical';

export const BACKGROUND_IMAGE_PATH = '/src/assets/images/health_bg_pattern_1798723424175.jpg';

export const ICD10_CATALOG: string[] = [
  'J18.9 — Community-acquired pneumonia, unspecified',
  'J44.1 — COPD with acute exacerbation',
  'E11.65 — Type 2 diabetes mellitus with hyperglycemia',
  'I50.9 — Heart failure, unspecified',
  'N39.0 — Urinary tract infection, site not specified',
  'A09 — Infectious gastroenteritis and colitis',
  'J20.9 — Acute bronchitis, unspecified',
  'I10 — Essential (primary) hypertension',
  'K35.80 — Unspecified acute appendicitis',
  'A97.0 — Dengue fever without warning signs',
  'N17.9 — Acute kidney failure, unspecified',
  'R50.9 — Fever, unspecified',
];

export const DRUG_MASTER: {
  name: string;
  defaultDose: string;
  defaultUnit: 'mg' | 'g' | 'mcg' | 'mL' | 'IU' | 'U';
  defaultRoute: 'Oral' | 'IV' | 'IM' | 'SC' | 'Inhalation';
  allergyClass?: string;
  isHighAlert?: boolean;
}[] = [
  { name: 'Paracetamol (Acetaminophen)', defaultDose: '650', defaultUnit: 'mg', defaultRoute: 'Oral' },
  { name: 'Pantoprazole', defaultDose: '40', defaultUnit: 'mg', defaultRoute: 'IV' },
  { name: 'Ondansetron', defaultDose: '4', defaultUnit: 'mg', defaultRoute: 'IV' },
  { name: 'Salbutamol Nebulisation', defaultDose: '2.5', defaultUnit: 'mg', defaultRoute: 'Inhalation' },
  {
    name: 'Amoxicillin + Clavulanate',
    defaultDose: '1.2',
    defaultUnit: 'g',
    defaultRoute: 'IV',
    allergyClass: 'Penicillin',
  },
  {
    name: 'Piperacillin + Tazobactam',
    defaultDose: '4.5',
    defaultUnit: 'g',
    defaultRoute: 'IV',
    allergyClass: 'Penicillin',
  },
  {
    name: 'Ampicillin',
    defaultDose: '500',
    defaultUnit: 'mg',
    defaultRoute: 'IV',
    allergyClass: 'Penicillin',
  },
  { name: 'Ceftriaxone', defaultDose: '1', defaultUnit: 'g', defaultRoute: 'IV' },
  { name: 'Azithromycin', defaultDose: '500', defaultUnit: 'mg', defaultRoute: 'Oral' },
  { name: 'Insulin Regular', defaultDose: '6', defaultUnit: 'U', defaultRoute: 'SC', isHighAlert: true },
  { name: 'Metformin', defaultDose: '500', defaultUnit: 'mg', defaultRoute: 'Oral' },
  { name: 'Furosemide', defaultDose: '40', defaultUnit: 'mg', defaultRoute: 'IV' },
  { name: 'Heparin Unfractionated', defaultDose: '5000', defaultUnit: 'IU', defaultRoute: 'SC', isHighAlert: true },
  { name: 'Doxycycline', defaultDose: '100', defaultUnit: 'mg', defaultRoute: 'Oral' },
  { name: 'Levofloxacin', defaultDose: '500', defaultUnit: 'mg', defaultRoute: 'IV' },
  { name: 'Amlodipine', defaultDose: '5', defaultUnit: 'mg', defaultRoute: 'Oral' },
];

export const QUICK_PICK_DRUGS: QuickPickDrug[] = [
  {
    label: 'Paracetamol 650 mg',
    drug: 'Paracetamol (Acetaminophen)',
    dose: '650',
    unit: 'mg',
    route: 'Oral',
    freq: 'SOS',
    duration: '5',
    instruction: 'PRN for fever > 100.4 °F; max 4 doses / 24h',
  },
  {
    label: 'Pantoprazole 40 mg IV',
    drug: 'Pantoprazole',
    dose: '40',
    unit: 'mg',
    route: 'IV',
    freq: 'OD',
    duration: '5',
    instruction: 'Slow IV bolus before breakfast',
  },
  {
    label: 'Ondansetron 4 mg IV',
    drug: 'Ondansetron',
    dose: '4',
    unit: 'mg',
    route: 'IV',
    freq: 'SOS',
    duration: '3',
    instruction: 'PRN for nausea or vomiting; min interval 8h',
  },
  {
    label: 'Salbutamol Neb 2.5 mg',
    drug: 'Salbutamol Nebulisation',
    dose: '2.5',
    unit: 'mg',
    route: 'Inhalation',
    freq: 'TDS',
    duration: '5',
    instruction: 'Nebulise with 2 mL normal saline',
  },
  {
    label: 'Amoxi-Clav 1.2 g IV',
    drug: 'Amoxicillin + Clavulanate',
    dose: '1.2',
    unit: 'g',
    route: 'IV',
    freq: 'TDS',
    duration: '5',
    instruction: 'Slow IV infusion over 30 min',
    allergyClass: 'Penicillin',
  },
];

export const LAB_TESTS: CatalogTest[] = [
  { chipLabel: 'CBC', name: 'Complete Blood Count (CBC)', category: 'LAB' },
  { chipLabel: 'CRP', name: 'C-Reactive Protein (CRP)', category: 'LAB' },
  { chipLabel: 'RFT / Electrolytes', name: 'Renal Function Test (RFT)', category: 'LAB' },
  { chipLabel: 'LFT', name: 'Liver Function Test (LFT)', category: 'LAB' },
  { chipLabel: 'HbA1c', name: 'HbA1c', category: 'LAB' },
  { chipLabel: 'Sputum C&S', name: 'Sputum Culture & Sensitivity', category: 'LAB' },
  { chipLabel: 'Blood Culture', name: 'Blood Culture (2 sets)', category: 'LAB' },
  { chipLabel: 'ABG', name: 'Arterial Blood Gas (ABG)', category: 'LAB' },
];

export const RAD_CARD_TESTS: CatalogTest[] = [
  { chipLabel: 'Chest X-Ray PA', name: 'Chest X-Ray (PA View)', category: 'RAD' },
  { chipLabel: '12-Lead ECG', name: '12-Lead ECG', category: 'CARD' },
  { chipLabel: 'HRCT Thorax', name: 'HRCT Thorax', category: 'RAD' },
  { chipLabel: 'USG Abdomen', name: 'USG Abdomen & Pelvis', category: 'RAD' },
  { chipLabel: '2D Echo', name: '2D Echocardiogram', category: 'CARD' },
];

export const EXTRA_CATALOG_TESTS: CatalogTest[] = [
  { chipLabel: 'D-Dimer', name: 'D-Dimer (Quantitative)', category: 'LAB' },
  { chipLabel: 'Procalcitonin', name: 'Serum Procalcitonin', category: 'LAB' },
  { chipLabel: 'Troponin I', name: 'High-Sensitivity Troponin I', category: 'LAB' },
  { chipLabel: 'Urine R/M', name: 'Urine Routine & Microscopy', category: 'LAB' },
  { chipLabel: 'Lipid Profile', name: 'Fasting Lipid Profile', category: 'LAB' },
  { chipLabel: 'CT Brain', name: 'NCCT Brain', category: 'RAD' },
];

const defaultRightsUnchecked = {
  patient: false,
  drug: false,
  dose: false,
  route: false,
  time: false,
};

const defaultRightsChecked = {
  patient: true,
  drug: true,
  dose: true,
  route: true,
  time: true,
};

export const INITIAL_PATIENTS: PatientRecord[] = [
  {
    id: 'pat-rk',
    initials: 'RK',
    name: 'Ramesh Kulkarni',
    age: 58,
    sex: 'Male',
    uhid: '000123',
    ipNumber: '4567',
    bed: '12',
    weightKg: 72,
    department: 'General Medicine',
    allergies: ['Penicillin'],
    npoStatus: 'NPO till 12:00',
    admissionDay: 3,
    admissionNote: {
      chiefComplaints:
        'High-grade fever with chills and productive cough for 4 days; mild exertional breathlessness since yesterday.',
      hpi: 'Gradual onset fever peaking at 101.6 °F in evenings, yellowish sputum, no hemoptysis or chest pain. Took oral paracetamol at home with partial relief.',
      pastHistory:
        'Type 2 Diabetes Mellitus (6 yrs, on Metformin 500 mg BD). Known Penicillin allergy (urticaria).',
      examination:
        'Alert, oriented. Right infrascapular crepitations on auscultation; S1 S2 normal, abdomen soft.',
      vitals: {
        temp: '100.4',
        pulse: '92',
        bp: '134/84',
        spo2: '97',
        rr: '18',
        recordedAt: '12:35 PM',
      },
      diagnosis: 'J18.9 — Community-acquired pneumonia, unspecified',
      condition: 'Stable',
      diet: 'Soft diabetic diet (1800 kcal)',
      planOfCare:
        'Start non-penicillin empirical IV antibiotics, IV hydration, 4-hourly vitals & SpO2 monitoring, CBC/CRP/Chest X-ray PA view.',
      status: 'draft',
      lastSavedAt: '12:48 PM',
    },
    medicationOrders: [
      {
        id: 'ord-rk-1',
        drug: 'Inj. Ceftriaxone',
        dose: '1',
        unit: 'g',
        route: 'IV',
        freq: 'BD',
        duration: '5',
        instruction: 'Slow IV over 15 min in 100 mL NS',
      },
      {
        id: 'ord-rk-2',
        drug: 'Tab. Azithromycin',
        dose: '500',
        unit: 'mg',
        route: 'Oral',
        freq: 'OD',
        duration: '5',
        instruction: '1 hr before meals',
      },
    ],
    medicationOrdersSigned: false,
    investigations: [
      {
        id: 'inv-rk-1',
        name: 'Complete Blood Count (CBC)',
        chipLabel: 'CBC',
        category: 'LAB',
        priority: 'Routine',
      },
      {
        id: 'inv-rk-2',
        name: 'C-Reactive Protein (CRP)',
        chipLabel: 'CRP',
        category: 'LAB',
        priority: 'Routine',
      },
      {
        id: 'inv-rk-3',
        name: 'Chest X-Ray (PA View)',
        chipLabel: 'Chest X-Ray PA',
        category: 'RAD',
        priority: 'Routine',
      },
    ],
    investigationsSigned: false,
    investigationClinicalNotes:
      'Fever & productive cough x 4 days; right infrascapular crepitations. Rule out consolidation.',
    investigationPriority: 'Routine',
    vitalsHistory: [
      { label: '20:00', temp: 101.2, pulse: 98, bpSys: 126, bpDia: 78, spo2: 95, rr: 22 },
      { label: '00:00', temp: 100.8, pulse: 95, bpSys: 130, bpDia: 82, spo2: 96, rr: 21 },
      { label: '04:00', temp: 100.5, pulse: 92, bpSys: 128, bpDia: 79, spo2: 97, rr: 20 },
      { label: '08:00', temp: 100.4, pulse: 89, bpSys: 132, bpDia: 82, spo2: 97, rr: 19 },
      { label: '12:30', temp: 100.1, pulse: 86, bpSys: 128, bpDia: 80, spo2: 98, rr: 18 },
    ],
    fluidBalance: { intakeMl: 2100, outputMl: 1750 },
    results: [
      { id: 'res-rk-1', name: 'WBC Count', value: '14.2 × 10³/µL', flag: 'High' },
      { id: 'res-rk-2', name: 'CRP (Quantitative)', value: '68 mg/L', flag: 'High' },
      { id: 'res-rk-3', name: 'Chest X-Ray PA', value: 'Right lower zone consolidation', flag: 'Reported' },
    ],
    wardRoundNote: {
      subjective:
        'Fever spikes reduced overnight; cough less distressing, able to take oral fluids well.',
      objective:
        'Afebrile trend (100.1 °F), SpO2 98% on room air. Reduced basal crepitations on right side.',
      assessment:
        'Right lower lobe CAP responding well to IV Ceftriaxone + Azithromycin; glycemic control stable.',
      plan:
        'Continue current IV antibiotics for 48h afebrile, encourage chest physiotherapy & oral hydration.',
      condition: 'Improving',
      actions: {
        continueMeds: true,
        changeMeds: false,
        newInvestigation: false,
        dietChange: false,
        crossConsultation: false,
        planDischarge: false,
      },
      status: 'draft',
    },
    marRows: [
      {
        id: 'mar-rk-cef',
        name: 'Ceftriaxone',
        dosageSummary: '1 g · IV · BD',
        route: 'IV',
        icon: 'vaccines',
        doses: [
          {
            id: 'd-rk-cef-1',
            medicationId: 'mar-rk-cef',
            slot: '10–12',
            scheduledTime: '10:00',
            administeredTime: '10:05',
            status: 'given',
            rights: { ...defaultRightsChecked },
          },
          {
            id: 'd-rk-cef-2',
            medicationId: 'mar-rk-cef',
            slot: '20–06',
            scheduledTime: '22:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
      {
        id: 'mar-rk-ins',
        name: 'Insulin Regular',
        dosageSummary: '6 U · SC · TDS',
        route: 'SC',
        icon: 'syringe',
        isHighAlert: true,
        doses: [
          {
            id: 'd-rk-ins-1',
            medicationId: 'mar-rk-ins',
            slot: '06–10',
            scheduledTime: '07:30',
            administeredTime: '07:30',
            status: 'given',
            bloodSugar: '198',
            injectionSite: 'Arm',
            rights: { ...defaultRightsChecked },
          },
          {
            id: 'd-rk-ins-2',
            medicationId: 'mar-rk-ins',
            slot: '12–16',
            scheduledTime: '13:00',
            status: 'due',
            bloodSugar: '184',
            injectionSite: 'Abdomen',
            rights: { patient: true, drug: true, dose: true, route: false, time: false },
          },
          {
            id: 'd-rk-ins-3',
            medicationId: 'mar-rk-ins',
            slot: '16–20',
            scheduledTime: '19:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
      {
        id: 'mar-rk-pan',
        name: 'Pantoprazole',
        dosageSummary: '40 mg · Oral · OD',
        route: 'Oral',
        icon: 'pill',
        doses: [
          {
            id: 'd-rk-pan-1',
            medicationId: 'mar-rk-pan',
            slot: '06–10',
            scheduledTime: '06:00',
            administeredTime: '06:10',
            status: 'given',
            rights: { ...defaultRightsChecked },
          },
        ],
      },
      {
        id: 'mar-rk-met',
        name: 'Metformin',
        dosageSummary: '500 mg · Oral · BD',
        route: 'Oral',
        icon: 'pill',
        doses: [
          {
            id: 'd-rk-met-1',
            medicationId: 'mar-rk-met',
            slot: '10–12',
            scheduledTime: '10:30',
            status: 'held',
            reason: 'NPO',
            rights: { ...defaultRightsChecked },
          },
          {
            id: 'd-rk-met-2',
            medicationId: 'mar-rk-met',
            slot: '20–06',
            scheduledTime: '22:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
      {
        id: 'mar-rk-pcm',
        name: 'Paracetamol',
        dosageSummary: '1 g · IV · SOS',
        route: 'IV',
        icon: 'iv',
        isPrn: true,
        doses: [
          {
            id: 'd-rk-pcm-1',
            medicationId: 'mar-rk-pcm',
            slot: '10–12',
            scheduledTime: '09:15',
            administeredTime: '09:20',
            status: 'given',
            rights: { ...defaultRightsChecked },
          },
        ],
      },
    ],
  },
  {
    id: 'pat-ln',
    initials: 'LN',
    name: 'Lakshmi Nair',
    age: 64,
    sex: 'Female',
    uhid: '000248',
    ipNumber: '4571',
    bed: '13',
    weightKg: 61,
    department: 'General Medicine',
    allergies: ['Sulfa drugs'],
    admissionDay: 2,
    admissionNote: {
      chiefComplaints:
        'Worsening bilateral pedal edema and orthopnea for 3 days; fatigue on minimal exertion.',
      hpi: 'Known hypertensive and ischemic heart disease patient presenting with progressive shortness of breath requiring 2 pillows at night.',
      pastHistory: 'Hypertension (12 yrs), CAD s/p PTCA (2022). Sulfa allergy (rash).',
      examination: 'JVP elevated, bilateral basal fine crackles, grade 2 pitting pedal edema.',
      vitals: {
        temp: '98.6',
        pulse: '104',
        bp: '148/92',
        spo2: '93',
        rr: '24',
        recordedAt: '12:20 PM',
      },
      diagnosis: 'I50.9 — Heart failure, unspecified',
      condition: 'Serious',
      diet: 'Low salt cardiac diet (< 2 g Na/day)',
      planOfCare: 'IV loop diuretics, strict I/O charting, O2 titration to maintain SpO2 >= 94%, daily weight, serial RFT/electrolytes.',
      status: 'signed',
      lastSavedAt: '09:15 AM',
      signedBy: 'Dr. Priya Verma',
    },
    medicationOrders: [
      {
        id: 'ord-ln-1',
        drug: 'Inj. Furosemide',
        dose: '40',
        unit: 'mg',
        route: 'IV',
        freq: 'BD',
        duration: '3',
        instruction: 'Slow IV bolus over 2 min; monitor urine output',
      },
    ],
    medicationOrdersSigned: true,
    investigations: [
      {
        id: 'inv-ln-1',
        name: 'Renal Function Test (RFT)',
        chipLabel: 'RFT / Electrolytes',
        category: 'LAB',
        priority: 'Urgent',
        signed: true,
      },
      {
        id: 'inv-ln-2',
        name: '2D Echocardiogram',
        chipLabel: '2D Echo',
        category: 'CARD',
        priority: 'Urgent',
        signed: true,
      },
    ],
    investigationsSigned: true,
    investigationClinicalNotes: 'Acute decompensated HF evaluation; monitor K+ and creatinine.',
    investigationPriority: 'Urgent',
    vitalsHistory: [
      { label: '20:00', temp: 98.4, pulse: 110, bpSys: 156, bpDia: 96, spo2: 91, rr: 26 },
      { label: '00:00', temp: 98.6, pulse: 108, bpSys: 152, bpDia: 94, spo2: 92, rr: 25 },
      { label: '04:00', temp: 98.5, pulse: 106, bpSys: 150, bpDia: 92, spo2: 92, rr: 24 },
      { label: '08:00', temp: 98.6, pulse: 104, bpSys: 148, bpDia: 90, spo2: 93, rr: 24 },
      { label: '12:20', temp: 98.6, pulse: 102, bpSys: 144, bpDia: 88, spo2: 94, rr: 22 },
    ],
    fluidBalance: { intakeMl: 1150, outputMl: 2300 },
    results: [
      { id: 'res-ln-1', name: 'Serum Potassium', value: '3.3 mmol/L', flag: 'Low' },
      { id: 'res-ln-2', name: 'BNP', value: '940 pg/mL', flag: 'High' },
      { id: 'res-ln-3', name: '12-Lead ECG', value: 'Sinus tachycardia, LVH', flag: 'Reported' },
    ],
    wardRoundNote: {
      subjective: 'Able to lie slightly flatter overnight; urine output improved significantly after diuretic.',
      objective: 'BP 144/88, HR 102, SpO2 94% on 2L O2. Mildly reduced basal crackles.',
      assessment: 'Acute-on-chronic HF showing early diuretic response; mild hypokalemia noted.',
      plan: 'Continue IV Furosemide 40 mg BD, add oral KCl supplementation, repeat BMP tomorrow morning.',
      condition: 'Improving',
      actions: {
        continueMeds: true,
        changeMeds: false,
        newInvestigation: true,
        dietChange: false,
        crossConsultation: true,
        planDischarge: false,
      },
      status: 'draft',
    },
    marRows: [
      {
        id: 'mar-ln-fur',
        name: 'Furosemide',
        dosageSummary: '40 mg · IV · BD',
        route: 'IV',
        icon: 'vaccines',
        isHighAlert: true,
        doses: [
          {
            id: 'd-ln-fur-1',
            medicationId: 'mar-ln-fur',
            slot: '06–10',
            scheduledTime: '08:00',
            status: 'overdue',
            rights: { ...defaultRightsUnchecked },
          },
          {
            id: 'd-ln-fur-2',
            medicationId: 'mar-ln-fur',
            slot: '16–20',
            scheduledTime: '20:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
      {
        id: 'mar-ln-aml',
        name: 'Amlodipine',
        dosageSummary: '5 mg · Oral · OD',
        route: 'Oral',
        icon: 'pill',
        doses: [
          {
            id: 'd-ln-aml-1',
            medicationId: 'mar-ln-aml',
            slot: '06–10',
            scheduledTime: '08:30',
            status: 'overdue',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
      {
        id: 'mar-ln-pan',
        name: 'Pantoprazole',
        dosageSummary: '40 mg · Oral · OD',
        route: 'Oral',
        icon: 'pill',
        doses: [
          {
            id: 'd-ln-pan-1',
            medicationId: 'mar-ln-pan',
            slot: '06–10',
            scheduledTime: '06:30',
            administeredTime: '06:35',
            status: 'given',
            rights: { ...defaultRightsChecked },
          },
        ],
      },
    ],
  },
  {
    id: 'pat-si',
    initials: 'SI',
    name: 'Suresh Iyer',
    age: 45,
    sex: 'Male',
    uhid: '000319',
    ipNumber: '4562',
    bed: '14',
    weightKg: 76,
    department: 'General Medicine',
    allergies: [],
    admissionDay: 4,
    admissionNote: {
      chiefComplaints: 'Loose stools and abdominal cramps for 2 days with mild dehydration.',
      hpi: '6-8 episodes/day watery stools, no blood or mucus. Tolerating oral rehydration better today.',
      pastHistory: 'No chronic illnesses. No known drug allergies.',
      examination: 'Alert, hydrated, soft non-tender abdomen, active bowel sounds.',
      vitals: {
        temp: '98.4',
        pulse: '76',
        bp: '122/78',
        spo2: '99',
        rr: '16',
        recordedAt: '11:45 AM',
      },
      diagnosis: 'A09 — Infectious gastroenteritis and colitis',
      condition: 'Stable',
      diet: 'Bland soft diet with ORS',
      planOfCare: 'Oral hydration, probiotics, step down to oral medications for anticipated discharge tomorrow.',
      status: 'signed',
      lastSavedAt: '08:00 AM',
      signedBy: 'Dr. Priya Verma',
    },
    medicationOrders: [],
    medicationOrdersSigned: true,
    investigations: [],
    investigationsSigned: true,
    investigationClinicalNotes: 'Routine recovery monitoring.',
    investigationPriority: 'Routine',
    vitalsHistory: [
      { label: '20:00', temp: 99.1, pulse: 86, bpSys: 118, bpDia: 74, spo2: 98, rr: 17 },
      { label: '00:00', temp: 98.8, pulse: 82, bpSys: 120, bpDia: 76, spo2: 99, rr: 16 },
      { label: '04:00', temp: 98.6, pulse: 80, bpSys: 122, bpDia: 76, spo2: 99, rr: 16 },
      { label: '08:00', temp: 98.4, pulse: 78, bpSys: 122, bpDia: 78, spo2: 99, rr: 16 },
      { label: '11:45', temp: 98.4, pulse: 76, bpSys: 122, bpDia: 78, spo2: 99, rr: 16 },
    ],
    fluidBalance: { intakeMl: 2450, outputMl: 2100 },
    results: [
      { id: 'res-si-1', name: 'Serum Creatinine', value: '0.9 mg/dL', flag: 'Normal' },
      { id: 'res-si-2', name: 'WBC Count', value: '7.8 × 10³/µL', flag: 'Normal' },
    ],
    wardRoundNote: {
      subjective: 'Only 1 semi-solid stool since yesterday evening. Good appetite, no nausea.',
      objective: 'Normothermic, well hydrated, soft abdomen.',
      assessment: 'Resolving acute gastroenteritis.',
      plan: 'Advance diet, finalize discharge summary for tomorrow morning.',
      condition: 'Improving',
      actions: {
        continueMeds: true,
        changeMeds: false,
        newInvestigation: false,
        dietChange: true,
        crossConsultation: false,
        planDischarge: true,
      },
      status: 'signed',
      signedBy: 'Dr. Priya Verma',
    },
    marRows: [
      {
        id: 'mar-si-pan',
        name: 'Pantoprazole',
        dosageSummary: '40 mg · Oral · OD',
        route: 'Oral',
        icon: 'pill',
        doses: [
          {
            id: 'd-si-pan-1',
            medicationId: 'mar-si-pan',
            slot: '06–10',
            scheduledTime: '07:00',
            administeredTime: '07:08',
            status: 'given',
            rights: { ...defaultRightsChecked },
          },
        ],
      },
      {
        id: 'mar-si-ond',
        name: 'Ondansetron',
        dosageSummary: '4 mg · Oral · SOS',
        route: 'Oral',
        icon: 'pill',
        isPrn: true,
        doses: [
          {
            id: 'd-si-ond-1',
            medicationId: 'mar-si-ond',
            slot: '10–12',
            scheduledTime: '10:00',
            administeredTime: '10:02',
            status: 'given',
            rights: { ...defaultRightsChecked },
          },
        ],
      },
    ],
  },
  {
    id: 'pat-as',
    initials: 'AS',
    name: 'Anita Sharma',
    age: 39,
    sex: 'Female',
    uhid: '000405',
    ipNumber: '4579',
    bed: '15',
    weightKg: 58,
    department: 'General Medicine',
    allergies: ['NSAIDs'],
    admissionDay: 1,
    admissionNote: {
      chiefComplaints: 'Burning micturition with flank pain and low-grade fever since 2 days.',
      hpi: 'Associated with chills and urinary frequency; mild nausea, tolerating oral liquids.',
      pastHistory: 'Prior episode of UTI 2 years ago. NSAID allergy (bronchospasm).',
      examination: 'Mild right costovertebral angle tenderness, HR 96 bpm, BP 116/72.',
      vitals: {
        temp: '100.6',
        pulse: '96',
        bp: '116/72',
        spo2: '99',
        rr: '18',
        recordedAt: '12:10 PM',
      },
      diagnosis: 'N39.0 — Urinary tract infection, site not specified',
      condition: 'Stable',
      diet: 'Normal diet with liberal oral fluids',
      planOfCare: 'Send urine & blood cultures prior to antibiotics, start empirical IV Ceftriaxone, monitor fever curve.',
      status: 'draft',
      lastSavedAt: '12:15 PM',
    },
    medicationOrders: [
      {
        id: 'ord-as-1',
        drug: 'Inj. Ceftriaxone',
        dose: '1',
        unit: 'g',
        route: 'IV',
        freq: 'BD',
        duration: '5',
        instruction: 'Administer after urine culture collected',
      },
    ],
    medicationOrdersSigned: false,
    investigations: [
      {
        id: 'inv-as-1',
        name: 'Complete Blood Count (CBC)',
        chipLabel: 'CBC',
        category: 'LAB',
        priority: 'Urgent',
      },
      {
        id: 'inv-as-2',
        name: 'USG Abdomen & Pelvis',
        chipLabel: 'USG Abdomen',
        category: 'RAD',
        priority: 'Routine',
      },
    ],
    investigationsSigned: false,
    investigationClinicalNotes: 'Suspected acute pyelonephritis; rule out obstructive uropathy.',
    investigationPriority: 'Urgent',
    vitalsHistory: [
      { label: '20:00', temp: 100.9, pulse: 100, bpSys: 114, bpDia: 70, spo2: 98, rr: 19 },
      { label: '00:00', temp: 100.8, pulse: 98, bpSys: 116, bpDia: 72, spo2: 98, rr: 18 },
      { label: '04:00', temp: 100.6, pulse: 96, bpSys: 118, bpDia: 72, spo2: 99, rr: 18 },
      { label: '08:00', temp: 100.7, pulse: 95, bpSys: 116, bpDia: 74, spo2: 99, rr: 18 },
      { label: '12:10', temp: 100.6, pulse: 96, bpSys: 116, bpDia: 72, spo2: 99, rr: 18 },
    ],
    fluidBalance: { intakeMl: 1850, outputMl: 1450 },
    results: [
      { id: 'res-as-1', name: 'Urine Culture', value: 'Pending lab processing', flag: 'Pending' },
      { id: 'res-as-2', name: 'WBC Count', value: '12.6 × 10³/µL', flag: 'High' },
    ],
    wardRoundNote: {
      subjective: 'Newly admitted from OPD with flank discomfort and fever.',
      objective: 'Right CVA tenderness present, hemodynamically stable.',
      assessment: 'Likely acute pyelonephritis.',
      plan: 'Initiate IV Ceftriaxone post cultures, Paracetamol for fever (avoid NSAIDs).',
      condition: 'Same',
      actions: {
        continueMeds: true,
        changeMeds: false,
        newInvestigation: true,
        dietChange: false,
        crossConsultation: false,
        planDischarge: false,
      },
      status: 'draft',
    },
    marRows: [
      {
        id: 'mar-as-cef',
        name: 'Ceftriaxone',
        dosageSummary: '1 g · IV · BD',
        route: 'IV',
        icon: 'vaccines',
        doses: [
          {
            id: 'd-as-cef-1',
            medicationId: 'mar-as-cef',
            slot: '12–16',
            scheduledTime: '14:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
          {
            id: 'd-as-cef-2',
            medicationId: 'mar-as-cef',
            slot: '20–06',
            scheduledTime: '22:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
      {
        id: 'mar-as-pcm',
        name: 'Paracetamol',
        dosageSummary: '650 mg · Oral · TDS',
        route: 'Oral',
        icon: 'pill',
        doses: [
          {
            id: 'd-as-pcm-1',
            medicationId: 'mar-as-pcm',
            slot: '16–20',
            scheduledTime: '18:00',
            status: 'scheduled',
            rights: { ...defaultRightsUnchecked },
          },
        ],
      },
    ],
  },
];

export function computeMarSummary(patient: PatientRecord) {
  let given = 0;
  let due = 0;
  let overdue = 0;
  let held = 0;
  let omitted = 0;
  let scheduled = 0;
  let dueDrugName = '';
  let heldDrugName = '';
  let heldReason = '';

  for (const row of patient.marRows) {
    for (const dose of row.doses) {
      if (dose.status === 'given') given++;
      else if (dose.status === 'due') {
        due++;
        if (!dueDrugName) dueDrugName = row.name;
      } else if (dose.status === 'overdue') {
        overdue++;
        if (!dueDrugName) dueDrugName = row.name;
      } else if (dose.status === 'held') {
        held++;
        if (!heldDrugName) {
          heldDrugName = row.name;
          heldReason = dose.reason || 'Held';
        }
      } else if (dose.status === 'omitted') {
        omitted++;
      } else if (dose.status === 'scheduled') {
        scheduled++;
      }
    }
  }

  const total = given + due + overdue + held + omitted + scheduled;
  return {
    total: Math.max(total, 1),
    rawTotal: total,
    given,
    due: due + overdue,
    dueOnly: due,
    overdue,
    held: held + omitted,
    scheduled,
    dueDrugName: dueDrugName || (due + overdue === 0 ? 'All caught up' : ''),
    heldDrugLabel: heldDrugName ? `${heldDrugName} · ${heldReason}` : 'None held',
  };
}

export function getPatientSidebarStatus(patient: PatientRecord): {
  text: string;
  tone: 'due' | 'overdue' | 'done' | 'pending';
} {
  const s = computeMarSummary(patient);
  if (s.overdue > 0) {
    return { text: `Bed ${patient.bed} · ${s.overdue} overdue`, tone: 'overdue' };
  }
  if (s.dueOnly > 0) {
    return { text: `Bed ${patient.bed} · ${s.dueOnly} due`, tone: 'due' };
  }
  if (s.scheduled > 0 && s.given === 0) {
    return { text: `Bed ${patient.bed} · ${s.scheduled} pending`, tone: 'pending' };
  }
  if (s.scheduled > 0) {
    return { text: `Bed ${patient.bed} · ${s.scheduled} scheduled`, tone: 'pending' };
  }
  return { text: `Bed ${patient.bed} · done`, tone: 'done' };
}

export function getCurrentTimeShort(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
}

export function getCurrentTimeAmPm(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function hasPenicillinConflict(allergies: string[], drugName: string): boolean {
  const hasPenAllergy = allergies.some((a) => a.toLowerCase().includes('penicillin'));
  if (!hasPenAllergy) return false;
  const lower = drugName.toLowerCase();
  return (
    lower.includes('amox') ||
    lower.includes('ampicillin') ||
    lower.includes('penicillin') ||
    lower.includes('piperacillin') ||
    lower.includes('tazobactam') ||
    lower.includes('clavulanate') ||
    lower.includes('augmentin')
  );
}
