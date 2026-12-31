import {
  Hospital,
  Plus,
  ClipboardList,
  Pill,
  Activity,
  Clock,
  AlertCircle,
  CheckCircle2,
  ClipboardPlus,
  Stethoscope,
  Syringe,
  Calendar,
  AlertTriangle,
  Users,
  X,
} from 'lucide-react';
import type { ActiveModule, AdmissionSubTab, PatientRecord } from '../types/clinical';
import { getPatientSidebarStatus } from '../data/seedData';

interface IconRailProps {
  activeModule: ActiveModule;
  admissionSubTab: AdmissionSubTab;
  onSelectAdmissionNote: () => void;
  onSelectMedicationOrders: () => void;
  onSelectWardRound: () => void;
  onSelectMar: () => void;
  onOpenNewAdmission: () => void;
}

export function IconRail({
  activeModule,
  admissionSubTab,
  onSelectAdmissionNote,
  onSelectMedicationOrders,
  onSelectWardRound,
  onSelectMar,
  onOpenNewAdmission,
}: IconRailProps) {
  const isNoteActive =
    activeModule === 'admission' &&
    (admissionSubTab === 'note' || admissionSubTab === 'investigations');
  const isMedActive = activeModule === 'admission' && admissionSubTab === 'medications';
  const isRoundActive = activeModule === 'ward-round';
  const isMarActive = activeModule === 'mar';

  const baseBtn =
    'inline-flex items-center justify-center w-[44px] h-[44px] rounded-md transition-colors duration-150';
  const activeBtn = 'bg-light-secondary-container text-light-on-secondary-container';
  const idleBtn =
    'text-light-on-surface-variant hover:bg-light-secondary-container/60 hover:text-light-primary';

  return (
    <aside className="relative z-20 w-[60px] shrink-0 bg-light-surface-container-lowest/95 border-r border-light-outline-variant/80 flex flex-col items-center py-4 gap-2">
      <div
        className="w-10 h-10 rounded-md bg-light-primary text-light-on-primary flex items-center justify-center mb-3 shadow-sm"
        title="VanaCare HIS"
      >
        <Hospital className="w-[22px] h-[22px]" aria-hidden="true" />
      </div>

      <button
        type="button"
        onClick={onOpenNewAdmission}
        aria-label="New admission"
        title="New admission"
        className={`${baseBtn} ${idleBtn}`}
      >
        <Plus className="w-[22px] h-[22px]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onSelectAdmissionNote}
        aria-label="Admission & clinical notes"
        title="Admission & clinical notes"
        aria-current={isNoteActive ? 'page' : undefined}
        className={`${baseBtn} ${isNoteActive ? activeBtn : idleBtn}`}
      >
        <ClipboardList className="w-[22px] h-[22px]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onSelectMedicationOrders}
        aria-label="Medication orders"
        title="Medication orders"
        aria-current={isMedActive ? 'page' : undefined}
        className={`${baseBtn} ${isMedActive ? activeBtn : idleBtn}`}
      >
        <Pill className="w-[22px] h-[22px]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onSelectWardRound}
        aria-label="Ward round & vitals"
        title="Ward round & vitals"
        aria-current={isRoundActive ? 'page' : undefined}
        className={`${baseBtn} ${isRoundActive ? activeBtn : idleBtn}`}
      >
        <Activity className="w-[22px] h-[22px]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onSelectMar}
        aria-label="MAR schedule"
        title="MAR schedule"
        aria-current={isMarActive ? 'page' : undefined}
        className={`${baseBtn} ${isMarActive ? activeBtn : idleBtn}`}
      >
        <Clock className="w-[22px] h-[22px]" aria-hidden="true" />
      </button>
    </aside>
  );
}

interface PatientSidebarProps {
  patients: PatientRecord[];
  activePatientId: string;
  onSelectPatient: (id: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function PatientSidebar({
  patients,
  activePatientId,
  onSelectPatient,
  mobileOpen,
  onCloseMobile,
}: PatientSidebarProps) {
  const sidebarContent = (
    <div className="h-full flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between pt-1">
        <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
          Ward 3 ({patients.length})
        </h2>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-medium text-light-primary bg-light-secondary-container/60 px-2 py-0.5 rounded-full">
            IPD
          </span>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close patient list"
            className="lg:hidden p-1 rounded text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 overflow-y-auto" role="list" aria-label="Ward 3 patients">
        {patients.map((patient) => {
          const isActive = patient.id === activePatientId;
          const status = getPatientSidebarStatus(patient);

          return (
            <button
              key={patient.id}
              type="button"
              onClick={() => {
                onSelectPatient(patient.id);
                onCloseMobile();
              }}
              className={`w-full text-left rounded-md p-3 transition-colors duration-150 ${
                isActive
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant/80 hover:border-light-primary hover:bg-light-surface-container-low'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-headline text-[14px] font-semibold shrink-0 ${
                    isActive
                      ? 'bg-light-on-primary/20 text-light-on-primary'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {patient.initials}
                </div>
                <div className="min-w-0">
                  <div
                    className={`font-headline text-[14px] font-semibold truncate ${
                      isActive ? 'text-light-on-primary' : 'text-light-on-surface'
                    }`}
                  >
                    {patient.name}
                  </div>
                  <div
                    className={`text-[12px] font-medium flex items-center gap-1 tabular-nums ${
                      isActive
                        ? 'text-light-on-primary-container'
                        : status.tone === 'overdue'
                          ? 'text-light-error'
                          : status.tone === 'done'
                            ? 'text-success'
                            : 'text-light-on-surface-variant'
                    }`}
                  >
                    {!isActive && status.tone === 'overdue' && (
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    {!isActive && status.tone === 'done' && (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span className="truncate">{status.text}</span>
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:block relative z-10 w-[248px] shrink-0 bg-light-surface-container-lowest/90 border-r border-light-outline-variant/80">
        {sidebarContent}
      </aside>

      {/* Mobile/Tablet overlay drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/30 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-[272px] max-w-[85vw] h-full bg-light-surface-container-lowest border-r border-light-outline-variant shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}

interface ScreenNavHeaderProps {
  activeModule: ActiveModule;
  onChangeModule: (mod: ActiveModule) => void;
  onOpenMobilePatients: () => void;
}

export function ScreenNavHeader({
  activeModule,
  onChangeModule,
  onOpenMobilePatients,
}: ScreenNavHeaderProps) {
  const clinicianLabel =
    activeModule === 'mar' ? 'Nurse Kavita · Morning shift' : 'Dr. Priya Verma · Consultant';

  const navBtn = (mod: ActiveModule, label: string, Icon: typeof ClipboardPlus) => {
    const active = activeModule === mod;
    return (
      <button
        type="button"
        onClick={() => onChangeModule(mod)}
        aria-current={active ? 'page' : undefined}
        className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
          active
            ? 'bg-light-primary text-light-on-primary shadow-sm'
            : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
        }`}
      >
        <Icon className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </button>
    );
  };

  return (
    <header className="flex flex-wrap items-center justify-between gap-3">
      <nav aria-label="In-patient modules" className="flex items-center gap-2 overflow-x-auto">
        <button
          type="button"
          onClick={onOpenMobilePatients}
          aria-label="Open Ward 3 patient list"
          className="lg:hidden inline-flex items-center justify-center min-h-[44px] px-3 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary shrink-0"
        >
          <Users className="w-5 h-5" />
        </button>
        {navBtn('admission', 'Admission & orders', ClipboardPlus)}
        {navBtn('ward-round', 'Ward round', Stethoscope)}
        {navBtn('mar', 'MAR', Syringe)}
      </nav>

      <div className="flex items-center gap-3 bg-light-surface-container-lowest/90 border border-light-outline-variant/80 rounded-lg px-3.5 py-1.5 min-h-[44px] whitespace-nowrap shrink-0">
        <Calendar className="w-[18px] h-[18px] text-light-primary shrink-0" aria-hidden="true" />
        <span className="text-[14px] text-light-on-surface-variant tabular-nums">31 Dec 2026</span>
        <span className="text-light-outline-variant" aria-hidden="true">
          |
        </span>
        <span className="text-[12px] font-semibold text-light-on-surface">{clinicianLabel}</span>
      </div>
    </header>
  );
}

interface PatientBannerProps {
  patient: PatientRecord;
  showMarChips?: boolean;
}

export function PatientBanner({ patient, showMarChips = false }: PatientBannerProps) {
  return (
    <section
      aria-label="Active patient summary"
      className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md px-6 py-3 shadow-sm flex flex-wrap items-center justify-between gap-4"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center font-headline text-[16px] font-semibold shrink-0">
          {patient.initials}
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-headline text-[20px] font-semibold leading-7 tracking-[-0.15px] text-light-on-surface">
              {patient.name}
            </h1>
            <span className="text-[12px] font-medium px-2.5 py-0.5 rounded-full bg-light-secondary-container/70 text-light-on-secondary-container whitespace-nowrap">
              {patient.department}
            </span>
          </div>
          <p className="font-mono text-[13px] font-medium text-light-on-surface-variant tabular-nums truncate">
            {patient.age} yrs · {patient.sex} · UHID {patient.uhid} · IP {patient.ipNumber} · Bed{' '}
            {patient.bed} · {patient.weightKg} kg
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {patient.allergies.length > 0 ? (
          <span
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-warning-container text-on-warning-container border border-warning/30 text-[12px] font-semibold whitespace-nowrap"
          >
            <AlertTriangle className="w-[17px] h-[17px] shrink-0" aria-hidden="true" />
            <span>Allergy: {patient.allergies.join(', ')}</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-success-container text-on-success-container text-[12px] font-semibold whitespace-nowrap">
            <CheckCircle2 className="w-[16px] h-[16px] shrink-0" aria-hidden="true" />
            <span>No Known Allergies</span>
          </span>
        )}

        {showMarChips && patient.npoStatus && (
          <span className="inline-flex items-center px-3 py-2 rounded-lg bg-light-secondary-container/70 text-light-on-secondary-container text-[12px] font-semibold tabular-nums whitespace-nowrap">
            {patient.npoStatus}
          </span>
        )}
        {showMarChips && (
          <span className="inline-flex items-center px-3 py-2 rounded-lg bg-light-surface-container text-light-on-surface text-[12px] font-semibold tabular-nums whitespace-nowrap">
            Day {patient.admissionDay}
          </span>
        )}
      </div>
    </section>
  );
}
