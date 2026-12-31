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
import type {
  DoseFrequency,
  DoseRoute,
  DoseUnit,
  MedicationOrder,
  PatientRecord,
} from '../types/clinical';
import { DRUG_MASTER, QUICK_PICK_DRUGS, hasPenicillinConflict } from '../data/seedData';
import { colors, fonts, radii, shadowCard } from '../theme';

const FREQUENCIES: DoseFrequency[] = ['OD', 'BD', 'TDS', 'QID', 'HS', 'SOS', 'STAT'];
const UNITS: DoseUnit[] = ['mg', 'g', 'mcg', 'mL', 'IU', 'U'];
const ROUTES: DoseRoute[] = ['Oral', 'IV', 'IM', 'SC', 'Inhalation'];

interface Props {
  patient: PatientRecord;
  onAddOrder: (order: MedicationOrder) => void;
  onRemoveOrder: (orderId: string) => void;
  onSignOrders: () => void;
  onSaveDraft: () => void;
}

export function MedicationOrdersScreen({
  patient,
  onAddOrder,
  onRemoveOrder,
  onSignOrders,
  onSaveDraft,
}: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;

  const [drug, setDrug] = useState('Paracetamol (Acetaminophen)');
  const [dose, setDose] = useState('650');
  const [unit, setUnit] = useState<DoseUnit>('mg');
  const [route, setRoute] = useState<DoseRoute>('Oral');
  const [freq, setFreq] = useState<DoseFrequency>('SOS');
  const [duration, setDuration] = useState('5');
  const [instruction, setInstruction] = useState('PRN for fever > 100.4 °F; max 4 doses / 24h');
  const [overrideReason, setOverrideReason] = useState('');
  const [showDrugs, setShowDrugs] = useState(false);

  const allergyConflict = hasPenicillinConflict(patient.allergies, drug);
  const filteredDrugs = DRUG_MASTER.filter((d) =>
    d.name.toLowerCase().includes(drug.trim().toLowerCase())
  ).slice(0, 5);

  const handleAdd = () => {
    const trimmed = drug.trim();
    if (!trimmed || !dose) return;
    if (allergyConflict && !overrideReason.trim()) return;
    const matched = DRUG_MASTER.find((d) => d.name.toLowerCase() === trimmed.toLowerCase());
    onAddOrder({
      id: `ord-${Date.now()}`,
      drug: trimmed,
      dose,
      unit,
      route,
      freq,
      duration: freq === 'STAT' ? '' : duration || '5',
      instruction: instruction.trim() || 'As directed',
      allergyOverrideReason: allergyConflict ? overrideReason.trim() : undefined,
      isHighAlert: matched?.isHighAlert,
    });
    setOverrideReason('');
  };

  return (
    <View style={[styles.grid, isWide ? { flexDirection: 'row', alignItems: 'flex-start' } : { flexDirection: 'column' }]}>
      <View style={[styles.card, { flex: 1 }]}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <Text style={styles.cardTitle}>Medication order entry</Text>
            <View style={styles.infoBadge}>
              <Ionicons name="shield-checkmark" size={13} color={colors.onSecondaryContainer} />
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSecondaryContainer }}>
                CDS Allergy Check Active
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>
            Creates MAR doses &amp; pharmacy indent on sign
          </Text>
        </View>

        {/* Quick Picks */}
        <View style={{ gap: 6 }}>
          <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSurfaceVariant }}>
            Quick pick — General Medicine Ward 3
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {QUICK_PICK_DRUGS.map((qp) => (
              <Pressable
                key={qp.label}
                onPress={() => {
                  setDrug(qp.drug);
                  setDose(qp.dose);
                  setUnit(qp.unit);
                  setRoute(qp.route);
                  setFreq(qp.freq);
                  setDuration(qp.freq === 'STAT' ? '' : qp.duration);
                  setInstruction(qp.instruction);
                  setOverrideReason('');
                }}
                style={styles.quickChip}
              >
                <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSurface }}>{qp.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* BR1 Allergy Conflict Banner */}
        {allergyConflict && (
          <View style={styles.allergyBox}>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
              <Ionicons name="warning" size={20} color={colors.error} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onErrorContainer }}>
                  Allergy Conflict (BR1): Penicillin Cross-Sensitivity
                </Text>
                <Text style={{ fontSize: 13, color: colors.onErrorContainer }}>
                  Patient has a documented Penicillin allergy. Enter a clinical override reason to add {drug}.
                </Text>
              </View>
            </View>
            <TextInput
              value={overrideReason}
              onChangeText={setOverrideReason}
              placeholder="Clinical override reason (required)..."
              style={[styles.input, { borderColor: colors.error, marginTop: 8 }]}
            />
          </View>
        )}

        {/* Drug Master Search */}
        <View style={styles.field}>
          <Text style={styles.label}>Drug (Drug Master) <Text style={{ color: colors.error }}>*</Text></Text>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={17} color={colors.onSurfaceVariant} />
            <TextInput
              value={drug}
              onFocus={() => setShowDrugs(true)}
              onChangeText={(v) => {
                setDrug(v);
                setShowDrugs(true);
              }}
              placeholder="Search generic or brand name..."
              style={{ flex: 1, fontSize: 14, color: colors.onSurface, minHeight: 40 }}
            />
          </View>
          {showDrugs && filteredDrugs.length > 0 && (
            <View style={styles.dropdown}>
              {filteredDrugs.map((item) => (
                <Pressable
                  key={item.name}
                  onPress={() => {
                    setDrug(item.name);
                    setDose(item.defaultDose);
                    setUnit(item.defaultUnit);
                    setRoute(item.defaultRoute);
                    setShowDrugs(false);
                  }}
                  style={styles.dropdownItem}
                >
                  <Text style={{ fontSize: 13, fontWeight: '600', color: colors.onSurface }}>{item.name}</Text>
                  <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant }}>
                    {item.defaultDose} {item.defaultUnit} · {item.defaultRoute}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Dose + Unit */}
        <View style={styles.field}>
          <Text style={styles.label}>Dose &amp; Unit <Text style={{ color: colors.error }}>*</Text></Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            <TextInput
              value={dose}
              onChangeText={setDose}
              keyboardType="decimal-pad"
              style={[styles.input, { width: 110, fontFamily: fonts.mono }]}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, flex: 1 }}>
              {UNITS.map((u) => (
                <Pressable
                  key={u}
                  onPress={() => setUnit(u)}
                  style={[
                    styles.pillChoice,
                    unit === u && { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
                  ]}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: unit === u ? colors.onSecondaryContainer : colors.onSurface,
                    }}
                  >
                    {u}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </View>

        {/* Route */}
        <View style={styles.field}>
          <Text style={styles.label}>Route <Text style={{ color: colors.error }}>*</Text></Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {ROUTES.map((r) => (
              <Pressable
                key={r}
                onPress={() => setRoute(r)}
                style={[
                  styles.pillChoice,
                  route === r && { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
                ]}
              >
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: route === r ? colors.onSecondaryContainer : colors.onSurface,
                  }}
                >
                  {r}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Frequency & Duration */}
        <View style={[styles.twoCol, !isWide && { flexDirection: 'column' }]}>
          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Frequency <Text style={{ color: colors.error }}>*</Text></Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {FREQUENCIES.map((f) => {
                const active = freq === f;
                return (
                  <Pressable
                    key={f}
                    onPress={() => {
                      setFreq(f);
                      if (f === 'STAT') setDuration('');
                      else if (!duration) setDuration('5');
                    }}
                    style={[
                      styles.freqBtn,
                      active && { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '700',
                        color: active ? colors.onSecondaryContainer : colors.onSurface,
                      }}
                    >
                      {f}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.field, { width: isWide ? 140 : '100%' }]}>
            <Text style={styles.label}>Duration (days)</Text>
            <TextInput
              editable={freq !== 'STAT'}
              value={duration}
              onChangeText={setDuration}
              keyboardType="numeric"
              placeholder="1–30"
              style={[
                styles.input,
                { fontFamily: fonts.mono },
                freq === 'STAT' && { backgroundColor: colors.surfaceContainer },
              ]}
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Administration instruction</Text>
          <TextInput
            value={instruction}
            onChangeText={setInstruction}
            placeholder="Dilution, infusion rate, or PRN indication & daily max..."
            style={styles.input}
          />
          <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>
            PRN / SOS orders require indication and daily maximum
          </Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'flex-end', paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
          <Pressable
            disabled={allergyConflict && !overrideReason.trim()}
            onPress={handleAdd}
            style={[styles.addBtn, allergyConflict && !overrideReason.trim() && { opacity: 0.5 }]}
          >
            <Ionicons name="add-circle-outline" size={18} color={colors.onSecondaryContainer} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onSecondaryContainer }}>
              Add Medication
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Right Rail Summary */}
      <View style={[styles.card, isWide ? { width: 300 } : { width: '100%' }, { justifyContent: 'space-between', gap: 16 }]}>
        <View style={{ gap: 10 }}>
          <View style={styles.summaryHeader}>
            <Text style={styles.cardTitle}>Order summary ({patient.medicationOrders.length})</Text>
            <View style={styles.countBadge}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', color: colors.onSecondaryContainer }}>
                {patient.medicationOrders.length}
              </Text>
            </View>
          </View>

          {patient.medicationOrders.length === 0 ? (
            <Text style={{ fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center', paddingVertical: 24 }}>
              No medication orders queued yet.
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {patient.medicationOrders.map((ord) => (
                <View key={ord.id} style={styles.orderItem}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onSurface }}>
                      {ord.drug} {ord.dose} {ord.unit}
                    </Text>
                    <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant }}>
                      {ord.route} · {ord.freq} · {ord.freq === 'STAT' ? 'STAT' : `${ord.duration} days`}
                    </Text>
                    <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>{ord.instruction}</Text>
                  </View>
                  <Pressable onPress={() => onRemoveOrder(ord.id)} style={styles.delBtn}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={{ gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
          <Pressable
            disabled={patient.medicationOrders.length === 0}
            onPress={onSignOrders}
            style={[styles.primaryBtnFull, patient.medicationOrders.length === 0 && { opacity: 0.5 }]}
          >
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.onPrimary} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onPrimary }}>
              {patient.medicationOrdersSigned && patient.medicationOrders.every((o) => o.signed)
                ? 'Orders Sent to Pharmacy & MAR'
                : 'Sign & Send Orders'}
            </Text>
          </Pressable>
          <Pressable onPress={onSaveDraft} style={styles.secondaryBtnFull}>
            <Ionicons name="save-outline" size={17} color={colors.primary} />
            <Text style={{ fontSize: 14, fontWeight: '600', color: colors.primary }}>Save Draft</Text>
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
    gap: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.onSurface },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: colors.secondaryContainer,
  },
  quickChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: radii.full,
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    justifyContent: 'center',
  },
  allergyBox: {
    backgroundColor: colors.errorContainer,
    borderWidth: 1,
    borderColor: 'rgba(186,26,26,0.4)',
    borderRadius: radii.md,
    padding: 12,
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
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.outlineVariant,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  pillChoice: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLowest,
    justifyContent: 'center',
    alignItems: 'center',
  },
  twoCol: { flexDirection: 'row', gap: 12 },
  freqBtn: {
    minWidth: 50,
    minHeight: 42,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLowest,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtn: {
    minHeight: 44,
    paddingHorizontal: 20,
    borderRadius: radii.default,
    backgroundColor: colors.secondaryContainer,
    borderWidth: 1,
    borderColor: 'rgba(0,101,44,0.3)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  orderItem: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  delBtn: { padding: 6 },
  primaryBtnFull: {
    minHeight: 44,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtnFull: {
    minHeight: 44,
    borderRadius: radii.default,
    backgroundColor: colors.surfaceLowest,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
