import { useState, useRef, useEffect } from 'react';
import {
  FilePenLine,
  Save,
  BadgeCheck,
  HeartPulse,
  Search,
  CheckCircle2,
  AlertTriangle,
  Siren,
  FilePlus2,
  Pill,
  FlaskConical,
  Lock,
} from 'lucide-react';
import type { AdmissionCondition, AdmissionNote, PatientRecord } from '../types/clinical';
import { ICD10_CATALOG } from '../data/seedData';

interface AdmissionNoteViewProps {
  patient: PatientRecord;
  onUpdateNote: (updates: Partial<AdmissionNote>) => void;
  onSaveDraft: () => void;
  onSignNote: () => void;
  onSwitchToMedications: () => void;
  onSwitchToInvestigations: () => void;
}

export function AdmissionNoteView({
  patient,
  onUpdateNote,
  onSaveDraft,
  onSignNote,
  onSwitchToMedications,
  onSwitchToInvestigations,
}: AdmissionNoteViewProps) {
  const note = patient.admissionNote;
  const isSigned = note.status === 'signed';
  const totalOrders = patient.medicationOrders.length + patient.investigations.length;

  const [icdOpen, setIcdOpen] = useState(false);
  const icdRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (icdRef.current && !icdRef.current.contains(e.target as Node)) {
        setIcdOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredIcd = ICD10_CATALOG.filter((item) =>
    item.toLowerCase().includes(note.diagnosis.trim().toLowerCase())
  ).slice(0, 6);

  const conditionBtnClass = (cond: AdmissionCondition) => {
    const active = note.condition === cond;
    if (!active) {
      return 'min-h-[44px] px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:bg-light-surface-container-low transition-colors duration-150 disabled:opacity-60';
    }
    if (cond === 'Critical') {
      return 'min-h-[44px] px-3 py-2 rounded-lg border border-light-error bg-light-error-container text-light-on-error-container text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150';
    }
    if (cond === 'Serious') {
      return 'min-h-[44px] px-3 py-2 rounded-lg border border-warning bg-warning-container text-on-warning-container text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150';
    }
    return 'min-h-[44px] px-3 py-2 rounded-lg border border-light-primary bg-light-secondary-container text-light-on-secondary-container text-[14px] font-semibold flex items-center justify-center gap-1.5 transition-colors duration-150';
  };

  const handleVitalChange = (field: keyof AdmissionNote['vitals'], val: string) => {
    onUpdateNote({
      vitals: {
        ...note.vitals,
        [field]: val,
      },
    });
  };

  return (
    <main className="grid grid-cols-1 lg:grid-cols-[1fr_296px] gap-4 pt-4 flex-1 items-start">
      {/* Admission Note Form Card */}
      <section
        id="panel-admission-note"
        role="tabpanel"
        aria-labelledby="tab-admission-note"
        className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col gap-4"
      >
        {/* Note Header & Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant/60">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface whitespace-nowrap">
              Admission clinical note
            </h2>
            <span
              role="status"
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[12px] font-medium whitespace-nowrap ${
                isSigned
                  ? 'bg-light-primary/10 text-light-primary border border-light-primary/25'
                  : 'bg-success-container text-on-success-container'
              }`}
            >
              {isSigned ? (
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <FilePenLine className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isSigned
                  ? `Signed & Locked · ${note.signedBy || 'Dr. Priya Verma'}`
                  : `Draft · Autosaved ${note.lastSavedAt}`}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isSigned}
              onClick={onSaveDraft}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary text-[14px] font-semibold whitespace-nowrap hover:bg-light-secondary-container/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-[17px] h-[17px]" aria-hidden="true" />
              <span>Save Draft</span>
            </button>
            <button
              type="button"
              disabled={isSigned}
              onClick={onSignNote}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold whitespace-nowrap shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <BadgeCheck className="w-[17px] h-[17px]" aria-hidden="true" />
              <span>{isSigned ? 'Note Signed' : 'Sign & Lock Note'}</span>
            </button>
          </div>
        </div>

        {/* Form Fields */}
        <form
          className="flex flex-col gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!isSigned) onSignNote();
          }}
        >
          <label className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-light-on-surface">
              Chief complaints <span className="text-light-error">*</span>
            </span>
            <textarea
              rows={2}
              required
              readOnly={isSigned}
              value={note.chiefComplaints}
              onChange={(e) => onUpdateNote({ chiefComplaints: e.target.value })}
              placeholder="Enter primary symptoms and duration..."
              className="w-full px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
            />
          </label>

          <label className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-light-on-surface">
              History of present illness
            </span>
            <textarea
              rows={2}
              readOnly={isSigned}
              value={note.hpi}
              onChange={(e) => onUpdateNote({ hpi: e.target.value })}
              placeholder="Chronological progression, associated symptoms, prior outpatient treatment..."
              className="w-full px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
            />
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">Past history</span>
              <textarea
                rows={3}
                readOnly={isSigned}
                value={note.pastHistory}
                onChange={(e) => onUpdateNote({ pastHistory: e.target.value })}
                placeholder="Comorbidities, prior surgeries, known allergies..."
                className="w-full px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Examination findings
              </span>
              <textarea
                rows={3}
                readOnly={isSigned}
                value={note.examination}
                onChange={(e) => onUpdateNote({ examination: e.target.value })}
                placeholder="General & systemic examination..."
                className="w-full px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
              />
            </label>
          </div>

          {/* Vitals */}
          <div className="bg-light-surface-container-low/80 border border-light-outline-variant/70 rounded-md p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[14px] font-semibold text-light-on-surface flex items-center gap-1.5">
                <HeartPulse className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                <span>Vitals (prefilled from triage)</span>
              </span>
              <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
                Recorded {note.vitals.recordedAt}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {[
                { key: 'temp' as const, label: 'Temp (°F)' },
                { key: 'pulse' as const, label: 'Pulse (bpm)' },
                { key: 'bp' as const, label: 'BP (mmHg)' },
                { key: 'spo2' as const, label: 'SpO2 (%)' },
                { key: 'rr' as const, label: 'RR (/min)' },
              ].map((v) => (
                <label
                  key={v.key}
                  className="flex flex-col gap-0.5 bg-light-surface-container-lowest border border-light-outline-variant/80 rounded-lg p-2"
                >
                  <span className="text-[12px] font-medium text-light-on-surface-variant">
                    {v.label}
                  </span>
                  <input
                    type="text"
                    readOnly={isSigned}
                    value={note.vitals[v.key]}
                    onChange={(e) => handleVitalChange(v.key, e.target.value)}
                    className="w-full border-0 p-0 font-mono text-[13px] font-medium text-light-on-surface tabular-nums focus:ring-0 bg-transparent outline-none"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Provisional diagnosis & Condition */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div ref={icdRef} className="relative flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Provisional diagnosis <span className="text-light-error">*</span>
              </span>
              <div className="relative flex items-center">
                <Search
                  className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  required
                  readOnly={isSigned}
                  value={note.diagnosis}
                  onFocus={() => !isSigned && setIcdOpen(true)}
                  onChange={(e) => {
                    onUpdateNote({ diagnosis: e.target.value });
                    setIcdOpen(true);
                  }}
                  placeholder="Search ICD-10 code or diagnosis..."
                  className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
                />
              </div>
              {icdOpen && !isSigned && filteredIcd.length > 0 && (
                <ul className="absolute top-full left-0 right-0 mt-1 z-20 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg max-h-52 overflow-y-auto py-1">
                  {filteredIcd.map((item) => (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => {
                          onUpdateNote({ diagnosis: item });
                          setIcdOpen(false);
                        }}
                        className="w-full text-left px-3 py-2 text-[13px] text-light-on-surface hover:bg-light-secondary-container/50 transition-colors"
                      >
                        {item}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Condition on admission <span className="text-light-error">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Condition on admission"
                className="grid grid-cols-3 gap-2"
              >
                <button
                  type="button"
                  role="radio"
                  disabled={isSigned}
                  aria-checked={note.condition === 'Stable'}
                  onClick={() => onUpdateNote({ condition: 'Stable' })}
                  className={conditionBtnClass('Stable')}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Stable</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  disabled={isSigned}
                  aria-checked={note.condition === 'Serious'}
                  onClick={() => onUpdateNote({ condition: 'Serious' })}
                  className={conditionBtnClass('Serious')}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Serious</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  disabled={isSigned}
                  aria-checked={note.condition === 'Critical'}
                  onClick={() => onUpdateNote({ condition: 'Critical' })}
                  className={conditionBtnClass('Critical')}
                >
                  <Siren className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Critical</span>
                </button>
              </div>
            </div>
          </div>

          {/* Diet & Plan of care */}
          <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">Diet</span>
              <input
                type="text"
                readOnly={isSigned}
                value={note.diet}
                onChange={(e) => onUpdateNote({ diet: e.target.value })}
                placeholder="Select or enter diet..."
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Plan of care <span className="text-light-error">*</span>
              </span>
              <textarea
                rows={3}
                required
                readOnly={isSigned}
                value={note.planOfCare}
                onChange={(e) => onUpdateNote({ planOfCare: e.target.value })}
                placeholder="Initial treatment plan, monitoring, and consults..."
                className="w-full px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 read-only:bg-light-surface-container-low/60"
              />
            </label>
          </div>
        </form>
      </section>

      {/* Right Rail: Order Summary Panel */}
      <aside className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col justify-between gap-5 lg:min-h-[540px]">
        <div className="flex flex-col gap-3">
          <header className="flex items-center justify-between pb-2.5 border-b border-light-outline-variant/60">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
              Order summary ({totalOrders})
            </h2>
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-[24px] h-[24px] px-2 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold tabular-nums"
            >
              {totalOrders}
            </span>
          </header>

          {totalOrders === 0 ? (
            <div className="py-8 flex flex-col items-center text-center gap-2">
              <div className="w-12 h-12 rounded-full bg-light-surface-container-low text-light-primary flex items-center justify-center">
                <FilePlus2 className="w-6 h-6" aria-hidden="true" />
              </div>
              <p className="text-[14px] font-semibold text-light-on-surface">No orders queued yet</p>
              <p className="text-[13px] leading-5 text-light-on-surface-variant text-pretty">
                Switch to Medication orders or Investigations to add prescriptions and diagnostic
                requests for this admission.
              </p>
            </div>
          ) : (
            <ul className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-0.5">
              {patient.medicationOrders.map((ord) => (
                <li
                  key={ord.id}
                  className="bg-light-surface-container-low/80 border border-light-outline-variant/70 rounded-lg p-3 flex flex-col gap-0.5"
                >
                  <span className="text-[13px] font-semibold text-light-on-surface truncate">
                    {ord.drug} {ord.dose} {ord.unit}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    MED · {ord.route} · {ord.freq}
                    {ord.freq !== 'STAT' && ord.duration ? ` · ${ord.duration}d` : ''}
                  </span>
                </li>
              ))}
              {patient.investigations.map((inv) => (
                <li
                  key={inv.id}
                  className="bg-light-surface-container-low/80 border border-light-outline-variant/70 rounded-lg p-3 flex flex-col gap-0.5"
                >
                  <span className="text-[13px] font-semibold text-light-on-surface truncate">
                    {inv.name}
                  </span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant">
                    {inv.category} · {inv.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="pt-3 border-t border-light-outline-variant/60 flex flex-col gap-2">
          <button
            type="button"
            onClick={onSwitchToMedications}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-light-secondary-container text-light-on-secondary-container text-[14px] font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors duration-150"
          >
            <Pill className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Add Medication Order</span>
          </button>
          <button
            type="button"
            onClick={onSwitchToInvestigations}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors duration-150"
          >
            <FlaskConical className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Order Investigation</span>
          </button>
        </footer>
      </aside>
    </main>
  );
}
