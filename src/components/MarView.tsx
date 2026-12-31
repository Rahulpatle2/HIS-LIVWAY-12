import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  AlertCircle,
  Clock,
  Pause,
  Syringe,
  Pill,
  Droplets,
  User,
  FlaskConical,
  Undo2,
  CircleDot,
} from 'lucide-react';
import type {
  FiveRightsState,
  MarDoseEntry,
  MarMedicationRow,
  MarTimeSlot,
  PatientRecord,
} from '../types/clinical';
import { computeMarSummary } from '../data/seedData';
import { StatusRingCard } from './ClinicalCharts';

const TIME_SLOTS: { key: MarTimeSlot; label: string; isNow?: boolean }[] = [
  { key: '06–10', label: '06–10' },
  { key: '10–12', label: '10–12' },
  { key: '12–16', label: '12–16 · NOW', isNow: true },
  { key: '16–20', label: '16–20' },
  { key: '20–06', label: '20–06' },
];

interface MarViewProps {
  patient: PatientRecord;
  onUpdateDose: (
    doseId: string,
    updater: (dose: MarDoseEntry) => MarDoseEntry,
    toastText?: string,
    toastTone?: 'success' | 'warning' | 'info'
  ) => void;
}

function getMedIcon(icon: MarMedicationRow['icon']) {
  if (icon === 'syringe') return Syringe;
  if (icon === 'vaccines') return Droplets;
  if (icon === 'iv') return CircleDot;
  return Pill;
}

function findInitialDoseId(patient: PatientRecord): string | null {
  for (const row of patient.marRows) {
    const due = row.doses.find((d) => d.status === 'due' || d.status === 'overdue');
    if (due) return due.id;
  }
  return patient.marRows[0]?.doses[0]?.id ?? null;
}

export function MarView({ patient, onUpdateDose }: MarViewProps) {
  const [selectedDoseId, setSelectedDoseId] = useState<string | null>(() =>
    findInitialDoseId(patient)
  );

  // Reset selected dose when switching patients
  useEffect(() => {
    setSelectedDoseId(findInitialDoseId(patient));
  }, [patient.id]);

  const selectedContext = useMemo(() => {
    for (const row of patient.marRows) {
      const dose = row.doses.find((d) => d.id === selectedDoseId);
      if (dose) return { row, dose };
    }
    const fallbackRow = patient.marRows[0];
    const fallbackDose = fallbackRow?.doses[0];
    return fallbackRow && fallbackDose ? { row: fallbackRow, dose: fallbackDose } : null;
  }, [patient, selectedDoseId]);

  const [bloodSugar, setBloodSugar] = useState('');
  const [injectionSite, setInjectionSite] = useState<'Abdomen' | 'Arm' | 'Thigh'>('Abdomen');
  const [witness, setWitness] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!selectedContext) return;
    setBloodSugar(selectedContext.dose.bloodSugar ?? (selectedContext.row.name.toLowerCase().includes('insulin') ? '184' : ''));
    setInjectionSite(selectedContext.dose.injectionSite ?? 'Abdomen');
    setWitness(selectedContext.dose.witness ?? '');
    setReason(selectedContext.dose.reason ?? '');
  }, [selectedContext?.dose.id, selectedContext?.dose.status]);

  const mar = computeMarSummary(patient);

  const toggleRight = (rightKey: keyof FiveRightsState) => {
    if (!selectedContext) return;
    onUpdateDose(selectedContext.dose.id, (d) => ({
      ...d,
      rights: { ...d.rights, [rightKey]: !d.rights[rightKey] },
    }));
  };

  const handleMarkGiven = () => {
    if (!selectedContext) return;
    const nowTime = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    const dose = selectedContext.dose;
    onUpdateDose(
      dose.id,
      (d) => ({
        ...d,
        previousState: {
          status: d.status,
          administeredTime: d.administeredTime,
          reason: d.reason,
          bloodSugar: d.bloodSugar,
          injectionSite: d.injectionSite,
          witness: d.witness,
          rights: { ...d.rights },
        },
        status: 'given',
        administeredTime: nowTime,
        bloodSugar: bloodSugar || d.bloodSugar,
        injectionSite,
        witness: witness || d.witness,
        reason: undefined,
        rights: { patient: true, drug: true, dose: true, route: true, time: true },
      }),
      `${selectedContext.row.name} marked given at ${nowTime}`,
      'success'
    );
  };

  const handleHoldOrOmit = (nextStatus: 'held' | 'omitted') => {
    if (!selectedContext) return;
    const cleanReason =
      reason.trim() || (nextStatus === 'held' ? 'Held per clinician' : 'Refused');
    onUpdateDose(
      selectedContext.dose.id,
      (d) => ({
        ...d,
        previousState: {
          status: d.status,
          administeredTime: d.administeredTime,
          reason: d.reason,
          bloodSugar: d.bloodSugar,
          injectionSite: d.injectionSite,
          witness: d.witness,
          rights: { ...d.rights },
        },
        status: nextStatus,
        reason: cleanReason,
      }),
      `${selectedContext.row.name} marked ${nextStatus} (${cleanReason})`,
      'warning'
    );
  };

  const handleUndo = () => {
    if (!selectedContext) return;
    const dose = selectedContext.dose;
    if (!dose.previousState) return;
    const prev = dose.previousState;
    onUpdateDose(
      dose.id,
      (d) => ({
        ...d,
        status: prev.status,
        administeredTime: prev.administeredTime,
        reason: prev.reason,
        bloodSugar: prev.bloodSugar,
        injectionSite: prev.injectionSite,
        witness: prev.witness,
        rights: { ...prev.rights },
        previousState: undefined,
      }),
      `Reverted ${selectedContext.row.name} entry`,
      'info'
    );
  };

  const renderDoseButton = (dose: MarDoseEntry) => {
    const isSelected = selectedContext?.dose.id === dose.id;
    const selectionRing = isSelected ? 'border-2 border-light-on-surface shadow-sm' : 'border';

    if (dose.status === 'given') {
      return (
        <button
          key={dose.id}
          type="button"
          aria-pressed={isSelected}
          onClick={() => setSelectedDoseId(dose.id)}
          className={`inline-flex flex-col items-center justify-center min-w-[68px] min-h-[44px] px-2 py-1 rounded-full bg-success-container text-on-success-container ${
            isSelected ? 'border-2 border-light-on-surface shadow-sm' : 'border border-success/40'
          } font-mono text-[12px] font-medium tabular-nums transition-all`}
        >
          <Check className="w-[14px] h-[14px]" aria-hidden="true" />
          <span>{dose.administeredTime || dose.scheduledTime}</span>
        </button>
      );
    }

    if (dose.status === 'due' || dose.status === 'overdue') {
      return (
        <button
          key={dose.id}
          type="button"
          aria-pressed={isSelected}
          onClick={() => setSelectedDoseId(dose.id)}
          className={`inline-flex flex-col items-center justify-center min-w-[68px] min-h-[44px] px-2 py-1 rounded-full ${
            dose.status === 'overdue'
              ? 'bg-light-error-container text-light-on-error-container border-light-error/50'
              : 'bg-warning-container text-on-warning-container border-warning/50'
          } ${selectionRing} font-mono text-[12px] font-medium tabular-nums transition-all`}
        >
          <AlertCircle className="w-[14px] h-[14px]" aria-hidden="true" />
          <span>{dose.scheduledTime}</span>
        </button>
      );
    }

    if (dose.status === 'held' || dose.status === 'omitted') {
      return (
        <button
          key={dose.id}
          type="button"
          aria-pressed={isSelected}
          onClick={() => setSelectedDoseId(dose.id)}
          className={`inline-flex flex-col items-center justify-center min-w-[68px] min-h-[44px] px-2 py-1 rounded-full bg-light-error-container text-light-on-error-container ${
            isSelected
              ? 'border-2 border-light-on-surface shadow-sm'
              : 'border border-light-error/40'
          } font-mono text-[11px] font-medium transition-all`}
        >
          <Pause className="w-[14px] h-[14px]" aria-hidden="true" />
          <span className="max-w-[58px] truncate">
            {dose.reason || (dose.status === 'held' ? 'Held' : 'Omit')}
          </span>
        </button>
      );
    }

    return (
      <button
        key={dose.id}
        type="button"
        aria-pressed={isSelected}
        onClick={() => setSelectedDoseId(dose.id)}
        className={`inline-flex flex-col items-center justify-center min-w-[68px] min-h-[44px] px-2 py-1 rounded-full bg-light-surface-container-low text-light-primary ${
          isSelected
            ? 'border-2 border-light-on-surface shadow-sm'
            : 'border border-dashed border-light-primary/60'
        } font-mono text-[12px] font-medium tabular-nums transition-all`}
      >
        <Clock className="w-[14px] h-[14px]" aria-hidden="true" />
        <span>{dose.scheduledTime}</span>
      </button>
    );
  };

  const statusBanner = () => {
    if (!selectedContext) return null;
    const d = selectedContext.dose;
    if (d.status === 'given') {
      return {
        text: `Status: Given · ${d.administeredTime || d.scheduledTime}`,
        cls: 'text-on-success-container bg-success-container',
      };
    }
    if (d.status === 'held') {
      return {
        text: `Status: Held · ${d.reason || d.scheduledTime}`,
        cls: 'text-light-on-error-container bg-light-error-container',
      };
    }
    if (d.status === 'omitted') {
      return {
        text: `Status: Omitted · ${d.reason || d.scheduledTime}`,
        cls: 'text-light-on-error-container bg-light-error-container',
      };
    }
    if (d.status === 'overdue') {
      return {
        text: `Status: Overdue · ${d.scheduledTime}`,
        cls: 'text-light-on-error-container bg-light-error-container',
      };
    }
    if (d.status === 'scheduled') {
      return {
        text: `Status: Scheduled · ${d.scheduledTime}`,
        cls: 'text-light-on-secondary-container bg-light-secondary-container/60',
      };
    }
    return {
      text: `Status: Due · ${d.scheduledTime}`,
      cls: 'text-on-warning-container bg-warning-container/60',
    };
  };

  const banner = statusBanner();
  const SelectedIcon = selectedContext ? getMedIcon(selectedContext.row.icon) : Pill;

  return (
    <div className="flex flex-col gap-4">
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

      {/* Main 2-Column Workspace: MAR Grid + Five Rights Drawer */}
      <main className="grid grid-cols-1 lg:grid-cols-[1fr_308px] gap-4 flex-1 items-start">
        {/* Time-Slot MAR Grid */}
        <section
          aria-label="Medication administration time-slot grid"
          className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md shadow-sm overflow-hidden flex flex-col"
        >
          {patient.marRows.length === 0 ? (
            <div className="p-10 text-center text-light-on-surface-variant text-[14px]">
              No active MAR medications yet. Sign medication orders under Admission &amp; orders to
              populate this schedule.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant/70 bg-light-surface-container-low/80">
                    <th
                      scope="col"
                      className="px-3.5 py-3 font-headline text-[14px] font-semibold text-light-on-surface"
                    >
                      Medication
                    </th>
                    {TIME_SLOTS.map((slot) => (
                      <th
                        key={slot.key}
                        scope="col"
                        className={`px-1.5 py-3 text-center font-mono text-[12px] font-medium tabular-nums whitespace-nowrap ${
                          slot.isNow
                            ? 'text-light-primary bg-light-secondary-container/45'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        {slot.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant/50">
                  {patient.marRows.map((row) => {
                    const MedIcon = getMedIcon(row.icon);
                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-light-surface-container-low/40 transition-colors"
                      >
                        <td className="px-3.5 py-3">
                          <div className="flex items-center gap-2.5">
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                                row.isHighAlert
                                  ? 'bg-light-error-container/70 text-light-error'
                                  : 'bg-light-secondary-container/60 text-light-primary'
                              }`}
                            >
                              <MedIcon className="w-[18px] h-[18px]" aria-hidden="true" />
                            </span>
                            <div>
                              <div className="flex items-center gap-1.5 whitespace-nowrap">
                                <span className="font-headline text-[14px] font-semibold text-light-on-surface">
                                  {row.name}
                                </span>
                                {row.isHighAlert && (
                                  <span className="px-1.5 py-0.5 rounded bg-light-error text-light-on-error text-[10px] font-semibold">
                                    HIGH
                                  </span>
                                )}
                                {row.isPrn && (
                                  <span className="px-1.5 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container text-[10px] font-semibold">
                                    PRN
                                  </span>
                                )}
                              </div>
                              <p className="font-mono text-[12px] text-light-on-surface-variant tabular-nums whitespace-nowrap">
                                {row.dosageSummary}
                              </p>
                            </div>
                          </div>
                        </td>

                        {TIME_SLOTS.map((slot) => {
                          const slotDoses = row.doses.filter((d) => d.slot === slot.key);
                          return (
                            <td
                              key={slot.key}
                              className={`px-1.5 py-3 text-center ${
                                slot.isNow ? 'bg-light-secondary-container/20' : ''
                              }`}
                            >
                              {slotDoses.length > 0 && (
                                <div className="flex flex-col items-center gap-1">
                                  {slotDoses.map(renderDoseButton)}
                                </div>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Legend Footer */}
          <div className="px-4 py-3 border-t border-light-outline-variant/60 bg-light-surface-container-low/50 flex flex-wrap items-center gap-4 text-[12px] font-medium text-light-on-surface-variant">
            <span className="inline-flex items-center gap-1">
              <Check className="w-3.5 h-3.5 text-success" aria-hidden="true" />
              <span>Given</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 text-warning" aria-hidden="true" />
              <span>Due</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-light-primary" aria-hidden="true" />
              <span>Scheduled</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <Pause className="w-3.5 h-3.5 text-light-error" aria-hidden="true" />
              <span>Held</span>
            </span>
          </div>
        </section>

        {/* Right: Five Rights & Administration Sign-Off Drawer */}
        <aside
          aria-label="Selected dose administration sign-off"
          className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-4 shadow-sm flex flex-col gap-3"
        >
          {!selectedContext ? (
            <p className="text-[13px] text-light-on-surface-variant text-center py-8">
              Select a scheduled dose from the grid to verify and record administration.
            </p>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2 pb-2.5 border-b border-light-outline-variant/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                      selectedContext.row.isHighAlert
                        ? 'bg-light-error-container/70 text-light-error'
                        : 'bg-light-secondary-container/60 text-light-primary'
                    }`}
                  >
                    <SelectedIcon className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h2 className="font-headline text-[16px] font-semibold text-light-on-surface truncate">
                      {selectedContext.row.name}
                    </h2>
                    <p className="font-mono text-[12px] text-light-on-surface-variant tabular-nums">
                      {selectedContext.row.dosageSummary}
                    </p>
                  </div>
                </div>
                {selectedContext.row.isHighAlert && (
                  <span className="px-1.5 py-0.5 rounded bg-light-error text-light-on-error text-[11px] font-semibold shrink-0">
                    HIGH
                  </span>
                )}
              </div>

              {banner && (
                <p
                  className={`text-[12px] font-semibold px-3 py-1.5 rounded-lg tabular-nums ${banner.cls}`}
                >
                  {banner.text}
                </p>
              )}

              {/* 5 Rights Verification */}
              <div className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  5 rights (tap each)
                </span>
                <div className="grid grid-cols-5 gap-1 text-center">
                  {(
                    [
                      { key: 'patient', label: 'Patient', Icon: User },
                      { key: 'drug', label: 'Drug', Icon: Pill },
                      { key: 'dose', label: 'Dose', Icon: FlaskConical },
                      { key: 'route', label: 'Route', Icon: Syringe },
                      { key: 'time', label: 'Time', Icon: Clock },
                    ] as const
                  ).map(({ key, label, Icon }) => {
                    const active = selectedContext.dose.rights[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleRight(key)}
                        className={`flex flex-col items-center justify-center gap-1 min-h-[48px] py-1.5 rounded-lg transition-colors duration-150 ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant hover:border-light-primary'
                        }`}
                      >
                        <Icon className="w-[16px] h-[16px]" aria-hidden="true" />
                        <span className="text-[11px] font-medium">{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Blood Sugar & Injection Site (contextual for SC / Insulin, shown cleanly) */}
              {selectedContext.row.route === 'SC' && (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-light-on-surface">
                      Blood sugar (mg/dL)
                    </span>
                    <input
                      type="number"
                      value={bloodSugar}
                      onChange={(e) => setBloodSugar(e.target.value)}
                      placeholder="e.g. 180"
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant font-mono text-[14px] text-light-on-surface tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                    />
                  </label>

                  <div className="flex flex-col gap-1">
                    <span className="text-[12px] font-semibold text-light-on-surface">
                      Injection site
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['Abdomen', 'Arm', 'Thigh'] as const).map((site) => {
                        const active = injectionSite === site;
                        return (
                          <button
                            key={site}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setInjectionSite(site)}
                            className={`min-h-[42px] px-2 rounded-lg text-[12px] font-semibold transition-colors ${
                              active
                                ? 'bg-light-primary text-light-on-primary'
                                : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:border-light-primary'
                            }`}
                          >
                            {site}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              {/* Witness (Second Nurse) */}
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Witness (second nurse)
                </span>
                <input
                  type="text"
                  value={witness}
                  onChange={(e) => setWitness(e.target.value)}
                  placeholder="Name / PIN"
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                />
              </label>

              {/* Reason (Hold / Omit) */}
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface">
                  Reason (for hold / omit)
                </span>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. NPO, refused"
                  className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
                />
              </label>

              {/* Actions */}
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleMarkGiven}
                  className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors"
                >
                  <Check className="w-[18px] h-[18px]" aria-hidden="true" />
                  <span>Sign &amp; mark given</span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleHoldOrOmit('held')}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary text-[12px] font-semibold hover:bg-light-secondary-container/50 transition-colors"
                  >
                    Hold
                  </button>
                  <button
                    type="button"
                    onClick={() => handleHoldOrOmit('omitted')}
                    className="min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-error text-[12px] font-semibold hover:bg-light-error-container/40 transition-colors"
                  >
                    Omit / refused
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!selectedContext.dose.previousState}
                  onClick={handleUndo}
                  className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-low text-light-on-surface-variant text-[12px] font-semibold hover:text-light-primary transition-colors disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <Undo2 className="w-4 h-4" aria-hidden="true" />
                  <span>Undo entry</span>
                </button>
              </div>
            </>
          )}
        </aside>
      </main>
    </div>
  );
}
