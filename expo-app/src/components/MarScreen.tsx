import React, { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type {
  FiveRightsState,
  MarDoseEntry,
  MarMedicationRow,
  MarTimeSlot,
  PatientRecord,
} from '../types/clinical';
import { computeMarSummary, getCurrentTime24 } from '../data/seedData';
import { StatusRingCard } from './ClinicalCharts';
import { colors, fonts, radii, shadowCard } from '../theme';

const TIME_SLOTS: { key: MarTimeSlot; label: string; isNow?: boolean }[] = [
  { key: '06–10', label: '06–10' },
  { key: '10–12', label: '10–12' },
  { key: '12–16', label: '12–16 · NOW', isNow: true },
  { key: '16–20', label: '16–20' },
  { key: '20–06', label: '20–06' },
];

interface Props {
  patient: PatientRecord;
  onUpdateDose: (
    doseId: string,
    updater: (dose: MarDoseEntry) => MarDoseEntry,
    toastText?: string,
    toastTone?: 'success' | 'warning' | 'info'
  ) => void;
}

function getMedIcon(icon: MarMedicationRow['icon']): keyof typeof Ionicons.glyphMap {
  if (icon === 'syringe') return 'fitness';
  if (icon === 'vaccines') return 'water';
  if (icon === 'iv') return 'radio-button-on';
  return 'medical';
}

function findInitialDoseId(patient: PatientRecord): string | null {
  for (const row of patient.marRows) {
    const due = row.doses.find((d) => d.status === 'due' || d.status === 'overdue');
    if (due) return due.id;
  }
  return patient.marRows[0]?.doses[0]?.id ?? null;
}

export function MarScreen({ patient, onUpdateDose }: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 920;

  const [selectedDoseId, setSelectedDoseId] = useState<string | null>(() => findInitialDoseId(patient));

  useEffect(() => {
    setSelectedDoseId(findInitialDoseId(patient));
  }, [patient.id]);

  const selectedContext = useMemo(() => {
    for (const row of patient.marRows) {
      const dose = row.doses.find((d) => d.id === selectedDoseId);
      if (dose) return { row, dose };
    }
    const r = patient.marRows[0];
    const d = r?.doses[0];
    return r && d ? { row: r, dose: d } : null;
  }, [patient, selectedDoseId]);

  const [bloodSugar, setBloodSugar] = useState('');
  const [site, setSite] = useState<'Abdomen' | 'Arm' | 'Thigh'>('Abdomen');
  const [witness, setWitness] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (!selectedContext) return;
    setBloodSugar(
      selectedContext.dose.bloodSugar ??
        (selectedContext.row.name.toLowerCase().includes('insulin') ? '184' : '')
    );
    setSite(selectedContext.dose.injectionSite ?? 'Abdomen');
    setWitness(selectedContext.dose.witness ?? '');
    setReason(selectedContext.dose.reason ?? '');
  }, [selectedContext?.dose.id, selectedContext?.dose.status]);

  const mar = computeMarSummary(patient);

  const toggleRight = (key: keyof FiveRightsState) => {
    if (!selectedContext) return;
    onUpdateDose(selectedContext.dose.id, (d) => ({
      ...d,
      rights: { ...d.rights, [key]: !d.rights[key] },
    }));
  };

  const handleMarkGiven = () => {
    if (!selectedContext) return;
    const now = getCurrentTime24();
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
        status: 'given',
        administeredTime: now,
        bloodSugar: bloodSugar || d.bloodSugar,
        injectionSite: site,
        witness: witness || d.witness,
        reason: undefined,
        rights: { patient: true, drug: true, dose: true, route: true, time: true },
      }),
      `${selectedContext.row.name} marked given at ${now}`,
      'success'
    );
  };

  const handleHoldOrOmit = (nextStatus: 'held' | 'omitted') => {
    if (!selectedContext) return;
    const r = reason.trim() || (nextStatus === 'held' ? 'Held per clinician' : 'Refused');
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
        reason: r,
      }),
      `${selectedContext.row.name} marked ${nextStatus} (${r})`,
      'warning'
    );
  };

  const handleUndo = () => {
    if (!selectedContext?.dose.previousState) return;
    const prev = selectedContext.dose.previousState;
    onUpdateDose(
      selectedContext.dose.id,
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

  const renderDosePill = (dose: MarDoseEntry) => {
    const isSel = selectedContext?.dose.id === dose.id;
    let bg = colors.surfaceLow;
    let border = colors.primary;
    let fg = colors.primary;
    let icon: keyof typeof Ionicons.glyphMap = 'time-outline';
    let label = dose.scheduledTime;
    let dashed = true;

    if (dose.status === 'given') {
      bg = colors.successContainer;
      border = isSel ? colors.onSurface : 'rgba(21,128,61,0.4)';
      fg = colors.onSuccessContainer;
      icon = 'checkmark';
      label = dose.administeredTime || dose.scheduledTime;
      dashed = false;
    } else if (dose.status === 'due' || dose.status === 'overdue') {
      bg = dose.status === 'overdue' ? colors.errorContainer : colors.warningContainer;
      border = isSel ? colors.onSurface : dose.status === 'overdue' ? colors.error : colors.warning;
      fg = dose.status === 'overdue' ? colors.onErrorContainer : colors.onWarningContainer;
      icon = 'alert-circle-outline';
      dashed = false;
    } else if (dose.status === 'held' || dose.status === 'omitted') {
      bg = colors.errorContainer;
      border = isSel ? colors.onSurface : 'rgba(186,26,26,0.4)';
      fg = colors.onErrorContainer;
      icon = 'pause';
      label = dose.reason || (dose.status === 'held' ? 'Held' : 'Omit');
      dashed = false;
    } else if (isSel) {
      border = colors.onSurface;
      dashed = false;
    }

    return (
      <Pressable
        key={dose.id}
        onPress={() => setSelectedDoseId(dose.id)}
        style={[
          styles.dosePill,
          {
            backgroundColor: bg,
            borderColor: border,
            borderWidth: isSel ? 2 : 1,
            borderStyle: dashed ? 'dashed' : 'solid',
          },
        ]}
      >
        <Ionicons name={icon} size={14} color={fg} />
        <Text style={{ fontFamily: fonts.mono, fontSize: 11, fontWeight: '600', color: fg }} numberOfLines={1}>
          {label}
        </Text>
      </Pressable>
    );
  };

  const bannerInfo = () => {
    if (!selectedContext) return null;
    const d = selectedContext.dose;
    if (d.status === 'given') return { text: `Status: Given · ${d.administeredTime || d.scheduledTime}`, bg: colors.successContainer, fg: colors.onSuccessContainer };
    if (d.status === 'held') return { text: `Status: Held · ${d.reason || d.scheduledTime}`, bg: colors.errorContainer, fg: colors.onErrorContainer };
    if (d.status === 'omitted') return { text: `Status: Omitted · ${d.reason || d.scheduledTime}`, bg: colors.errorContainer, fg: colors.onErrorContainer };
    if (d.status === 'overdue') return { text: `Status: Overdue · ${d.scheduledTime}`, bg: colors.errorContainer, fg: colors.onErrorContainer };
    if (d.status === 'scheduled') return { text: `Status: Scheduled · ${d.scheduledTime}`, bg: colors.secondaryContainer, fg: colors.onSecondaryContainer };
    return { text: `Status: Due · ${d.scheduledTime}`, bg: colors.warningContainer, fg: colors.onWarningContainer };
  };

  const bInfo = bannerInfo();

  return (
    <View style={{ gap: 14 }}>
      {/* Rings */}
      <View style={styles.wrapRow}>
        <StatusRingCard title="Given" subtitle={`of ${mar.rawTotal} doses today`} count={mar.given} total={mar.total} color={colors.success} />
        <StatusRingCard title="Due now" subtitle={mar.dueDrugName} count={mar.due} total={mar.total} color={colors.warning} borderTone="warning" textTone="warning" />
        <StatusRingCard title="Held" subtitle={mar.heldDrugLabel} count={mar.held} total={mar.total} color={colors.error} borderTone="error" textTone="error" />
        <StatusRingCard title="Scheduled" subtitle="Later today" count={mar.scheduled} total={mar.total} color={colors.primary} textTone="primary" />
      </View>

      {/* Main 2-Column Workspace */}
      <View style={[{ gap: 14 }, isWide ? { flexDirection: 'row', alignItems: 'flex-start' } : { flexDirection: 'column' }]}>
        {/* Horizontally scrollable MAR Table */}
        <View style={[styles.gridCard, { flex: 1 }]}>
          {patient.marRows.length === 0 ? (
            <Text style={{ padding: 32, textAlign: 'center', color: colors.onSurfaceVariant }}>
              No active MAR medications yet. Sign orders under Admission &amp; orders.
            </Text>
          ) : (
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                {/* Header */}
                <View style={styles.tHead}>
                  <Text style={[styles.th, { width: 176, textAlign: 'left' }]}>Medication</Text>
                  {TIME_SLOTS.map((slot) => (
                    <Text
                      key={slot.key}
                      style={[
                        styles.th,
                        { width: 88, fontFamily: fonts.mono },
                        slot.isNow && { backgroundColor: 'rgba(196,237,198,0.45)', color: colors.primary },
                      ]}
                    >
                      {slot.label}
                    </Text>
                  ))}
                </View>

                {/* Rows */}
                {patient.marRows.map((row) => (
                  <View key={row.id} style={styles.tRow}>
                    <View style={[styles.td, { width: 176, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                      <View
                        style={[
                          styles.medIcon,
                          { backgroundColor: row.isHighAlert ? colors.errorContainer : colors.secondaryContainer },
                        ]}
                      >
                        <Ionicons
                          name={getMedIcon(row.icon)}
                          size={16}
                          color={row.isHighAlert ? colors.error : colors.primary}
                        />
                      </View>
                      <View style={{ flex: 1 }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                          <Text style={{ fontSize: 13, fontWeight: '700', color: colors.onSurface }} numberOfLines={1}>
                            {row.name}
                          </Text>
                          {row.isHighAlert && (
                            <View style={styles.highTag}>
                              <Text style={{ fontSize: 9, fontWeight: '700', color: colors.onError }}>HIGH</Text>
                            </View>
                          )}
                          {row.isPrn && (
                            <View style={styles.prnTag}>
                              <Text style={{ fontSize: 9, fontWeight: '700', color: colors.onSecondaryContainer }}>PRN</Text>
                            </View>
                          )}
                        </View>
                        <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant }}>
                          {row.dosageSummary}
                        </Text>
                      </View>
                    </View>

                    {TIME_SLOTS.map((slot) => {
                      const slotDoses = row.doses.filter((d) => d.slot === slot.key);
                      return (
                        <View
                          key={slot.key}
                          style={[
                            styles.td,
                            { width: 88, alignItems: 'center', justifyContent: 'center', gap: 4 },
                            slot.isNow && { backgroundColor: 'rgba(196,237,198,0.2)' },
                          ]}
                        >
                          {slotDoses.map(renderDosePill)}
                        </View>
                      );
                    })}
                  </View>
                ))}
              </View>
            </ScrollView>
          )}

          {/* Legend */}
          <View style={styles.legend}>
            {[
              { icon: 'checkmark' as const, color: colors.success, label: 'Given' },
              { icon: 'alert-circle-outline' as const, color: colors.warning, label: 'Due' },
              { icon: 'time-outline' as const, color: colors.primary, label: 'Scheduled' },
              { icon: 'pause' as const, color: colors.error, label: 'Held' },
            ].map((l) => (
              <View key={l.label} style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Ionicons name={l.icon} size={14} color={l.color} />
                <Text style={{ fontSize: 12, color: colors.onSurfaceVariant, fontWeight: '500' }}>{l.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Five Rights Administration Drawer */}
        <View style={[styles.drawer, isWide ? { width: 300 } : { width: '100%' }]}>
          {!selectedContext ? (
            <Text style={{ fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center', paddingVertical: 20 }}>
              Tap a scheduled dose to verify and sign off.
            </Text>
          ) : (
            <>
              <View style={styles.drawerHead}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
                  <View
                    style={[
                      styles.medIcon,
                      {
                        width: 40,
                        height: 40,
                        backgroundColor: selectedContext.row.isHighAlert ? colors.errorContainer : colors.secondaryContainer,
                      },
                    ]}
                  >
                    <Ionicons
                      name={getMedIcon(selectedContext.row.icon)}
                      size={20}
                      color={selectedContext.row.isHighAlert ? colors.error : colors.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 16, fontWeight: '700', color: colors.onSurface }}>
                      {selectedContext.row.name}
                    </Text>
                    <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.onSurfaceVariant }}>
                      {selectedContext.row.dosageSummary}
                    </Text>
                  </View>
                </View>
                {selectedContext.row.isHighAlert && (
                  <View style={styles.highTag}>
                    <Text style={{ fontSize: 10, fontWeight: '700', color: colors.onError }}>HIGH</Text>
                  </View>
                )}
              </View>

              {bInfo && (
                <View style={{ backgroundColor: bInfo.bg, borderRadius: radii.default, paddingHorizontal: 12, paddingVertical: 7 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: bInfo.fg }}>{bInfo.text}</Text>
                </View>
              )}

              <View style={{ gap: 6 }}>
                <Text style={styles.lbl}>5 rights (tap each)</Text>
                <View style={{ flexDirection: 'row', gap: 4 }}>
                  {(
                    [
                      { k: 'patient', lbl: 'Patient', icon: 'person-outline' },
                      { k: 'drug', lbl: 'Drug', icon: 'medkit-outline' },
                      { k: 'dose', lbl: 'Dose', icon: 'flask-outline' },
                      { k: 'route', lbl: 'Route', icon: 'git-commit-outline' },
                      { k: 'time', lbl: 'Time', icon: 'time-outline' },
                    ] as const
                  ).map((r) => {
                    const active = selectedContext.dose.rights[r.k];
                    return (
                      <Pressable
                        key={r.k}
                        onPress={() => toggleRight(r.k)}
                        style={[
                          styles.rightBtn,
                          active && { backgroundColor: colors.primary, borderColor: colors.primary },
                        ]}
                      >
                        <Ionicons name={r.icon} size={16} color={active ? colors.onPrimary : colors.onSurfaceVariant} />
                        <Text style={{ fontSize: 10, fontWeight: '600', color: active ? colors.onPrimary : colors.onSurfaceVariant }}>
                          {r.lbl}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              {selectedContext.row.route === 'SC' && (
                <>
                  <View style={{ gap: 4 }}>
                    <Text style={styles.lbl}>Blood sugar (mg/dL)</Text>
                    <TextInput
                      keyboardType="numeric"
                      value={bloodSugar}
                      onChangeText={setBloodSugar}
                      placeholder="e.g. 180"
                      style={[styles.input, { fontFamily: fonts.mono }]}
                    />
                  </View>

                  <View style={{ gap: 4 }}>
                    <Text style={styles.lbl}>Injection site</Text>
                    <View style={{ flexDirection: 'row', gap: 6 }}>
                      {(['Abdomen', 'Arm', 'Thigh'] as const).map((s) => (
                        <Pressable
                          key={s}
                          onPress={() => setSite(s)}
                          style={[
                            styles.siteBtn,
                            site === s && { backgroundColor: colors.primary, borderColor: colors.primary },
                          ]}
                        >
                          <Text style={{ fontSize: 12, fontWeight: '600', color: site === s ? colors.onPrimary : colors.onSurface }}>
                            {s}
                          </Text>
                        </Pressable>
                      ))}
                    </View>
                  </View>
                </>
              )}

              <View style={{ gap: 4 }}>
                <Text style={styles.lbl}>Witness (second nurse)</Text>
                <TextInput value={witness} onChangeText={setWitness} placeholder="Name / PIN" style={styles.input} />
              </View>

              <View style={{ gap: 4 }}>
                <Text style={styles.lbl}>Reason (for hold / omit)</Text>
                <TextInput value={reason} onChangeText={setReason} placeholder="e.g. NPO, refused" style={styles.input} />
              </View>

              <View style={{ gap: 8, paddingTop: 4 }}>
                <Pressable onPress={handleMarkGiven} style={styles.primaryBtn}>
                  <Ionicons name="checkmark" size={18} color={colors.onPrimary} />
                  <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onPrimary }}>Sign &amp; mark given</Text>
                </Pressable>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Pressable onPress={() => handleHoldOrOmit('held')} style={styles.holdBtn}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.primary }}>Hold</Text>
                  </Pressable>
                  <Pressable onPress={() => handleHoldOrOmit('omitted')} style={styles.omitBtn}>
                    <Text style={{ fontSize: 12, fontWeight: '700', color: colors.error }}>Omit / refused</Text>
                  </Pressable>
                </View>
                <Pressable
                  disabled={!selectedContext.dose.previousState}
                  onPress={handleUndo}
                  style={[styles.undoBtn, !selectedContext.dose.previousState && { opacity: 0.45 }]}
                >
                  <Ionicons name="arrow-undo" size={15} color={colors.onSurfaceVariant} />
                  <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSurfaceVariant }}>Undo entry</Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  gridCard: {
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    overflow: 'hidden',
    ...shadowCard,
  },
  tHead: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceLow,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  th: {
    paddingHorizontal: 10,
    paddingVertical: 12,
    fontSize: 12,
    fontWeight: '700',
    color: colors.onSurfaceVariant,
    textAlign: 'center',
  },
  tRow: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  td: { paddingHorizontal: 10, paddingVertical: 12 },
  medIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  highTag: { backgroundColor: colors.error, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4 },
  prnTag: { backgroundColor: colors.secondaryContainer, paddingHorizontal: 5, paddingVertical: 1, borderRadius: 4 },
  dosePill: {
    minWidth: 66,
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: colors.surfaceLow,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  drawer: {
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: 14,
    gap: 12,
    ...shadowCard,
  },
  drawerHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  lbl: { fontSize: 12, fontWeight: '600', color: colors.onSurface },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.onSurface,
  },
  rightBtn: {
    flex: 1,
    minHeight: 48,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  siteBtn: {
    flex: 1,
    minHeight: 40,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    minHeight: 44,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  holdBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  omitBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  undoBtn: {
    minHeight: 40,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLow,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
