import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { AdmissionCondition, AdmissionNote, PatientRecord } from '../types/clinical';
import { ICD10_CATALOG } from '../data/seedData';
import { colors, fonts, radii, shadowCard } from '../theme';

interface Props {
  patient: PatientRecord;
  onUpdateNote: (updates: Partial<AdmissionNote>) => void;
  onSaveDraft: () => void;
  onSignNote: () => void;
  onSwitchToMedications: () => void;
  onSwitchToInvestigations: () => void;
}

export function AdmissionNoteScreen({
  patient,
  onUpdateNote,
  onSaveDraft,
  onSignNote,
  onSwitchToMedications,
  onSwitchToInvestigations,
}: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const note = patient.admissionNote;
  const isSigned = note.status === 'signed';
  const totalOrders = patient.medicationOrders.length + patient.investigations.length;
  const [showIcd, setShowIcd] = useState(false);

  const filteredIcd = ICD10_CATALOG.filter((item) =>
    item.toLowerCase().includes(note.diagnosis.trim().toLowerCase())
  ).slice(0, 5);

  const setVital = (k: keyof AdmissionNote['vitals'], v: string) => {
    onUpdateNote({ vitals: { ...note.vitals, [k]: v } });
  };

  const condStyle = (cond: AdmissionCondition) => {
    const active = note.condition === cond;
    if (!active) return { bg: colors.surfaceLowest, border: colors.outlineVariant, fg: colors.onSurface };
    if (cond === 'Critical') return { bg: colors.errorContainer, border: colors.error, fg: colors.onErrorContainer };
    if (cond === 'Serious') return { bg: colors.warningContainer, border: colors.warning, fg: colors.onWarningContainer };
    return { bg: colors.secondaryContainer, border: colors.primary, fg: colors.onSecondaryContainer };
  };

  return (
    <View style={[styles.grid, isWide ? { flexDirection: 'row', alignItems: 'flex-start' } : { flexDirection: 'column' }]}>
      <View style={[styles.card, { flex: 1 }]}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, flex: 1 }}>
            <Text style={styles.cardTitle}>Admission clinical note</Text>
            <View
              style={[
                styles.statusBadge,
                isSigned
                  ? { backgroundColor: 'rgba(0,101,44,0.1)', borderWidth: 1, borderColor: 'rgba(0,101,44,0.25)' }
                  : { backgroundColor: colors.successContainer },
              ]}
            >
              <Ionicons
                name={isSigned ? 'lock-closed' : 'create-outline'}
                size={13}
                color={isSigned ? colors.primary : colors.onSuccessContainer}
              />
              <Text style={[styles.statusText, { color: isSigned ? colors.primary : colors.onSuccessContainer }]}>
                {isSigned ? `Signed · ${note.signedBy || 'Dr. Priya Verma'}` : `Draft · Autosaved ${note.lastSavedAt}`}
              </Text>
            </View>
          </View>

          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Pressable
              disabled={isSigned}
              onPress={onSaveDraft}
              style={[styles.secondaryBtn, isSigned && { opacity: 0.5 }]}
            >
              <Ionicons name="save-outline" size={16} color={colors.primary} />
              <Text style={styles.secondaryBtnText}>Save Draft</Text>
            </Pressable>
            <Pressable
              disabled={isSigned}
              onPress={onSignNote}
              style={[styles.primaryBtn, isSigned && { opacity: 0.7 }]}
            >
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.onPrimary} />
              <Text style={styles.primaryBtnText}>{isSigned ? 'Note Signed' : 'Sign & Lock'}</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Chief complaints <Text style={{ color: colors.error }}>*</Text></Text>
          <TextInput
            editable={!isSigned}
            multiline
            numberOfLines={2}
            value={note.chiefComplaints}
            onChangeText={(v) => onUpdateNote({ chiefComplaints: v })}
            placeholder="Enter primary symptoms and duration..."
            style={[styles.textarea, isSigned && styles.readonly]}
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>History of present illness</Text>
          <TextInput
            editable={!isSigned}
            multiline
            numberOfLines={2}
            value={note.hpi}
            onChangeText={(v) => onUpdateNote({ hpi: v })}
            placeholder="Chronological progression, associated symptoms..."
            style={[styles.textarea, isSigned && styles.readonly]}
          />
        </View>

        <View style={[styles.twoCol, !isWide && { flexDirection: 'column' }]}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Past history</Text>
            <TextInput
              editable={!isSigned}
              multiline
              numberOfLines={3}
              value={note.pastHistory}
              onChangeText={(v) => onUpdateNote({ pastHistory: v })}
              placeholder="Comorbidities, prior surgeries, known allergies..."
              style={[styles.textarea, { minHeight: 76 }, isSigned && styles.readonly]}
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Examination findings</Text>
            <TextInput
              editable={!isSigned}
              multiline
              numberOfLines={3}
              value={note.examination}
              onChangeText={(v) => onUpdateNote({ examination: v })}
              placeholder="General & systemic examination..."
              style={[styles.textarea, { minHeight: 76 }, isSigned && styles.readonly]}
            />
          </View>
        </View>

        {/* Triage Vitals */}
        <View style={styles.vitalsBox}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="pulse" size={16} color={colors.primary} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: colors.onSurface }}>
                Vitals (prefilled from triage)
              </Text>
            </View>
            <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant }}>
              Recorded {note.vitals.recordedAt}
            </Text>
          </View>
          <View style={styles.vitalsRow}>
            {(
              [
                { k: 'temp', lbl: 'Temp (°F)' },
                { k: 'pulse', lbl: 'Pulse' },
                { k: 'bp', lbl: 'BP' },
                { k: 'spo2', lbl: 'SpO2 (%)' },
                { k: 'rr', lbl: 'RR (/min)' },
              ] as const
            ).map((v) => (
              <View key={v.k} style={styles.vitalCell}>
                <Text style={styles.vitalLbl}>{v.lbl}</Text>
                <TextInput
                  editable={!isSigned}
                  value={note.vitals[v.k]}
                  onChangeText={(val) => setVital(v.k, val)}
                  style={styles.vitalInput}
                />
              </View>
            ))}
          </View>
        </View>

        {/* Diagnosis & Condition */}
        <View style={[styles.twoCol, !isWide && { flexDirection: 'column' }]}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Provisional diagnosis <Text style={{ color: colors.error }}>*</Text></Text>
            <View style={styles.searchWrap}>
              <Ionicons name="search" size={17} color={colors.onSurfaceVariant} />
              <TextInput
                editable={!isSigned}
                value={note.diagnosis}
                onFocus={() => !isSigned && setShowIcd(true)}
                onChangeText={(v) => {
                  onUpdateNote({ diagnosis: v });
                  setShowIcd(true);
                }}
                placeholder="Search ICD-10 code or diagnosis..."
                style={{ flex: 1, fontSize: 14, color: colors.onSurface, minHeight: 40 }}
              />
            </View>
            {showIcd && !isSigned && filteredIcd.length > 0 && (
              <View style={styles.dropdown}>
                {filteredIcd.map((item) => (
                  <Pressable
                    key={item}
                    onPress={() => {
                      onUpdateNote({ diagnosis: item });
                      setShowIcd(false);
                    }}
                    style={styles.dropdownItem}
                  >
                    <Text style={{ fontSize: 13, color: colors.onSurface }}>{item}</Text>
                  </Pressable>
                ))}
              </View>
            )}
          </View>

          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Condition on admission <Text style={{ color: colors.error }}>*</Text></Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {(['Stable', 'Serious', 'Critical'] as const).map((cond) => {
                const st = condStyle(cond);
                const icon =
                  cond === 'Critical' ? 'alert-circle' : cond === 'Serious' ? 'warning' : 'checkmark-circle';
                return (
                  <Pressable
                    key={cond}
                    disabled={isSigned}
                    onPress={() => onUpdateNote({ condition: cond })}
                    style={[styles.condBtn, { backgroundColor: st.bg, borderColor: st.border }]}
                  >
                    <Ionicons name={icon} size={15} color={st.fg} />
                    <Text style={{ fontSize: 13, fontWeight: '600', color: st.fg }}>{cond}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>

        {/* Diet & Plan */}
        <View style={[styles.twoCol, !isWide && { flexDirection: 'column' }]}>
          <View style={[styles.field, isWide ? { width: 240 } : { flex: 1 }]}>
            <Text style={styles.label}>Diet</Text>
            <TextInput
              editable={!isSigned}
              value={note.diet}
              onChangeText={(v) => onUpdateNote({ diet: v })}
              placeholder="Select or enter diet..."
              style={[styles.input, isSigned && styles.readonly]}
            />
          </View>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Plan of care <Text style={{ color: colors.error }}>*</Text></Text>
            <TextInput
              editable={!isSigned}
              multiline
              numberOfLines={2}
              value={note.planOfCare}
              onChangeText={(v) => onUpdateNote({ planOfCare: v })}
              placeholder="Initial treatment plan, monitoring, and consults..."
              style={[styles.textarea, isSigned && styles.readonly]}
            />
          </View>
        </View>
      </View>

      {/* Right Rail: Order Summary */}
      <View style={[styles.card, isWide ? { width: 288 } : { width: '100%' }, { justifyContent: 'space-between', gap: 16 }]}>
        <View style={{ gap: 10 }}>
          <View style={styles.summaryHeader}>
            <Text style={styles.cardTitle}>Order summary ({totalOrders})</Text>
            <View style={styles.countBadge}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', color: colors.onSecondaryContainer }}>
                {totalOrders}
              </Text>
            </View>
          </View>

          {totalOrders === 0 ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIcon}>
                <Ionicons name="receipt-outline" size={24} color={colors.primary} />
              </View>
              <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onSurface }}>
                No orders queued yet
              </Text>
              <Text style={{ fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center' }}>
                Switch to Medication orders or Investigations to add prescriptions and diagnostics.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 8 }}>
              {patient.medicationOrders.map((ord) => (
                <View key={ord.id} style={styles.summaryItem}>
                  <Text style={styles.summaryItemTitle}>
                    {ord.drug} {ord.dose} {ord.unit}
                  </Text>
                  <Text style={styles.summaryItemMeta}>
                    MED · {ord.route} · {ord.freq}
                    {ord.freq !== 'STAT' && ord.duration ? ` · ${ord.duration}d` : ''}
                  </Text>
                </View>
              ))}
              {patient.investigations.map((inv) => (
                <View key={inv.id} style={styles.summaryItem}>
                  <Text style={styles.summaryItemTitle}>{inv.name}</Text>
                  <Text style={styles.summaryItemMeta}>
                    {inv.category} · {inv.priority}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={{ gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
          <Pressable onPress={onSwitchToMedications} style={styles.tonalBtn}>
            <Ionicons name="medkit-outline" size={17} color={colors.onSecondaryContainer} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.onSecondaryContainer }}>
              Add Medication Order
            </Text>
          </Pressable>
          <Pressable onPress={onSwitchToInvestigations} style={styles.secondaryBtnFull}>
            <Ionicons name="flask-outline" size={17} color={colors.primary} />
            <Text style={styles.secondaryBtnText}>Order Investigation</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { gap: 14, marginTop: 14 },
  card: {
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: 18,
    gap: 14,
    ...shadowCard,
  },
  cardHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingBottom: 12,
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
  statusText: { fontSize: 12, fontWeight: '600' },
  primaryBtn: {
    minHeight: 42,
    paddingHorizontal: 14,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  primaryBtnText: { fontSize: 13, fontWeight: '600', color: colors.onPrimary },
  secondaryBtn: {
    minHeight: 42,
    paddingHorizontal: 12,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  secondaryBtnFull: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnText: { fontSize: 13, fontWeight: '600', color: colors.primary },
  tonalBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radii.default,
    backgroundColor: colors.secondaryContainer,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  field: { gap: 5 },
  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
  input: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    fontSize: 14,
    color: colors.onSurface,
    backgroundColor: colors.surfaceLowest,
  },
  textarea: {
    minHeight: 60,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: colors.onSurface,
    textAlignVertical: 'top',
    backgroundColor: colors.surfaceLowest,
  },
  readonly: { backgroundColor: colors.surfaceLow, color: colors.onSurfaceVariant },
  twoCol: { flexDirection: 'row', gap: 12 },
  vitalsBox: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.md,
    padding: 12,
  },
  vitalsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  vitalCell: {
    flex: 1,
    minWidth: 82,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  vitalLbl: { fontSize: 11, fontWeight: '500', color: colors.onSurfaceVariant },
  vitalInput: { fontFamily: fonts.mono, fontSize: 13, fontWeight: '600', color: colors.onSurface, paddingVertical: 2 },
  searchWrap: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surfaceLowest,
  },
  dropdown: {
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    marginTop: 4,
    overflow: 'hidden',
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
  },
  condBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radii.default,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 6,
  },
  summaryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  countBadge: {
    minWidth: 24,
    height: 24,
    borderRadius: radii.full,
    backgroundColor: colors.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  emptyBox: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  emptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.surfaceLow,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryItem: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    padding: 10,
    gap: 2,
  },
  summaryItemTitle: { fontSize: 13, fontWeight: '700', color: colors.onSurface },
  summaryItemMeta: { fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant },
});
