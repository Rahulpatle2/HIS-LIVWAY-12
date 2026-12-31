import { useState, useRef, useEffect, type FormEvent } from 'react';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  PlusCircle,
  Trash2,
  BadgeCheck,
  Save,
} from 'lucide-react';
import type {
  DoseFrequency,
  DoseRoute,
  DoseUnit,
  MedicationOrder,
  PatientRecord,
} from '../types/clinical';
import { DRUG_MASTER, QUICK_PICK_DRUGS, hasPenicillinConflict } from '../data/seedData';

const FREQUENCIES: DoseFrequency[] = ['OD', 'BD', 'TDS', 'QID', 'HS', 'SOS', 'STAT'];

interface MedicationOrdersViewProps {
  patient: PatientRecord;
  onAddOrder: (order: MedicationOrder) => void;
  onRemoveOrder: (orderId: string) => void;
  onSignOrders: () => void;
  onSaveDraft: () => void;
}

export function MedicationOrdersView({
  patient,
  onAddOrder,
  onRemoveOrder,
  onSignOrders,
  onSaveDraft,
}: MedicationOrdersViewProps) {
  const [drug, setDrug] = useState('Paracetamol (Acetaminophen)');
  const [dose, setDose] = useState('650');
  const [unit, setUnit] = useState<DoseUnit>('mg');
  const [route, setRoute] = useState<DoseRoute>('Oral');
  const [freq, setFreq] = useState<DoseFrequency>('SOS');
  const [duration, setDuration] = useState('5');
  const [instruction, setInstruction] = useState('PRN for fever > 100.4 °F; max 4 doses / 24h');
  const [overrideReason, setOverrideReason] = useState('');
  const [drugMenuOpen, setDrugMenuOpen] = useState(false);

  const drugRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (drugRef.current && !drugRef.current.contains(e.target as Node)) {
        setDrugMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const allergyConflict = hasPenicillinConflict(patient.allergies, drug);
  const filteredDrugs = DRUG_MASTER.filter((d) =>
    d.name.toLowerCase().includes(drug.trim().toLowerCase())
  ).slice(0, 6);

  const handleSelectQuickPick = (qp: (typeof QUICK_PICK_DRUGS)[number]) => {
    setDrug(qp.drug);
    setDose(qp.dose);
    setUnit(qp.unit);
    setRoute(qp.route);
    setFreq(qp.freq);
    setDuration(qp.freq === 'STAT' ? '' : qp.duration);
    setInstruction(qp.instruction);
    setOverrideReason('');
  };

  const handleFreqChange = (next: DoseFrequency) => {
    setFreq(next);
    if (next === 'STAT') {
      setDuration('');
    } else if (!duration) {
      setDuration('5');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedDrug = drug.trim();
    if (!trimmedDrug || !dose) return;
    if (allergyConflict && !overrideReason.trim()) return;

    const matched = DRUG_MASTER.find(
      (d) => d.name.toLowerCase() === trimmedDrug.toLowerCase()
    );

    const newOrder: MedicationOrder = {
      id: `ord-${Date.now()}`,
      drug: trimmedDrug,
      dose,
      unit,
      route,
      freq,
      duration: freq === 'STAT' ? '' : duration || '5',
      instruction: instruction.trim() || 'As directed',
      allergyOverrideReason: allergyConflict ? overrideReason.trim() : undefined,
      isHighAlert: matched?.isHighAlert,
    };

    onAddOrder(newOrder);
    setOverrideReason('');
  };

  return (
    <main className="grid grid-cols-1 lg:grid-cols-[1fr_316px] gap-4 pt-4 flex-1 items-start">
      {/* Medication Order Entry Card */}
      <section
        id="panel-medication-orders"
        role="tabpanel"
        aria-labelledby="tab-medication-orders"
        className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
              Medication order entry
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container/70 text-light-on-secondary-container text-[12px] font-medium">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>CDS Allergy Check Active</span>
            </span>
          </div>
          <span className="text-[12px] text-light-on-surface-variant">
            Creates MAR doses &amp; pharmacy indent on sign
          </span>
        </div>

        {/* Quick pick frequent ward drugs */}
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold text-light-on-surface-variant">
            Quick pick — General Medicine Ward 3
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {QUICK_PICK_DRUGS.map((qp) => (
              <button
                key={qp.label}
                type="button"
                onClick={() => handleSelectQuickPick(qp)}
                className="min-h-[40px] px-3 py-1.5 rounded-full bg-light-surface-container-low border border-light-outline-variant/80 text-light-on-surface text-[12px] font-semibold hover:border-light-primary hover:bg-light-secondary-container/60 transition-colors duration-150"
              >
                {qp.label}
              </button>
            ))}
          </div>
        </div>

        {/* BR1 Allergy Conflict Banner */}
        {allergyConflict && (
          <div
            role="alert"
            className="bg-light-error-container border border-light-error/40 rounded-md p-3.5 flex flex-col gap-2.5"
          >
            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className="w-5 h-5 text-light-error shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="flex flex-col gap-0.5">
                <span className="text-[14px] font-semibold text-light-on-error-container">
                  Allergy Conflict (BR1): Penicillin Cross-Sensitivity
                </span>
                <span className="text-[13px] text-light-on-error-container">
                  Patient has a documented Penicillin allergy. Selecting {drug} requires a clinical
                  override reason before adding.
                </span>
              </div>
            </div>
            <label className="flex flex-col gap-1 pl-7">
              <span className="text-[12px] font-semibold text-light-on-error-container">
                Clinical override reason <span className="text-light-error">*</span>
              </span>
              <input
                type="text"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="e.g. Desensitization protocol / benefit outweighs risk..."
                className="min-h-[38px] px-3 py-1.5 rounded-lg bg-light-surface-container-lowest border border-light-error/50 text-[13px] text-light-on-surface focus:border-light-error focus:ring-2 focus:ring-light-error/20"
              />
            </label>
          </div>
        )}

        {/* Order Entry Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div ref={drugRef} className="relative flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-light-on-surface">
              Drug (Drug Master) <span className="text-light-error">*</span>
            </span>
            <div className="relative flex items-center">
              <Search
                className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                required
                value={drug}
                onFocus={() => setDrugMenuOpen(true)}
                onChange={(e) => {
                  setDrug(e.target.value);
                  setDrugMenuOpen(true);
                }}
                placeholder="Search generic or brand name..."
                className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </div>
            {drugMenuOpen && filteredDrugs.length > 0 && (
              <ul className="absolute top-full left-0 right-0 mt-1 z-20 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg shadow-lg max-h-52 overflow-y-auto py-1">
                {filteredDrugs.map((item) => (
                  <li key={item.name}>
                    <button
                      type="button"
                      onClick={() => {
                        setDrug(item.name);
                        setDose(item.defaultDose);
                        setUnit(item.defaultUnit);
                        setRoute(item.defaultRoute);
                        setDrugMenuOpen(false);
                      }}
                      className="w-full text-left px-3 py-2 text-[13px] flex items-center justify-between hover:bg-light-secondary-container/50 transition-colors"
                    >
                      <span className="font-medium text-light-on-surface">{item.name}</span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant">
                        {item.defaultDose} {item.defaultUnit} · {item.defaultRoute}
                        {item.allergyClass ? ` · ${item.allergyClass}` : ''}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Dose <span className="text-light-error">*</span>
              </span>
              <div className="grid grid-cols-[1fr_112px] gap-2">
                <input
                  type="number"
                  step="any"
                  min="0.1"
                  required
                  value={dose}
                  onChange={(e) => setDose(e.target.value)}
                  placeholder="Amount"
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px] font-medium text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                />
                <select
                  aria-label="Dose unit"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value as DoseUnit)}
                  className="w-full min-h-[44px] px-2 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                >
                  <option value="mg">mg</option>
                  <option value="g">g</option>
                  <option value="mcg">mcg</option>
                  <option value="mL">mL</option>
                  <option value="IU">IU</option>
                  <option value="U">U</option>
                </select>
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Route <span className="text-light-error">*</span>
              </span>
              <select
                required
                value={route}
                onChange={(e) => setRoute(e.target.value as DoseRoute)}
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="Oral">Oral</option>
                <option value="IV">IV (Intravenous)</option>
                <option value="IM">IM (Intramuscular)</option>
                <option value="SC">SC (Subcutaneous)</option>
                <option value="Inhalation">Inhalation</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-4 items-start">
            <div className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Frequency <span className="text-light-error">*</span>
              </span>
              <div
                role="radiogroup"
                aria-label="Medication frequency"
                className="grid grid-cols-4 sm:grid-cols-7 gap-1"
              >
                {FREQUENCIES.map((f) => {
                  const selected = freq === f;
                  return (
                    <button
                      key={f}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => handleFreqChange(f)}
                      className={`min-h-[44px] rounded-lg border text-[12px] font-semibold transition-colors duration-150 ${
                        selected
                          ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                      }`}
                    >
                      {f}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex flex-col gap-1">
              <span className="text-[14px] font-semibold text-light-on-surface">
                Duration (days)
              </span>
              <input
                type="number"
                min="1"
                max="30"
                disabled={freq === 'STAT'}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="1–30"
                className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[13px] font-medium text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 disabled:bg-light-surface-container disabled:text-light-on-surface-variant"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-light-on-surface">
              Administration instruction
            </span>
            <input
              type="text"
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Dilution, infusion rate, or PRN indication & daily max..."
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
            <span className="text-[12px] text-light-on-surface-variant">
              PRN / SOS orders require indication and daily maximum
            </span>
          </label>

          <div className="flex items-center justify-end pt-3 border-t border-light-outline-variant/60">
            <button
              type="submit"
              disabled={allergyConflict && !overrideReason.trim()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2 rounded-lg bg-light-secondary-container text-light-on-secondary-container border border-light-primary/30 text-[14px] font-semibold hover:bg-light-primary hover:text-light-on-primary transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <PlusCircle className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Add Medication</span>
            </button>
          </div>
        </form>
      </section>

      {/* Right Rail: Order Summary Panel */}
      <aside className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col justify-between gap-4 lg:min-h-[540px]">
        <div className="flex flex-col gap-3">
          <header className="flex items-center justify-between pb-2.5 border-b border-light-outline-variant/60">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
              Order summary ({patient.medicationOrders.length})
            </h2>
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-[24px] h-[24px] px-2 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold tabular-nums"
            >
              {patient.medicationOrders.length}
            </span>
          </header>

          {patient.medicationOrders.length === 0 ? (
            <p className="text-[13px] text-light-on-surface-variant text-center py-8">
              No medication orders queued yet. Use the form or quick picks to add prescriptions.
            </p>
          ) : (
            <ul
              className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-0.5"
              aria-label="Queued medication orders"
            >
              {patient.medicationOrders.map((ord) => (
                <li
                  key={ord.id}
                  className="bg-light-surface-container-low/80 border border-light-outline-variant/70 rounded-lg p-3 flex items-start justify-between gap-2"
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-light-on-surface leading-snug">
                      {ord.drug} {ord.dose} {ord.unit}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {ord.route} · {ord.freq} ·{' '}
                      {ord.freq === 'STAT' ? 'STAT' : `${ord.duration} days`}
                    </span>
                    <span className="text-[12px] text-light-on-surface-variant leading-snug">
                      {ord.instruction}
                    </span>
                    {ord.allergyOverrideReason && (
                      <span className="text-[11px] font-medium text-light-error mt-0.5">
                        Override: {ord.allergyOverrideReason}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveOrder(ord.id)}
                    aria-label={`Remove ${ord.drug} order`}
                    className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error shrink-0 transition-colors"
                  >
                    <Trash2 className="w-[17px] h-[17px]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="pt-3 border-t border-light-outline-variant/60 flex flex-col gap-2">
          <button
            type="button"
            disabled={patient.medicationOrders.length === 0}
            onClick={onSignOrders}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <BadgeCheck className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>
              {patient.medicationOrdersSigned &&
              patient.medicationOrders.every((o) => o.signed)
                ? 'Orders Sent to Pharmacy & MAR'
                : 'Sign & Send Orders'}
            </span>
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary text-[14px] font-semibold hover:bg-light-secondary-container/50 transition-colors"
          >
            <Save className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Save Draft</span>
          </button>
        </footer>
      </aside>
    </main>
  );
}
