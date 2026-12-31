import { useState, type FormEvent } from 'react';
import {
  HeartPulse,
  ArrowUp,
  ArrowDown,
  FilePenLine,
  Lock,
  Save,
  BadgeCheck,
  Plus,
  X,
} from 'lucide-react';
import type {
  PatientRecord,
  RoundCondition,
  VitalSeriesPoint,
  WardRoundNote,
} from '../types/clinical';
import { computeMarSummary } from '../data/seedData';
import {
  VitalSparklineCard,
  buildVitalCards,
  StatusRingCard,
  FluidBalanceDonut,
} from './ClinicalCharts';

interface WardRoundViewProps {
  patient: PatientRecord;
  onUpdateRoundNote: (updates: Partial<WardRoundNote>) => void;
  onSaveRoundDraft: () => void;
  onSignRoundNote: () => void;
  onAddVitals: (point: VitalSeriesPoint) => void;
  onAdjustFluid: (intakeDelta: number, outputDelta: number) => void;
}

export function WardRoundView({
  patient,
  onUpdateRoundNote,
  onSaveRoundDraft,
  onSignRoundNote,
  onAddVitals,
  onAdjustFluid,
}: WardRoundViewProps) {
  const [vitalsModalOpen, setVitalsModalOpen] = useState(false);
  const [ioModalOpen, setIoModalOpen] = useState(false);

  const latest = patient.vitalsHistory[patient.vitalsHistory.length - 1];
  const [newTemp, setNewTemp] = useState(latest.temp.toFixed(1));
  const [newPulse, setNewPulse] = useState(String(latest.pulse));
  const [newSys, setNewSys] = useState(String(latest.bpSys));
  const [newDia, setNewDia] = useState(String(latest.bpDia));
  const [newSpo2, setNewSpo2] = useState(String(latest.spo2));
  const [newRr, setNewRr] = useState(String(latest.rr));

  const [addIntake, setAddIntake] = useState('250');
  const [addOutput, setAddOutput] = useState('200');

  const note = patient.wardRoundNote;
  const isSigned = note.status === 'signed';
  const cards = buildVitalCards(patient.vitalsHistory);
  const mar = computeMarSummary(patient);

  const netBalance = patient.fluidBalance.intakeMl - patient.fluidBalance.outputMl;
  const netSign = netBalance >= 0 ? '+' : '';

  const handleActionToggle = (key: keyof WardRoundNote['actions']) => {
    if (isSigned) return;
    const nextActions = { ...note.actions, [key]: !note.actions[key] };
    // Mutually exclusive: continueMeds vs changeMeds (matching Stitch script)
    if (key === 'continueMeds' && nextActions.continueMeds) {
      nextActions.changeMeds = false;
    } else if (key === 'changeMeds' && nextActions.changeMeds) {
      nextActions.continueMeds = false;
    }
    onUpdateRoundNote({ actions: nextActions });
  };

  const handleSaveVitals = (e: FormEvent) => {
    e.preventDefault();
    onAddVitals({
      label: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
      temp: parseFloat(newTemp) || latest.temp,
      pulse: parseInt(newPulse, 10) || latest.pulse,
      bpSys: parseInt(newSys, 10) || latest.bpSys,
      bpDia: parseInt(newDia, 10) || latest.bpDia,
      spo2: parseInt(newSpo2, 10) || latest.spo2,
      rr: parseInt(newRr, 10) || latest.rr,
    });
    setVitalsModalOpen(false);
  };

  const handleSaveIo = (e: FormEvent) => {
    e.preventDefault();
    onAdjustFluid(
      Math.max(0, parseInt(addIntake, 10) || 0),
      Math.max(0, parseInt(addOutput, 10) || 0)
    );
    setIoModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Row: Latest vitals & 24h trends */}
      <section aria-label="Latest vitals trends" className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-headline text-[16px] font-semibold text-light-on-surface flex items-center gap-1.5">
            <HeartPulse className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
            <span>Latest vitals &amp; 24 h trends</span>
          </h2>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] font-medium text-light-on-surface-variant tabular-nums">
              Updated {latest.label} · Q4H
            </span>
            <button
              type="button"
              onClick={() => {
                setNewTemp(latest.temp.toFixed(1));
                setNewPulse(String(latest.pulse));
                setNewSys(String(latest.bpSys));
                setNewDia(String(latest.bpDia));
                setNewSpo2(String(latest.spo2));
                setNewRr(String(latest.rr));
                setVitalsModalOpen(true);
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-[12px] font-semibold text-light-primary hover:bg-light-secondary-container/50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Log vitals</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          <VitalSparklineCard
            id={`temp-${patient.id}`}
            label="Temp"
            value={cards.temp.value}
            unit="°F"
            prevLabel={cards.temp.prev}
            badgeText={cards.temp.badgeText}
            badgeTone={cards.temp.badgeTone}
            trend={cards.temp.trend}
            strokeColor={cards.temp.strokeColor}
            values={patient.vitalsHistory.map((p) => p.temp)}
          />
          <VitalSparklineCard
            id={`pulse-${patient.id}`}
            label="Pulse"
            value={cards.pulse.value}
            unit="bpm"
            prevLabel={cards.pulse.prev}
            badgeText={cards.pulse.badgeText}
            badgeTone={cards.pulse.badgeTone}
            trend={cards.pulse.trend}
            strokeColor={cards.pulse.strokeColor}
            values={patient.vitalsHistory.map((p) => p.pulse)}
          />
          <VitalSparklineCard
            id={`bp-${patient.id}`}
            label="BP"
            value={cards.bp.value}
            unit=""
            prevLabel="mmHg"
            badgeText={cards.bp.badgeText}
            badgeTone={cards.bp.badgeTone}
            trend={cards.bp.trend}
            strokeColor={cards.bp.strokeColor}
            values={patient.vitalsHistory.map((p) => p.bpSys)}
            secondaryValues={patient.vitalsHistory.map((p) => p.bpDia)}
            minOverride={60}
            maxOverride={Math.max(165, ...patient.vitalsHistory.map((p) => p.bpSys)) + 5}
          />
          <VitalSparklineCard
            id={`spo2-${patient.id}`}
            label="SpO2"
            value={cards.spo2.value}
            unit="%"
            prevLabel={cards.spo2.prev}
            badgeText={cards.spo2.badgeText}
            badgeTone={cards.spo2.badgeTone}
            trend={cards.spo2.trend}
            strokeColor={cards.spo2.strokeColor}
            values={patient.vitalsHistory.map((p) => p.spo2)}
            minOverride={Math.min(90, ...patient.vitalsHistory.map((p) => p.spo2)) - 1}
            maxOverride={100}
          />
          <VitalSparklineCard
            id={`rr-${patient.id}`}
            label="Resp rate"
            value={cards.rr.value}
            unit="/min"
            prevLabel={cards.rr.prev}
            badgeText={cards.rr.badgeText}
            badgeTone={cards.rr.badgeTone}
            trend={cards.rr.trend}
            strokeColor={cards.rr.strokeColor}
            values={patient.vitalsHistory.map((p) => p.rr)}
          />
        </div>
      </section>

      {/* Circular Status Ring Graphs Row */}
      <section
        aria-label="Today's medication dose status"
        className="grid grid-cols-2 lg:grid-cols-4 gap-3"
      >
        <StatusRingCard
          title="Given"
          subtitle={`of ${mar.rawTotal} doses today`}
          count={mar.given}
          total={mar.total}
          color="#15803D"
        />
        <StatusRingCard
          title="Due now"
          subtitle={mar.dueDrugName}
          count={mar.due}
          total={mar.total}
          color="#B45309"
          borderTone="warning"
          textTone="warning"
        />
        <StatusRingCard
          title="Held"
          subtitle={mar.heldDrugLabel}
          count={mar.held}
          total={mar.total}
          color="#BA1A1A"
          borderTone="error"
          textTone="error"
        />
        <StatusRingCard
          title="Scheduled"
          subtitle="Later today"
          count={mar.scheduled}
          total={mar.total}
          color="#00652C"
          textTone="primary"
        />
      </section>

      {/* Main 2-Column Workspace */}
      <main className="grid grid-cols-1 lg:grid-cols-[340px_1fr] gap-4 flex-1 items-start">
        {/* Left Column: I/O Donut & Results to review */}
        <div className="flex flex-col gap-4">
          {/* Intake / Output (24h) */}
          <section className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-4 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
                Intake / output (24 h)
              </h2>
              <span
                className={`text-[12px] font-semibold px-2 py-0.5 rounded-full tabular-nums ${
                  netBalance >= 0
                    ? 'bg-success-container text-on-success-container'
                    : 'bg-warning-container text-on-warning-container'
                }`}
              >
                {netSign}
                {netBalance.toLocaleString()} mL net
              </span>
            </div>

            <div className="flex items-center gap-4">
              <FluidBalanceDonut balance={patient.fluidBalance} />
              <div className="flex-1 flex flex-col gap-1.5">
                <div className="flex items-center justify-between bg-light-surface-container-low rounded px-2.5 py-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant">
                    <span className="w-2 h-2 rounded-full bg-light-primary" aria-hidden="true" />
                    <span>Intake</span>
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-light-on-surface tabular-nums">
                    {patient.fluidBalance.intakeMl.toLocaleString()} mL
                  </span>
                </div>
                <div className="flex items-center justify-between bg-light-surface-container-low rounded px-2.5 py-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-light-on-surface-variant">
                    <span className="w-2 h-2 rounded-full bg-light-secondary" aria-hidden="true" />
                    <span>Output</span>
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-light-on-surface tabular-nums">
                    {patient.fluidBalance.outputMl.toLocaleString()} mL
                  </span>
                </div>
                <div className="flex items-center justify-between bg-success-container/70 rounded px-2.5 py-1.5">
                  <span className="text-[12px] font-semibold text-on-success-container">
                    Balance
                  </span>
                  <span className="font-mono text-[12px] font-semibold text-on-success-container tabular-nums">
                    {netSign}
                    {netBalance.toLocaleString()} mL
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIoModalOpen(true)}
              className="w-full min-h-[36px] rounded-lg border border-light-outline-variant/80 text-[12px] font-semibold text-light-primary hover:bg-light-secondary-container/40 transition-colors"
            >
              + Log intake / output
            </button>
          </section>

          {/* Results to review */}
          <section className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-4 shadow-sm flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
                Results to review
              </h2>
              <span className="text-[12px] font-semibold text-light-primary">LIS / RIS</span>
            </div>

            {patient.results.length === 0 ? (
              <p className="text-[13px] text-light-on-surface-variant py-4 text-center">
                No reported results yet.
              </p>
            ) : (
              <ul className="flex flex-col gap-1.5">
                {patient.results.map((res) => {
                  const isAbnormal = res.flag === 'High' || res.flag === 'Low';
                  return (
                    <li
                      key={res.id}
                      className={`rounded-lg p-2.5 border flex items-center justify-between gap-2 ${
                        isAbnormal
                          ? 'bg-light-error-container/50 border-light-error/30'
                          : 'bg-light-surface-container-low border-light-outline-variant/70'
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="text-[12px] font-semibold text-light-on-surface block truncate">
                          {res.name}
                        </span>
                        <span className="font-mono text-[12px] text-light-on-surface-variant tabular-nums block truncate">
                          {res.value}
                        </span>
                      </div>
                      {isAbnormal ? (
                        <span className="inline-flex items-center gap-0.5 px-2 py-1 rounded bg-light-error-container text-light-on-error-container text-[11px] font-semibold shrink-0">
                          {res.flag === 'High' ? (
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                          ) : (
                            <ArrowDown className="w-3 h-3" aria-hidden="true" />
                          )}
                          <span>{res.flag}</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold text-light-primary shrink-0">
                          {res.flag}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Right Column: SOAP Round Note */}
        <section className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-light-outline-variant/60">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-headline text-[16px] font-semibold text-light-on-surface whitespace-nowrap">
                Routine ward round note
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
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <FilePenLine className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>
                  {isSigned
                    ? `Signed & Locked · ${note.signedBy || 'Dr. Priya Verma'}`
                    : note.lastSavedAt
                      ? `Draft · Saved ${note.lastSavedAt}`
                      : 'Draft'}
                </span>
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isSigned}
                onClick={onSaveRoundDraft}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary text-[14px] font-semibold whitespace-nowrap hover:bg-light-secondary-container/50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-[17px] h-[17px]" aria-hidden="true" />
                <span>Save Draft</span>
              </button>
              <button
                type="button"
                disabled={isSigned}
                onClick={onSignRoundNote}
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold whitespace-nowrap shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <BadgeCheck className="w-[17px] h-[17px]" aria-hidden="true" />
                <span>{isSigned ? 'Round Signed' : 'Sign Round Note'}</span>
              </button>
            </div>
          </div>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              if (!isSigned) onSignRoundNote();
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(
                [
                  {
                    key: 'subjective' as const,
                    label: 'Subjective',
                    placeholder: 'Complaints since last round...',
                  },
                  {
                    key: 'objective' as const,
                    label: 'Objective',
                    placeholder: 'Examination findings...',
                  },
                  {
                    key: 'assessment' as const,
                    label: 'Assessment',
                    placeholder: 'Clinical impression...',
                  },
                  {
                    key: 'plan' as const,
                    label: 'Plan',
                    placeholder: 'Treatment plan...',
                  },
                ]
              ).map((field) => (
                <label key={field.key} className="flex flex-col gap-1">
                  <span className="text-[14px] font-semibold text-light-on-surface">
                    {field.label} <span className="text-light-error">*</span>
                  </span>
                  <textarea
                    rows={3}
                    required
                    disabled={isSigned}
                    value={note[field.key]}
                    onChange={(e) => onUpdateRoundNote({ [field.key]: e.target.value })}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] leading-5 text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 disabled:bg-light-surface-container-low/70 disabled:text-light-on-surface-variant"
                  />
                </label>
              ))}
            </div>

            <div className="flex flex-col gap-3 pt-3 border-t border-light-outline-variant/60">
              <label className="flex flex-col gap-1 max-w-xs">
                <span className="text-[14px] font-semibold text-light-on-surface">
                  Patient condition <span className="text-light-error">*</span>
                </span>
                <select
                  required
                  disabled={isSigned}
                  value={note.condition}
                  onChange={(e) =>
                    onUpdateRoundNote({ condition: e.target.value as RoundCondition })
                  }
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20 disabled:bg-light-surface-container-low/70"
                >
                  <option value="Improving">Improving</option>
                  <option value="Same">Same</option>
                  <option value="Worsening">Worsening</option>
                </select>
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-[14px] font-semibold text-light-on-surface">
                  Round actions
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(
                    [
                      { key: 'continueMeds', label: 'Continue medicines' },
                      { key: 'changeMeds', label: 'Change medicines' },
                      { key: 'newInvestigation', label: 'New investigation' },
                      { key: 'dietChange', label: 'Diet change' },
                      { key: 'crossConsultation', label: 'Cross consultation' },
                      { key: 'planDischarge', label: 'Plan discharge' },
                    ] as const
                  ).map((item) => (
                    <label
                      key={item.key}
                      className={`flex items-center gap-2 min-h-[44px] px-3 rounded-lg border border-light-outline-variant/80 bg-light-surface-container-low/60 transition-colors ${
                        isSigned ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer hover:border-light-primary/50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        disabled={isSigned}
                        checked={note.actions[item.key]}
                        onChange={() => handleActionToggle(item.key)}
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary shrink-0 accent-[#00652C] w-4 h-4"
                      />
                      <span className="text-[12px] font-semibold text-light-on-surface leading-tight">
                        {item.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </form>
        </section>
      </main>

      {/* Log Vitals Modal */}
      {vitalsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setVitalsModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-md bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/60">
              <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                Record new vitals — {patient.name}
              </h3>
              <button
                type="button"
                onClick={() => setVitalsModalOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveVitals} className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">Temp (°F)</span>
                <input
                  type="number"
                  step="0.1"
                  value={newTemp}
                  onChange={(e) => setNewTemp(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">Pulse (bpm)</span>
                <input
                  type="number"
                  value={newPulse}
                  onChange={(e) => setNewPulse(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">BP Systolic</span>
                <input
                  type="number"
                  value={newSys}
                  onChange={(e) => setNewSys(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">BP Diastolic</span>
                <input
                  type="number"
                  value={newDia}
                  onChange={(e) => setNewDia(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">SpO2 (%)</span>
                <input
                  type="number"
                  min="50"
                  max="100"
                  value={newSpo2}
                  onChange={(e) => setNewSpo2(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">Resp rate (/min)</span>
                <input
                  type="number"
                  value={newRr}
                  onChange={(e) => setNewRr(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <div className="col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVitalsModalOpen(false)}
                  className="min-h-[40px] px-4 rounded-lg border border-light-outline-variant text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold"
                >
                  Save Vitals
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log I/O Modal */}
      {ioModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/35"
            onClick={() => setIoModalOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-10 w-full max-w-sm bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant/60">
              <h3 className="font-headline text-[16px] font-semibold text-light-on-surface">
                Log fluid intake / output
              </h3>
              <button
                type="button"
                onClick={() => setIoModalOpen(false)}
                className="p-1 rounded hover:bg-light-surface-container"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveIo} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">Add intake (mL)</span>
                <input
                  type="number"
                  min="0"
                  value={addIntake}
                  onChange={(e) => setAddIntake(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold">Add output (mL)</span>
                <input
                  type="number"
                  min="0"
                  value={addOutput}
                  onChange={(e) => setAddOutput(e.target.value)}
                  className="min-h-[40px] px-3 rounded-lg border border-light-outline-variant font-mono text-[13px]"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIoModalOpen(false)}
                  className="min-h-[40px] px-4 rounded-lg border border-light-outline-variant text-[13px] font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold"
                >
                  Update I/O
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
