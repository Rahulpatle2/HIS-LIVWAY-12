import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type {
  PatientRecord,
  RoundCondition,
  VitalSeriesPoint,
  WardRoundNote,
} from '../types/clinical';
import { computeMarSummary, getCurrentTime24 } from '../data/seedData';
import {
  FluidBalanceDonut,
  StatusRingCard,
  VitalSparklineCard,
  buildVitalCards,
} from './ClinicalCharts';
import { colors, fonts, radii, shadowCard } from '../theme';

interface Props {
  patient: PatientRecord;
  onUpdateRoundNote: (updates: Partial<WardRoundNote>) => void;
  onSaveRoundDraft: () => void;
  onSignRoundNote: () => void;
  onAddVitals: (point: VitalSeriesPoint) => void;
  onAdjustFluid: (intakeDelta: number, outputDelta: number) => void;
}

export function WardRoundScreen({
  patient,
  onUpdateRoundNote,
  onSaveRoundDraft,
  onSignRoundNote,
  onAddVitals,
  onAdjustFluid,
}: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 920;

  const [vitalsModal, setVitalsModal] = useState(false);
  const [ioModal, setIoModal] = useState(false);
  const latest = patient.vitalsHistory[patient.vitalsHistory.length - 1];

  const [newTemp, setNewTemp] = useState(latest.temp.toFixed(1));
  const [newPulse, setNewPulse] = useState(String(latest.pulse));
  const [newSys, setNewSys] = useState(String(latest.bpSys));
  const [newDia, setNewDia] = useState(String(latest.bpDia));
  const [newSpo2, setNewSpo2] = useState(String(latest.spo2));
  const [newRr, setNewRr] = useState(String(latest.rr));

  const [addIn, setAddIn] = useState('250');
  const [addOut, setAddOut] = useState('200');

  const note = patient.wardRoundNote;
  const isSigned = note.status === 'signed';
  const cards = buildVitalCards(patient.vitalsHistory);
  const mar = computeMarSummary(patient);
  const net = patient.fluidBalance.intakeMl - patient.fluidBalance.outputMl;

  const toggleAction = (key: keyof WardRoundNote['actions']) => {
    if (isSigned) return;
    const next = { ...note.actions, [key]: !note.actions[key] };
    if (key === 'continueMeds' && next.continueMeds) next.changeMeds = false;
    else if (key === 'changeMeds' && next.changeMeds) next.continueMeds = false;
    onUpdateRoundNote({ actions: next });
  };

  return (
    <View style={{ gap: 14 }}>
      {/* Vitals Sparklines */}
      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Ionicons name="pulse" size={18} color={colors.primary} />
            <Text style={{ fontSize: 16, fontWeight: '700', color: colors.onSurface }}>
              Latest vitals &amp; 24 h trends
            </Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.onSurfaceVariant }}>
              Updated {latest.label} · Q4H
            </Text>
            <Pressable
              onPress={() => {
                setNewTemp(latest.temp.toFixed(1));
                setNewPulse(String(latest.pulse));
                setNewSys(String(latest.bpSys));
                setNewDia(String(latest.bpDia));
                setNewSpo2(String(latest.spo2));
                setNewRr(String(latest.rr));
                setVitalsModal(true);
              }}
              style={styles.smallOutlineBtn}
            >
              <Ionicons name="add" size={15} color={colors.primary} />
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}>Log vitals</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.wrapRow}>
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
        </View>
      </View>

      {/* MAR Dose Rings */}
      <View style={styles.wrapRow}>
        <StatusRingCard title="Given" subtitle={`of ${mar.rawTotal} doses today`} count={mar.given} total={mar.total} color={colors.success} />
        <StatusRingCard title="Due now" subtitle={mar.dueDrugName} count={mar.due} total={mar.total} color={colors.warning} borderTone="warning" textTone="warning" />
        <StatusRingCard title="Held" subtitle={mar.heldDrugLabel} count={mar.held} total={mar.total} color={colors.error} borderTone="error" textTone="error" />
        <StatusRingCard title="Scheduled" subtitle="Later today" count={mar.scheduled} total={mar.total} color={colors.primary} textTone="primary" />
      </View>

      {/* Main 2-Column Workspace */}
      <View style={[{ gap: 14 }, isWide ? { flexDirection: 'row', alignItems: 'flex-start' } : { flexDirection: 'column' }]}>
        {/* Left: I/O + Results */}
        <View style={[{ gap: 14 }, isWide ? { width: 320 } : { width: '100%' }]}>
          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.cardTitle}>Intake / output (24 h)</Text>
              <View style={[styles.netBadge, { backgroundColor: net >= 0 ? colors.successContainer : colors.warningContainer }]}>
                <Text style={{ fontFamily: fonts.mono, fontSize: 11, fontWeight: '700', color: net >= 0 ? colors.onSuccessContainer : colors.onWarningContainer }}>
                  {net >= 0 ? '+' : ''}{net.toLocaleString()} mL net
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <FluidBalanceDonut balance={patient.fluidBalance} />
              <View style={{ flex: 1, gap: 6 }}>
                <View style={styles.ioRow}>
                  <Text style={styles.ioLbl}>Intake</Text>
                  <Text style={styles.ioVal}>{patient.fluidBalance.intakeMl.toLocaleString()} mL</Text>
                </View>
                <View style={styles.ioRow}>
                  <Text style={styles.ioLbl}>Output</Text>
                  <Text style={styles.ioVal}>{patient.fluidBalance.outputMl.toLocaleString()} mL</Text>
                </View>
                <View style={[styles.ioRow, { backgroundColor: colors.successContainer }]}>
                  <Text style={[styles.ioLbl, { color: colors.onSuccessContainer, fontWeight: '700' }]}>Balance</Text>
                  <Text style={[styles.ioVal, { color: colors.onSuccessContainer }]}>
                    {net >= 0 ? '+' : ''}{net.toLocaleString()} mL
                  </Text>
                </View>
              </View>
            </View>

            <Pressable onPress={() => setIoModal(true)} style={styles.ioBtn}>
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}>+ Log intake / output</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={styles.cardTitle}>Results to review</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: colors.primary }}>LIS / RIS</Text>
            </View>
            {patient.results.length === 0 ? (
              <Text style={{ fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center', paddingVertical: 12 }}>
                No reported results yet.
              </Text>
            ) : (
              <View style={{ gap: 8 }}>
                {patient.results.map((res) => {
                  const abn = res.flag === 'High' || res.flag === 'Low';
                  return (
                    <View
                      key={res.id}
                      style={[
                        styles.resultItem,
                        abn && { backgroundColor: 'rgba(255,218,214,0.5)', borderColor: 'rgba(186,26,26,0.3)' },
                      ]}
                    >
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 12, fontWeight: '700', color: colors.onSurface }}>{res.name}</Text>
                        <Text style={{ fontFamily: fonts.mono, fontSize: 12, color: colors.onSurfaceVariant }}>{res.value}</Text>
                      </View>
                      {abn ? (
                        <View style={styles.flagBadge}>
                          <Ionicons name={res.flag === 'High' ? 'arrow-up' : 'arrow-down'} size={12} color={colors.onErrorContainer} />
                          <Text style={{ fontSize: 11, fontWeight: '700', color: colors.onErrorContainer }}>{res.flag}</Text>
                        </View>
                      ) : (
                        <Text style={{ fontSize: 11, fontWeight: '600', color: colors.primary }}>{res.flag}</Text>
                      )}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        </View>

        {/* Right: SOAP Round Note */}
        <View style={[styles.card, { flex: 1 }]}>
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <Text style={styles.cardTitle}>Routine ward round note</Text>
              <View
                style={[
                  styles.statusBadge,
                  isSigned
                    ? { backgroundColor: 'rgba(0,101,44,0.1)', borderWidth: 1, borderColor: 'rgba(0,101,44,0.25)' }
                    : { backgroundColor: colors.successContainer },
                ]}
              >
                <Ionicons name={isSigned ? 'lock-closed' : 'create-outline'} size={13} color={isSigned ? colors.primary : colors.onSuccessContainer} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: isSigned ? colors.primary : colors.onSuccessContainer }}>
                  {isSigned ? `Signed · ${note.signedBy || 'Dr. Priya Verma'}` : note.lastSavedAt ? `Draft · ${note.lastSavedAt}` : 'Draft'}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable disabled={isSigned} onPress={onSaveRoundDraft} style={[styles.secondaryBtn, isSigned && { opacity: 0.5 }]}>
                <Ionicons name="save-outline" size={16} color={colors.primary} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.primary }}>Save Draft</Text>
              </Pressable>
              <Pressable disabled={isSigned} onPress={onSignRoundNote} style={[styles.primaryBtn, isSigned && { opacity: 0.7 }]}>
                <Ionicons name="shield-checkmark-outline" size={16} color={colors.onPrimary} />
                <Text style={{ fontSize: 13, fontWeight: '600', color: colors.onPrimary }}>
                  {isSigned ? 'Round Signed' : 'Sign Round'}
                </Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.soapGrid}>
            {(
              [
                { k: 'subjective', lbl: 'Subjective *', ph: 'Complaints since last round...' },
                { k: 'objective', lbl: 'Objective *', ph: 'Examination findings...' },
                { k: 'assessment', lbl: 'Assessment *', ph: 'Clinical impression...' },
                { k: 'plan', lbl: 'Plan *', ph: 'Treatment plan...' },
              ] as const
            ).map((f) => (
              <View key={f.k} style={[styles.field, isWide ? { width: '48.5%' } : { width: '100%' }]}>
                <Text style={styles.label}>{f.lbl}</Text>
                <TextInput
                  editable={!isSigned}
                  multiline
                  numberOfLines={3}
                  value={note[f.k]}
                  onChangeText={(v) => onUpdateRoundNote({ [f.k]: v })}
                  placeholder={f.ph}
                  style={[styles.textarea, isSigned && { backgroundColor: colors.surfaceLow }]}
                />
              </View>
            ))}
          </View>

          {/* Condition */}
          <View style={{ gap: 6, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
            <Text style={styles.label}>Patient condition *</Text>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {(['Improving', 'Same', 'Worsening'] as RoundCondition[]).map((c) => {
                const active = note.condition === c;
                return (
                  <Pressable
                    key={c}
                    disabled={isSigned}
                    onPress={() => onUpdateRoundNote({ condition: c })}
                    style={[
                      styles.condBtn,
                      active && { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
                    ]}
                  >
                    <Text style={{ fontSize: 13, fontWeight: '600', color: active ? colors.onSecondaryContainer : colors.onSurface }}>
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Round Actions */}
          <View style={{ gap: 6 }}>
            <Text style={styles.label}>Round actions</Text>
            <View style={styles.wrapRow}>
              {(
                [
                  { k: 'continueMeds', lbl: 'Continue medicines' },
                  { k: 'changeMeds', lbl: 'Change medicines' },
                  { k: 'newInvestigation', lbl: 'New investigation' },
                  { k: 'dietChange', lbl: 'Diet change' },
                  { k: 'crossConsultation', lbl: 'Cross consultation' },
                  { k: 'planDischarge', lbl: 'Plan discharge' },
                ] as const
              ).map((act) => {
                const checked = note.actions[act.k];
                return (
                  <Pressable
                    key={act.k}
                    disabled={isSigned}
                    onPress={() => toggleAction(act.k)}
                    style={[
                      styles.checkRow,
                      checked && { borderColor: colors.primary, backgroundColor: colors.secondaryContainer },
                    ]}
                  >
                    <Ionicons
                      name={checked ? 'checkbox' : 'square-outline'}
                      size={18}
                      color={checked ? colors.primary : colors.onSurfaceVariant}
                    />
                    <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSurface }}>{act.lbl}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>

      {/* Log Vitals Modal */}
      <Modal visible={vitalsModal} transparent animationType="fade" onRequestClose={() => setVitalsModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Record new vitals</Text>
            <View style={styles.soapGrid}>
              {[
                { lbl: 'Temp (°F)', v: newTemp, set: setNewTemp },
                { lbl: 'Pulse (bpm)', v: newPulse, set: setNewPulse },
                { lbl: 'BP Sys', v: newSys, set: setNewSys },
                { lbl: 'BP Dia', v: newDia, set: setNewDia },
                { lbl: 'SpO2 (%)', v: newSpo2, set: setNewSpo2 },
                { lbl: 'RR (/min)', v: newRr, set: setNewRr },
              ].map((item) => (
                <View key={item.lbl} style={{ width: '47%', gap: 4 }}>
                  <Text style={{ fontSize: 12, fontWeight: '600' }}>{item.lbl}</Text>
                  <TextInput
                    keyboardType="decimal-pad"
                    value={item.v}
                    onChangeText={item.set}
                    style={[styles.input, { fontFamily: fonts.mono }]}
                  />
                </View>
              ))}
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
              <Pressable onPress={() => setVitalsModal(false)} style={styles.secondaryBtn}>
                <Text style={{ fontWeight: '600', color: colors.onSurface }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  onAddVitals({
                    label: getCurrentTime24(),
                    temp: parseFloat(newTemp) || latest.temp,
                    pulse: parseInt(newPulse, 10) || latest.pulse,
                    bpSys: parseInt(newSys, 10) || latest.bpSys,
                    bpDia: parseInt(newDia, 10) || latest.bpDia,
                    spo2: parseInt(newSpo2, 10) || latest.spo2,
                    rr: parseInt(newRr, 10) || latest.rr,
                  });
                  setVitalsModal(false);
                }}
                style={styles.primaryBtn}
              >
                <Text style={{ fontWeight: '600', color: colors.onPrimary }}>Save Vitals</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      {/* Log I/O Modal */}
      <Modal visible={ioModal} transparent animationType="fade" onRequestClose={() => setIoModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={[styles.modalCard, { maxWidth: 340 }]}>
            <Text style={styles.cardTitle}>Log fluid intake / output</Text>
            <View style={styles.field}>
              <Text style={styles.label}>Add intake (mL)</Text>
              <TextInput keyboardType="numeric" value={addIn} onChangeText={setAddIn} style={[styles.input, { fontFamily: fonts.mono }]} />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>Add output (mL)</Text>
              <TextInput keyboardType="numeric" value={addOut} onChangeText={setAddOut} style={[styles.input, { fontFamily: fonts.mono }]} />
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 8 }}>
              <Pressable onPress={() => setIoModal(false)} style={styles.secondaryBtn}>
                <Text style={{ fontWeight: '600', color: colors.onSurface }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={() => {
                  onAdjustFluid(Math.max(0, parseInt(addIn, 10) || 0), Math.max(0, parseInt(addOut, 10) || 0));
                  setIoModal(false);
                }}
                style={styles.primaryBtn}
              >
                <Text style={{ fontWeight: '600', color: colors.onPrimary }}>Update I/O</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: {
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: 16,
    gap: 12,
    ...shadowCard,
  },
  cardHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  smallOutlineBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLowest,
  },
  netBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radii.full },
  ioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceLow,
    borderRadius: radii.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  ioLbl: { fontSize: 12, color: colors.onSurfaceVariant },
  ioVal: { fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', color: colors.onSurface },
  ioBtn: {
    minHeight: 38,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultItem: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  flagBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.sm,
    backgroundColor: colors.errorContainer,
  },
  soapGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  field: { gap: 4 },
  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.onSurface,
  },
  textarea: {
    minHeight: 74,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.onSurface,
    textAlignVertical: 'top',
  },
  condBtn: {
    flex: 1,
    minHeight: 42,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLow,
  },
  primaryBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  secondaryBtn: {
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLowest,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.surfaceLowest,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: 18,
    gap: 14,
  },
});
