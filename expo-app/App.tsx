import React, { useCallback, useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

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
} from './src/types/clinical';
import {
  INITIAL_PATIENTS,
  getCurrentTimeAmPm,
  getPatientSidebarStatus,
} from './src/data/seedData';
import { colors, fonts, radii, shadowCard } from './src/theme';
import { AdmissionNoteScreen } from './src/components/AdmissionNoteScreen';
import { MedicationOrdersScreen } from './src/components/MedicationOrdersScreen';
import { InvestigationsScreen } from './src/components/InvestigationsScreen';
import { WardRoundScreen } from './src/components/WardRoundScreen';
import { MarScreen } from './src/components/MarScreen';
import { NewAdmissionModal } from './src/components/NewAdmissionModal';

const STORAGE_KEY = 'vanacare_his_rn_patients_v1';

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

  const rowId = `mar-ord-${order.id}`;
  return {
    id: rowId,
    name: order.drug.replace(/^(Inj\.|Tab\.|Cap\.)\s*/i, ''),
    dosageSummary: `${order.dose} ${order.unit} · ${order.route} · ${order.freq}`,
    route: order.route,
    icon: order.route === 'SC' ? 'syringe' : order.route === 'IV' ? 'vaccines' : 'pill',
    isHighAlert: order.isHighAlert,
    isPrn: order.freq === 'SOS',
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

function VanaCareApp() {
  const { width } = useWindowDimensions();
  const showSidebar = width >= 960;

  const [patients, setPatients] = useState<PatientRecord[]>(INITIAL_PATIENTS);
  const [activePatientId, setActivePatientId] = useState<string>(INITIAL_PATIENTS[0].id);
  const [activeModule, setActiveModule] = useState<ActiveModule>('admission');
  const [subTab, setSubTab] = useState<AdmissionSubTab>('note');
  const [patientDrawerOpen, setPatientDrawerOpen] = useState(false);
  const [newAdmissionOpen, setNewAdmissionOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; tone: 'success' | 'warning' | 'info' } | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setPatients(parsed);
            setActivePatientId(parsed[0].id);
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(patients)).catch(() => {});
  }, [patients]);

  const showToast = useCallback((msg: string, tone: 'success' | 'warning' | 'info' = 'success') => {
    setToast({ msg, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.msg === msg ? null : curr));
    }, 2800);
  }, []);

  const activePatient = patients.find((p) => p.id === activePatientId) ?? patients[0];

  const updateActive = useCallback(
    (fn: (p: PatientRecord) => PatientRecord) => {
      setPatients((prev) => prev.map((p) => (p.id === activePatientId ? fn(p) : p)));
    },
    [activePatientId]
  );

  const renderPatientList = (onPick?: () => void) => (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontSize: 16, fontWeight: '700', color: colors.onSurface }}>
          Ward 3 ({patients.length})
        </Text>
        <View style={styles.ipdBadge}>
          <Text style={{ fontSize: 11, fontWeight: '700', color: colors.primary }}>IPD</Text>
        </View>
      </View>

      {patients.map((pat) => {
        const isActive = pat.id === activePatient.id;
        const st = getPatientSidebarStatus(pat);
        return (
          <Pressable
            key={pat.id}
            onPress={() => {
              setActivePatientId(pat.id);
              onPick?.();
            }}
            style={[
              styles.patCard,
              isActive && { backgroundColor: colors.primary, borderColor: colors.primary },
            ]}
          >
            <View
              style={[
                styles.patAvatar,
                { backgroundColor: isActive ? 'rgba(255,255,255,0.22)' : colors.secondaryContainer },
              ]}
            >
              <Text style={{ fontSize: 13, fontWeight: '700', color: isActive ? '#FFF' : colors.onSecondaryContainer }}>
                {pat.initials}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{ fontSize: 14, fontWeight: '700', color: isActive ? '#FFF' : colors.onSurface }}
                numberOfLines={1}
              >
                {pat.name}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                {!isActive && st.tone === 'overdue' && (
                  <Ionicons name="alert-circle" size={12} color={colors.error} />
                )}
                {!isActive && st.tone === 'done' && (
                  <Ionicons name="checkmark-circle" size={12} color={colors.success} />
                )}
                <Text
                  style={{
                    fontSize: 12,
                    color: isActive
                      ? colors.onPrimaryContainer
                      : st.tone === 'overdue'
                        ? colors.error
                        : st.tone === 'done'
                          ? colors.success
                          : colors.onSurfaceVariant,
                  }}
                >
                  {st.text}
                </Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );

  return (
    <SafeAreaView style={styles.root} edges={['top', 'left', 'right', 'bottom']}>
      <StatusBar style="dark" />
      <View style={styles.shell}>
        {/* Far-Left Compact Icon Rail */}
        <View style={styles.iconRail}>
          <View style={styles.brandBox}>
            <Ionicons name="medkit" size={20} color="#FFF" />
          </View>
          <Pressable onPress={() => setNewAdmissionOpen(true)} style={styles.railBtn}>
            <Ionicons name="add" size={22} color={colors.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => {
              setActiveModule('admission');
              setSubTab('note');
            }}
            style={[
              styles.railBtn,
              activeModule === 'admission' && subTab !== 'medications' && styles.railBtnActive,
            ]}
          >
            <Ionicons name="clipboard-outline" size={21} color={activeModule === 'admission' && subTab !== 'medications' ? colors.onSecondaryContainer : colors.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => {
              setActiveModule('admission');
              setSubTab('medications');
            }}
            style={[
              styles.railBtn,
              activeModule === 'admission' && subTab === 'medications' && styles.railBtnActive,
            ]}
          >
            <Ionicons name="medical-outline" size={21} color={activeModule === 'admission' && subTab === 'medications' ? colors.onSecondaryContainer : colors.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => setActiveModule('ward-round')}
            style={[styles.railBtn, activeModule === 'ward-round' && styles.railBtnActive]}
          >
            <Ionicons name="pulse-outline" size={21} color={activeModule === 'ward-round' ? colors.onSecondaryContainer : colors.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => setActiveModule('mar')}
            style={[styles.railBtn, activeModule === 'mar' && styles.railBtnActive]}
          >
            <Ionicons name="time-outline" size={21} color={activeModule === 'mar' ? colors.onSecondaryContainer : colors.onSurfaceVariant} />
          </Pressable>
        </View>

        {/* Persistent Sidebar on Tablet */}
        {showSidebar && (
          <View style={styles.sidebar}>
            <ScrollView>{renderPatientList()}</ScrollView>
          </View>
        )}

        {/* Main Workspace */}
        <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.workspace}>
          {/* Top Screen Navigation */}
          <View style={styles.topBar}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, alignItems: 'center' }}>
              {!showSidebar && (
                <Pressable onPress={() => setPatientDrawerOpen(true)} style={styles.navBtn}>
                  <Ionicons name="people-outline" size={18} color={colors.primary} />
                </Pressable>
              )}
              {(
                [
                  { id: 'admission' as const, label: 'Admission & orders', icon: 'add-circle-outline' as const },
                  { id: 'ward-round' as const, label: 'Ward round', icon: 'pulse-outline' as const },
                  { id: 'mar' as const, label: 'MAR', icon: 'time-outline' as const },
                ]
              ).map((m) => {
                const active = activeModule === m.id;
                return (
                  <Pressable
                    key={m.id}
                    onPress={() => setActiveModule(m.id)}
                    style={[styles.navBtn, active && { backgroundColor: colors.primary, borderColor: colors.primary }]}
                  >
                    <Ionicons name={m.icon} size={17} color={active ? '#FFF' : colors.onSurface} />
                    <Text style={{ fontSize: 13, fontWeight: '700', color: active ? '#FFF' : colors.onSurface }}>
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.clinicianChip}>
              <Ionicons name="calendar-outline" size={15} color={colors.primary} />
              <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>31 Dec 2026</Text>
              <Text style={{ color: colors.outlineVariant }}>|</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.onSurface }}>
                {activeModule === 'mar' ? 'Nurse Kavita · Morning shift' : 'Dr. Priya Verma · Consultant'}
              </Text>
            </View>
          </View>

          {/* Patient Banner */}
          <View style={styles.banner}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1, minWidth: 220 }}>
              <View style={styles.bannerAvatar}>
                <Text style={{ fontSize: 16, fontWeight: '700', color: colors.onSecondaryContainer }}>
                  {activePatient.initials}
                </Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Text style={{ fontSize: 19, fontWeight: '700', color: colors.onSurface }}>
                    {activePatient.name}
                  </Text>
                  <View style={styles.deptBadge}>
                    <Text style={{ fontSize: 11, fontWeight: '600', color: colors.onSecondaryContainer }}>
                      {activePatient.department}
                    </Text>
                  </View>
                </View>
                <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.onSurfaceVariant }}>
                  {activePatient.age} yrs · {activePatient.sex} · UHID {activePatient.uhid} · IP {activePatient.ipNumber} · Bed {activePatient.bed} · {activePatient.weightKg} kg
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {activePatient.allergies.length > 0 ? (
                <View style={styles.allergyBadge}>
                  <Ionicons name="warning" size={16} color={colors.onWarningContainer} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.onWarningContainer }}>
                    Allergy: {activePatient.allergies.join(', ')}
                  </Text>
                </View>
              ) : (
                <View style={styles.safeBadge}>
                  <Ionicons name="checkmark-circle" size={15} color={colors.onSuccessContainer} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: colors.onSuccessContainer }}>
                    No Known Allergies
                  </Text>
                </View>
              )}

              {activeModule === 'mar' && activePatient.npoStatus && (
                <View style={styles.npoBadge}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSecondaryContainer }}>
                    {activePatient.npoStatus}
                  </Text>
                </View>
              )}
              {activeModule === 'mar' && (
                <View style={styles.dayBadge}>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSurface }}>
                    Day {activePatient.admissionDay}
                  </Text>
                </View>
              )}
            </View>
          </View>

          {/* Module Body */}
          {activeModule === 'admission' && (
            <View>
              <View style={styles.subTabBar}>
                {(
                  [
                    { id: 'note', label: 'Admission note' },
                    { id: 'medications', label: 'Medication orders' },
                    { id: 'investigations', label: 'Investigations' },
                  ] as const
                ).map((t) => {
                  const active = subTab === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => setSubTab(t.id)}
                      style={[
                        styles.subTab,
                        active && { borderBottomColor: colors.primary },
                      ]}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: '700',
                          color: active ? colors.primary : colors.onSurfaceVariant,
                        }}
                      >
                        {t.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              {subTab === 'note' && (
                <AdmissionNoteScreen
                  patient={activePatient}
                  onUpdateNote={(updates: Partial<AdmissionNote>) =>
                    updateActive((p) => ({ ...p, admissionNote: { ...p.admissionNote, ...updates } }))
                  }
                  onSaveDraft={() => {
                    const t = getCurrentTimeAmPm();
                    updateActive((p) => ({ ...p, admissionNote: { ...p.admissionNote, lastSavedAt: t } }));
                    showToast(`Admission note draft saved at ${t}`);
                  }}
                  onSignNote={() => {
                    updateActive((p) => ({
                      ...p,
                      admissionNote: {
                        ...p.admissionNote,
                        status: 'signed',
                        signedBy: 'Dr. Priya Verma',
                        lastSavedAt: getCurrentTimeAmPm(),
                      },
                    }));
                    showToast('Admission clinical note signed & locked');
                  }}
                  onSwitchToMedications={() => setSubTab('medications')}
                  onSwitchToInvestigations={() => setSubTab('investigations')}
                />
              )}

              {subTab === 'medications' && (
                <MedicationOrdersScreen
                  patient={activePatient}
                  onAddOrder={(order) => {
                    updateActive((p) => ({
                      ...p,
                      medicationOrders: [...p.medicationOrders, order],
                      medicationOrdersSigned: false,
                    }));
                    showToast(`Queued ${order.drug} ${order.dose} ${order.unit}`);
                  }}
                  onRemoveOrder={(id) =>
                    updateActive((p) => ({
                      ...p,
                      medicationOrders: p.medicationOrders.filter((o) => o.id !== id),
                    }))
                  }
                  onSignOrders={() => {
                    let count = 0;
                    updateActive((p) => {
                      const unsigned = p.medicationOrders.filter((o) => !o.signed);
                      count = unsigned.length;
                      const rows = unsigned
                        .filter((o) => !p.marRows.some((m) => m.id === `mar-ord-${o.id}`))
                        .map(buildMarRowFromOrder);
                      return {
                        ...p,
                        medicationOrdersSigned: true,
                        medicationOrders: p.medicationOrders.map((o) => ({ ...o, signed: true })),
                        marRows: [...p.marRows, ...rows],
                      };
                    });
                    showToast(
                      count > 0
                        ? `${count} order(s) sent to Pharmacy & MAR`
                        : 'Orders already synced to Pharmacy & MAR'
                    );
                  }}
                  onSaveDraft={() => showToast('Medication order draft saved')}
                />
              )}

              {subTab === 'investigations' && (
                <InvestigationsScreen
                  patient={activePatient}
                  onToggleTest={(test: CatalogTest, priority: PriorityLevel) =>
                    updateActive((p) => {
                      const exists = p.investigations.find((i) => i.name === test.name);
                      if (exists) {
                        return { ...p, investigations: p.investigations.filter((i) => i.name !== test.name) };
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
                    })
                  }
                  onRemoveInvestigation={(id) =>
                    updateActive((p) => ({ ...p, investigations: p.investigations.filter((i) => i.id !== id) }))
                  }
                  onUpdatePriority={(priority) =>
                    updateActive((p) => ({ ...p, investigationPriority: priority }))
                  }
                  onUpdateClinicalNotes={(notes) =>
                    updateActive((p) => ({ ...p, investigationClinicalNotes: notes }))
                  }
                  onSignInvestigations={() => {
                    let count = 0;
                    updateActive((p) => {
                      const unsigned = p.investigations.filter((i) => !i.signed);
                      count = unsigned.length;
                      const pending = unsigned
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
                        results: [...p.results, ...pending],
                      };
                    });
                    showToast(
                      count > 0 ? `${count} investigation(s) sent to LIS & RIS` : 'Already sent to LIS & RIS'
                    );
                  }}
                  onSaveDraft={() => showToast('Investigation draft saved')}
                />
              )}
            </View>
          )}

          {activeModule === 'ward-round' && (
            <WardRoundScreen
              patient={activePatient}
              onUpdateRoundNote={(updates: Partial<WardRoundNote>) =>
                updateActive((p) => ({ ...p, wardRoundNote: { ...p.wardRoundNote, ...updates } }))
              }
              onSaveRoundDraft={() => {
                const t = getCurrentTimeAmPm();
                updateActive((p) => ({ ...p, wardRoundNote: { ...p.wardRoundNote, lastSavedAt: t } }));
                showToast(`Ward round draft saved at ${t}`);
              }}
              onSignRoundNote={() => {
                updateActive((p) => ({
                  ...p,
                  wardRoundNote: {
                    ...p.wardRoundNote,
                    status: 'signed',
                    signedBy: 'Dr. Priya Verma',
                    lastSavedAt: getCurrentTimeAmPm(),
                  },
                }));
                showToast('Ward round SOAP note signed & locked');
              }}
              onAddVitals={(pt: VitalSeriesPoint) => {
                updateActive((p) => ({ ...p, vitalsHistory: [...p.vitalsHistory.slice(-6), pt] }));
                showToast('New vitals recorded');
              }}
              onAdjustFluid={(intake, output) => {
                updateActive((p) => ({
                  ...p,
                  fluidBalance: {
                    intakeMl: p.fluidBalance.intakeMl + intake,
                    outputMl: p.fluidBalance.outputMl + output,
                  },
                }));
                showToast(`Fluid balance updated (+${intake} in / +${output} out)`);
              }}
            />
          )}

          {activeModule === 'mar' && (
            <MarScreen
              patient={activePatient}
              onUpdateDose={(doseId: string, updater: (d: MarDoseEntry) => MarDoseEntry, toastText, tone) => {
                updateActive((p) => ({
                  ...p,
                  marRows: p.marRows.map((row) => ({
                    ...row,
                    doses: row.doses.map((d) => (d.id === doseId ? updater(d) : d)),
                  })),
                }));
                if (toastText) showToast(toastText, tone);
              }}
            />
          )}
        </ScrollView>
      </View>

      {/* Mobile Patient Drawer Modal */}
      <Modal
        visible={patientDrawerOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setPatientDrawerOpen(false)}
      >
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <View style={styles.drawerSheet}>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 }}>
              <Pressable onPress={() => setPatientDrawerOpen(false)} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={colors.onSurface} />
              </Pressable>
            </View>
            <ScrollView>{renderPatientList(() => setPatientDrawerOpen(false))}</ScrollView>
          </View>
          <Pressable style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)' }} onPress={() => setPatientDrawerOpen(false)} />
        </View>
      </Modal>

      <NewAdmissionModal
        visible={newAdmissionOpen}
        onClose={() => setNewAdmissionOpen(false)}
        existingCount={patients.length}
        onAdmit={(pat) => {
          setPatients((prev) => [pat, ...prev]);
          setActivePatientId(pat.id);
          setActiveModule('admission');
          setSubTab('note');
          showToast(`Admitted ${pat.name} to Bed ${pat.bed}`);
        }}
      />

      {toast && (
        <View
          style={[
            styles.toast,
            toast.tone === 'warning'
              ? { backgroundColor: colors.warningContainer, borderColor: colors.warning }
              : toast.tone === 'info'
                ? { backgroundColor: colors.surfaceLowest, borderColor: colors.outlineVariant }
                : { backgroundColor: colors.primary, borderColor: colors.primary },
          ]}
        >
          <Ionicons
            name={
              toast.tone === 'warning'
                ? 'warning'
                : toast.tone === 'info'
                  ? 'information-circle'
                  : 'checkmark-circle'
            }
            size={18}
            color={
              toast.tone === 'warning'
                ? colors.onWarningContainer
                : toast.tone === 'info'
                  ? colors.onSurface
                  : '#FFF'
            }
          />
          <Text
            style={{
              fontSize: 13,
              fontWeight: '600',
              color:
                toast.tone === 'warning'
                  ? colors.onWarningContainer
                  : toast.tone === 'info'
                    ? colors.onSurface
                    : '#FFF',
            }}
          >
            {toast.msg}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <VanaCareApp />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.surface },
  shell: { flex: 1, flexDirection: 'row' },
  iconRail: {
    width: 58,
    backgroundColor: colors.surfaceLowest,
    borderRightWidth: 1,
    borderRightColor: colors.outlineVariant,
    alignItems: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  brandBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  railBtn: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  railBtnActive: { backgroundColor: colors.secondaryContainer },
  sidebar: {
    width: 244,
    backgroundColor: colors.surfaceLowest,
    borderRightWidth: 1,
    borderRightColor: colors.outlineVariant,
    padding: 14,
  },
  ipdBadge: {
    backgroundColor: 'rgba(196,237,198,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  patCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  patAvatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  workspace: { padding: 14, gap: 12, paddingBottom: 36 },
  topBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  navBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  clinicianChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
  },
  banner: {
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...shadowCard,
  },
  bannerAvatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deptBadge: {
    backgroundColor: 'rgba(196,237,198,0.7)',
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: radii.full,
  },
  allergyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.default,
    backgroundColor: colors.warningContainer,
    borderWidth: 1,
    borderColor: 'rgba(180,83,9,0.3)',
  },
  safeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.default,
    backgroundColor: colors.successContainer,
  },
  npoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.default,
    backgroundColor: 'rgba(196,237,198,0.7)',
  },
  dayBadge: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceContainer,
  },
  subTabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderTopLeftRadius: radii.md,
    borderTopRightRadius: radii.md,
    paddingHorizontal: 16,
    gap: 20,
  },
  subTab: {
    paddingVertical: 12,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  drawerSheet: {
    width: 280,
    backgroundColor: colors.surfaceLowest,
    padding: 16,
    borderRightWidth: 1,
    borderRightColor: colors.outlineVariant,
  },
  toast: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    left: 20,
    maxWidth: 380,
    alignSelf: 'flex-end',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: radii.default,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 5,
  },
});
