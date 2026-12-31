import { useState, useEffect, useCallback } from 'react';
import type {
  ActiveModule,
  AdmissionNote,
  AdmissionSubTab,
  CatalogTest,
  MarDoseEntry,
  MarMedicationRow,
  MarTimeSlot,
  MedicationOrder,
  PatientRecord,
  PriorityLevel,
  VitalSeriesPoint,
  WardRoundNote,
} from './types/clinical';
import {
  BACKGROUND_IMAGE_PATH,
  INITIAL_PATIENTS,
  getCurrentTimeAmPm,
} from './data/seedData';
import {
  IconRail,
  PatientSidebar,
  ScreenNavHeader,
  PatientBanner,
} from './components/SidebarAndHeader';
import { AdmissionNoteView } from './components/AdmissionNoteView';
import { MedicationOrdersView } from './components/MedicationOrdersView';
import { InvestigationsView } from './components/InvestigationsView';
import { WardRoundView } from './components/WardRoundView';
import { MarView } from './components/MarView';
import { NewAdmissionModal } from './components/NewAdmissionModal';
import { Toast, type ToastMessage } from './components/Toast';

const STORAGE_KEY = 'vanacare_his_patients_v1';

function loadInitialPatients(): PatientRecord[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return INITIAL_PATIENTS;
}

function buildMarRowFromOrder(order: MedicationOrder): MarMedicationRow {
  const slots: { slot: MarTimeSlot; time: string }[] =
    order.freq === 'BD'
      ? [
          { slot: '10–12', time: '10:00' },
          { slot: '20–06', time: '22:00' },
        ]
      : order.freq === 'TDS'
        ? [
            { slot: '06–10', time: '08:00' },
            { slot: '12–16', time: '14:00' },
            { slot: '20–06', time: '22:00' },
          ]
        : order.freq === 'QID'
          ? [
              { slot: '06–10', time: '06:00' },
              { slot: '10–12', time: '12:00' },
              { slot: '16–20', time: '18:00' },
              { slot: '20–06', time: '23:00' },
            ]
          : order.freq === 'HS'
            ? [{ slot: '20–06', time: '22:00' }]
            : order.freq === 'STAT'
              ? [{ slot: '12–16', time: 'NOW' }]
              : [{ slot: '12–16', time: '14:00' }];

  const isPrn = order.freq === 'SOS';
  const rowId = `mar-ord-${order.id}`;

  return {
    id: rowId,
    name: order.drug.replace(/^(Inj\.|Tab\.|Cap\.)\s*/i, ''),
    dosageSummary: `${order.dose} ${order.unit} · ${order.route} · ${order.freq}`,
    route: order.route,
    icon: order.route === 'SC' ? 'syringe' : order.route === 'IV' ? 'vaccines' : 'pill',
    isHighAlert: order.isHighAlert,
    isPrn,
    doses: slots.map((s, idx) => ({
      id: `${rowId}-d-${idx}`,
      medicationId: rowId,
      slot: s.slot,
      scheduledTime: s.time,
      status: order.freq === 'STAT' ? 'due' : 'scheduled',
      rights: { patient: false, drug: false, dose: false, route: false, time: false },
    })),
  };
}

export default function App() {
  const [patients, setPatients] = useState<PatientRecord[]>(loadInitialPatients);
  const [activePatientId, setActivePatientId] = useState<string>(
    () => loadInitialPatients()[0]?.id ?? INITIAL_PATIENTS[0].id
  );
  const [activeModule, setActiveModule] = useState<ActiveModule>('admission');
  const [admissionSubTab, setAdmissionSubTab] = useState<AdmissionSubTab>('note');
  const [mobilePatientsOpen, setMobilePatientsOpen] = useState(false);
  const [newAdmissionOpen, setNewAdmissionOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
    } catch {
      // ignore storage quota errors
    }
  }, [patients]);

  const showToast = useCallback(
    (message: string, tone: ToastMessage['tone'] = 'success') => {
      const id = String(Date.now());
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 3200);
    },
    []
  );

  const activePatient =
    patients.find((p) => p.id === activePatientId) ?? patients[0];

  const updateActivePatient = useCallback(
    (updater: (patient: PatientRecord) => PatientRecord) => {
      setPatients((prev) =>
        prev.map((p) => (p.id === activePatientId ? updater(p) : p))
      );
    },
    [activePatientId]
  );

  // Admission note handlers
  const handleUpdateAdmissionNote = (updates: Partial<AdmissionNote>) => {
    updateActivePatient((p) => ({
      ...p,
      admissionNote: { ...p.admissionNote, ...updates },
    }));
  };

  const handleSaveAdmissionDraft = () => {
    const timeStr = getCurrentTimeAmPm();
    updateActivePatient((p) => ({
      ...p,
      admissionNote: { ...p.admissionNote, lastSavedAt: timeStr },
    }));
    showToast(`Admission note draft saved at ${timeStr}`, 'success');
  };

  const handleSignAdmissionNote = () => {
    updateActivePatient((p) => ({
      ...p,
      admissionNote: {
        ...p.admissionNote,
        status: 'signed',
        signedBy: 'Dr. Priya Verma',
        lastSavedAt: getCurrentTimeAmPm(),
      },
    }));
    showToast('Admission clinical note signed & locked', 'success');
  };

  // Medication order handlers
  const handleAddMedicationOrder = (order: MedicationOrder) => {
    updateActivePatient((p) => ({
      ...p,
      medicationOrders: [...p.medicationOrders, order],
      medicationOrdersSigned: false,
    }));
    showToast(`Queued ${order.drug} ${order.dose} ${order.unit}`, 'success');
  };

  const handleRemoveMedicationOrder = (orderId: string) => {
    updateActivePatient((p) => ({
      ...p,
      medicationOrders: p.medicationOrders.filter((o) => o.id !== orderId),
    }));
  };

  const handleSignMedicationOrders = () => {
    let addedCount = 0;
    updateActivePatient((p) => {
      const unsigned = p.medicationOrders.filter((o) => !o.signed);
      addedCount = unsigned.length;
      const newMarRows = unsigned
        .filter((o) => !p.marRows.some((m) => m.id === `mar-ord-${o.id}`))
        .map(buildMarRowFromOrder);

      return {
        ...p,
        medicationOrdersSigned: true,
        medicationOrders: p.medicationOrders.map((o) => ({ ...o, signed: true })),
        marRows: [...p.marRows, ...newMarRows],
      };
    });
    showToast(
      addedCount > 0
        ? `${addedCount} medication order${addedCount > 1 ? 's' : ''} sent to Pharmacy & MAR`
        : 'Orders already synced to Pharmacy & MAR',
      'success'
    );
  };

  // Investigation handlers
  const handleToggleTest = (test: CatalogTest, priority: PriorityLevel) => {
    updateActivePatient((p) => {
      const exists = p.investigations.find((i) => i.name === test.name);
      if (exists) {
        return {
          ...p,
          investigations: p.investigations.filter((i) => i.name !== test.name),
        };
      }
      return {
        ...p,
        investigationsSigned: false,
        investigations: [
          ...p.investigations,
          {
            id: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: test.name,
            chipLabel: test.chipLabel,
            category: test.category,
            priority,
          },
        ],
      };
    });
  };

  const handleRemoveInvestigation = (invId: string) => {
    updateActivePatient((p) => ({
      ...p,
      investigations: p.investigations.filter((i) => i.id !== invId),
    }));
  };

  const handleSignInvestigations = () => {
    let count = 0;
    updateActivePatient((p) => {
      const unsigned = p.investigations.filter((i) => !i.signed);
      count = unsigned.length;
      const newPendingResults = unsigned
        .filter((i) => !p.results.some((r) => r.name === i.chipLabel || r.name === i.name))
        .map((i) => ({
          id: `res-ord-${i.id}`,
          name: i.chipLabel,
          value: `Ordered · ${i.priority}`,
          flag: 'Pending' as const,
        }));
      return {
        ...p,
        investigationsSigned: true,
        investigations: p.investigations.map((i) => ({ ...i, signed: true })),
        results: [...p.results, ...newPendingResults],
      };
    });
    showToast(
      count > 0
        ? `${count} investigation${count > 1 ? 's' : ''} sent to LIS & RIS`
        : 'Investigations already sent to LIS & RIS',
      'success'
    );
  };

  // Ward Round handlers
  const handleUpdateRoundNote = (updates: Partial<WardRoundNote>) => {
    updateActivePatient((p) => ({
      ...p,
      wardRoundNote: { ...p.wardRoundNote, ...updates },
    }));
  };

  const handleSaveRoundDraft = () => {
    const timeStr = getCurrentTimeAmPm();
    updateActivePatient((p) => ({
      ...p,
      wardRoundNote: { ...p.wardRoundNote, lastSavedAt: timeStr },
    }));
    showToast(`Ward round draft saved at ${timeStr}`, 'success');
  };

  const handleSignRoundNote = () => {
    updateActivePatient((p) => ({
      ...p,
      wardRoundNote: {
        ...p.wardRoundNote,
        status: 'signed',
        signedBy: 'Dr. Priya Verma',
        lastSavedAt: getCurrentTimeAmPm(),
      },
    }));
    showToast('Ward round SOAP note signed & locked', 'success');
  };

  const handleAddVitals = (point: VitalSeriesPoint) => {
    updateActivePatient((p) => ({
      ...p,
      vitalsHistory: [...p.vitalsHistory.slice(-6), point],
    }));
    showToast('New vitals recorded and trend updated', 'success');
  };

  const handleAdjustFluid = (intakeDelta: number, outputDelta: number) => {
    updateActivePatient((p) => ({
      ...p,
      fluidBalance: {
        intakeMl: p.fluidBalance.intakeMl + intakeDelta,
        outputMl: p.fluidBalance.outputMl + outputDelta,
      },
    }));
    showToast(`Fluid balance updated (+${intakeDelta} in / +${outputDelta} out)`, 'success');
  };

  // MAR dose update handler
  const handleUpdateDose = (
    doseId: string,
    updater: (dose: MarDoseEntry) => MarDoseEntry,
    toastText?: string,
    toastTone: ToastMessage['tone'] = 'success'
  ) => {
    updateActivePatient((p) => ({
      ...p,
      marRows: p.marRows.map((row) => ({
        ...row,
        doses: row.doses.map((d) => (d.id === doseId ? updater(d) : d)),
      })),
    }));
    if (toastText) showToast(toastText, toastTone);
  };

  // New Admission
  const handleAdmitPatient = (newPatient: PatientRecord) => {
    setPatients((prev) => [newPatient, ...prev]);
    setActivePatientId(newPatient.id);
    setActiveModule('admission');
    setAdmissionSubTab('note');
    showToast(`Admitted ${newPatient.name} to Bed ${newPatient.bed}`, 'success');
  };

  return (
    <div className="relative min-h-screen flex overflow-x-hidden bg-light-surface text-light-on-surface font-body">
      {/* Subtle Health Application Background Image Layer */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src={BACKGROUND_IMAGE_PATH}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-light-surface/65" />
      </div>

      {/* Far-Left Compact Icon Rail (60px) */}
      <IconRail
        activeModule={activeModule}
        admissionSubTab={admissionSubTab}
        onSelectAdmissionNote={() => {
          setActiveModule('admission');
          setAdmissionSubTab('note');
        }}
        onSelectMedicationOrders={() => {
          setActiveModule('admission');
          setAdmissionSubTab('medications');
        }}
        onSelectWardRound={() => setActiveModule('ward-round')}
        onSelectMar={() => setActiveModule('mar')}
        onOpenNewAdmission={() => setNewAdmissionOpen(true)}
      />

      {/* Ward Patient List Sidebar (248px) */}
      <PatientSidebar
        patients={patients}
        activePatientId={activePatient.id}
        onSelectPatient={setActivePatientId}
        mobileOpen={mobilePatientsOpen}
        onCloseMobile={() => setMobilePatientsOpen(false)}
      />

      {/* Main Clinical Workspace */}
      <div className="relative z-10 flex-1 min-w-0 flex flex-col p-4 sm:p-5 gap-4">
        <ScreenNavHeader
          activeModule={activeModule}
          onChangeModule={setActiveModule}
          onOpenMobilePatients={() => setMobilePatientsOpen(true)}
        />

        <PatientBanner patient={activePatient} showMarChips={activeModule === 'mar'} />

        {/* Active Module Content */}
        {activeModule === 'admission' && (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Horizontal Sub-Tabs */}
            <div className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-t-md px-6">
              <div
                role="tablist"
                aria-label="Admission and orders sections"
                className="flex items-center gap-6 overflow-x-auto"
              >
                {(
                  [
                    { id: 'note', label: 'Admission note', panel: 'panel-admission-note' },
                    {
                      id: 'medications',
                      label: 'Medication orders',
                      panel: 'panel-medication-orders',
                    },
                    { id: 'investigations', label: 'Investigations', panel: 'panel-investigations' },
                  ] as const
                ).map((tab) => {
                  const selected = admissionSubTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      id={`tab-${tab.id}`}
                      aria-selected={selected}
                      aria-controls={tab.panel}
                      onClick={() => setAdmissionSubTab(tab.id)}
                      className={`inline-flex items-center min-h-[44px] py-3 border-b-2 text-[14px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ${
                        selected
                          ? 'border-light-primary text-light-primary'
                          : 'border-transparent text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {admissionSubTab === 'note' && (
              <AdmissionNoteView
                patient={activePatient}
                onUpdateNote={handleUpdateAdmissionNote}
                onSaveDraft={handleSaveAdmissionDraft}
                onSignNote={handleSignAdmissionNote}
                onSwitchToMedications={() => setAdmissionSubTab('medications')}
                onSwitchToInvestigations={() => setAdmissionSubTab('investigations')}
              />
            )}

            {admissionSubTab === 'medications' && (
              <MedicationOrdersView
                patient={activePatient}
                onAddOrder={handleAddMedicationOrder}
                onRemoveOrder={handleRemoveMedicationOrder}
                onSignOrders={handleSignMedicationOrders}
                onSaveDraft={() => showToast('Medication order draft saved', 'success')}
              />
            )}

            {admissionSubTab === 'investigations' && (
              <InvestigationsView
                patient={activePatient}
                onToggleTest={handleToggleTest}
                onRemoveInvestigation={handleRemoveInvestigation}
                onUpdatePriority={(priority) =>
                  updateActivePatient((p) => ({ ...p, investigationPriority: priority }))
                }
                onUpdateClinicalNotes={(notes) =>
                  updateActivePatient((p) => ({ ...p, investigationClinicalNotes: notes }))
                }
                onSignInvestigations={handleSignInvestigations}
                onSaveDraft={() => showToast('Investigation draft saved', 'success')}
              />
            )}
          </div>
        )}

        {activeModule === 'ward-round' && (
          <WardRoundView
            patient={activePatient}
            onUpdateRoundNote={handleUpdateRoundNote}
            onSaveRoundDraft={handleSaveRoundDraft}
            onSignRoundNote={handleSignRoundNote}
            onAddVitals={handleAddVitals}
            onAdjustFluid={handleAdjustFluid}
          />
        )}

        {activeModule === 'mar' && (
          <MarView patient={activePatient} onUpdateDose={handleUpdateDose} />
        )}
      </div>

      {/* New Admission Modal */}
      <NewAdmissionModal
        open={newAdmissionOpen}
        onClose={() => setNewAdmissionOpen(false)}
        onAdmit={handleAdmitPatient}
        existingCount={patients.length}
      />

      {/* Toast Feedback */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
