export type ActiveModule = 'admission' | 'ward-round' | 'mar';
export type AdmissionSubTab = 'note' | 'medications' | 'investigations';

export type AdmissionCondition = 'Stable' | 'Serious' | 'Critical';
export type RoundCondition = 'Improving' | 'Same' | 'Worsening';
export type PriorityLevel = 'Routine' | 'Urgent' | 'STAT';
export type InvestigationCategory = 'LAB' | 'RAD' | 'CARD';
export type DoseFrequency = 'OD' | 'BD' | 'TDS' | 'QID' | 'HS' | 'SOS' | 'STAT';
export type DoseRoute = 'Oral' | 'IV' | 'IM' | 'SC' | 'Inhalation';
export type DoseUnit = 'mg' | 'g' | 'mcg' | 'mL' | 'IU' | 'U';

export type MarTimeSlot = '06–10' | '10–12' | '12–16' | '16–20' | '20–06';
export type MarDoseStatus = 'given' | 'due' | 'overdue' | 'scheduled' | 'held' | 'omitted';

export interface PatientVitals {
  temp: string;
  pulse: string;
  bp: string;
  spo2: string;
  rr: string;
  recordedAt: string;
}

export interface VitalSeriesPoint {
  temp: number;
  pulse: number;
  bpSys: number;
  bpDia: number;
  spo2: number;
  rr: number;
  label: string;
}

export interface AdmissionNote {
  chiefComplaints: string;
  hpi: string;
  pastHistory: string;
  examination: string;
  vitals: PatientVitals;
  diagnosis: string;
  condition: AdmissionCondition;
  diet: string;
  planOfCare: string;
  status: 'draft' | 'signed';
  lastSavedAt: string;
  signedBy?: string;
}

export interface MedicationOrder {
  id: string;
  drug: string;
  dose: string;
  unit: DoseUnit;
  route: DoseRoute;
  freq: DoseFrequency;
  duration: string;
  instruction: string;
  allergyOverrideReason?: string;
  signed?: boolean;
  isHighAlert?: boolean;
}

export interface InvestigationOrder {
  id: string;
  name: string;
  chipLabel: string;
  category: InvestigationCategory;
  priority: PriorityLevel;
  signed?: boolean;
}

export interface LabResult {
  id: string;
  name: string;
  value: string;
  flag: 'High' | 'Low' | 'Reported' | 'Pending' | 'Normal';
}

export interface WardRoundNote {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  condition: RoundCondition;
  actions: {
    continueMeds: boolean;
    changeMeds: boolean;
    newInvestigation: boolean;
    dietChange: boolean;
    crossConsultation: boolean;
    planDischarge: boolean;
  };
  status: 'draft' | 'signed';
  lastSavedAt?: string;
  signedBy?: string;
}

export interface FiveRightsState {
  patient: boolean;
  drug: boolean;
  dose: boolean;
  route: boolean;
  time: boolean;
}

export interface MarDoseEntry {
  id: string;
  medicationId: string;
  slot: MarTimeSlot;
  scheduledTime: string;
  administeredTime?: string;
  status: MarDoseStatus;
  reason?: string;
  bloodSugar?: string;
  injectionSite?: 'Abdomen' | 'Arm' | 'Thigh';
  witness?: string;
  rights: FiveRightsState;
  previousState?: {
    status: MarDoseStatus;
    administeredTime?: string;
    reason?: string;
    bloodSugar?: string;
    injectionSite?: 'Abdomen' | 'Arm' | 'Thigh';
    witness?: string;
    rights: FiveRightsState;
  };
}

export interface MarMedicationRow {
  id: string;
  name: string;
  dosageSummary: string;
  route: DoseRoute;
  icon: 'syringe' | 'pill' | 'vaccines' | 'iv';
  isHighAlert?: boolean;
  isPrn?: boolean;
  doses: MarDoseEntry[];
}

export interface FluidBalance {
  intakeMl: number;
  outputMl: number;
}

export interface PatientRecord {
  id: string;
  initials: string;
  name: string;
  age: number;
  sex: 'Male' | 'Female' | 'Other';
  uhid: string;
  ipNumber: string;
  bed: string;
  weightKg: number;
  department: string;
  allergies: string[];
  npoStatus?: string;
  admissionDay: number;
  admissionNote: AdmissionNote;
  medicationOrders: MedicationOrder[];
  medicationOrdersSigned: boolean;
  investigations: InvestigationOrder[];
  investigationsSigned: boolean;
  investigationClinicalNotes: string;
  investigationPriority: PriorityLevel;
  vitalsHistory: VitalSeriesPoint[];
  fluidBalance: FluidBalance;
  results: LabResult[];
  wardRoundNote: WardRoundNote;
  marRows: MarMedicationRow[];
}

export interface QuickPickDrug {
  label: string;
  drug: string;
  dose: string;
  unit: DoseUnit;
  route: DoseRoute;
  freq: DoseFrequency;
  duration: string;
  instruction: string;
  allergyClass?: string;
}

export interface CatalogTest {
  chipLabel: string;
  name: string;
  category: InvestigationCategory;
}
