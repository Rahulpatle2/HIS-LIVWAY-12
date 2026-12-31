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
import type { CatalogTest, PatientRecord, PriorityLevel } from '../types/clinical';
import { EXTRA_CATALOG_TESTS, LAB_TESTS, RAD_CARD_TESTS } from '../data/seedData';
import { colors, fonts, radii, shadowCard } from '../theme';

const PRIORITIES: PriorityLevel[] = ['Routine', 'Urgent', 'STAT'];

interface Props {
  patient: PatientRecord;
  onToggleTest: (test: CatalogTest, priority: PriorityLevel) => void;
  onRemoveInvestigation: (invId: string) => void;
  onUpdatePriority: (priority: PriorityLevel) => void;
  onUpdateClinicalNotes: (notes: string) => void;
  onSignInvestigations: () => void;
  onSaveDraft: () => void;
}

export function InvestigationsScreen({
  patient,
  onToggleTest,
  onRemoveInvestigation,
  onUpdatePriority,
  onUpdateClinicalNotes,
  onSignInvestigations,
  onSaveDraft,
}: Props) {
  const { width } = useWindowDimensions();
  const isWide = width >= 900;
  const [search, setSearch] = useState('');
  const q = search.trim().toLowerCase();

  const isSelected = (name: string) => patient.investigations.some((i) => i.name === name);
  const visibleLabs = LAB_TESTS.filter(
    (t) => !q || t.chipLabel.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
  );
  const visibleRad = RAD_CARD_TESTS.filter(
    (t) => !q || t.chipLabel.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
  );
  const extras = q
    ? EXTRA_CATALOG_TESTS.filter(
        (t) => t.chipLabel.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
      )
    : [];

  const renderChip = (test: CatalogTest) => {
    const active = isSelected(test.name);
    return (
      <Pressable
        key={test.name}
        onPress={() => onToggleTest(test, patient.investigationPriority)}
        style={[
          styles.chip,
          active && { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
        ]}
      >
        {active && <Ionicons name="checkmark" size={14} color={colors.onSecondaryContainer} />}
        <Text
          style={{
            fontSize: 12,
            fontWeight: '600',
            color: active ? colors.onSecondaryContainer : colors.onSurface,
          }}
        >
          {test.chipLabel}
        </Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.grid, isWide ? { flexDirection: 'row', alignItems: 'flex-start' } : { flexDirection: 'column' }]}>
      <View style={[styles.card, { flex: 1 }]}>
        <View style={styles.cardHeader}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
            <Text style={styles.cardTitle}>Investigation orders</Text>
            <View style={styles.infoBadge}>
              <Ionicons name="sync" size={13} color={colors.onSecondaryContainer} />
              <Text style={{ fontSize: 12, fontWeight: '600', color: colors.onSecondaryContainer }}>
                LIS &amp; RIS Connected
              </Text>
            </View>
          </View>
          <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>
            Results appear on Ward Round
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Search other tests (LIS / RIS master)</Text>
          <View style={styles.searchWrap}>
            <Ionicons name="search" size={17} color={colors.onSurfaceVariant} />
            <TextInput
              value={search}
              onChangeText={setSearch}
              placeholder="Search lab panels, cultures, X-ray, CT, or ECG..."
              style={{ flex: 1, fontSize: 14, color: colors.onSurface, minHeight: 40 }}
            />
          </View>
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="flask" size={17} color={colors.primary} />
              <Text style={styles.label}>Laboratory (LIS)</Text>
            </View>
            <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>Multi-select</Text>
          </View>
          <View style={styles.chipWrap}>{visibleLabs.map(renderChip)}</View>
        </View>

        <View style={{ gap: 8 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ionicons name="scan" size={17} color={colors.primary} />
              <Text style={styles.label}>Radiology &amp; cardiology (RIS)</Text>
            </View>
            <Text style={{ fontSize: 12, color: colors.onSurfaceVariant }}>Multi-select</Text>
          </View>
          <View style={styles.chipWrap}>{visibleRad.map(renderChip)}</View>
        </View>

        {extras.length > 0 && (
          <View style={{ gap: 6, paddingTop: 8, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
            <Text style={{ fontSize: 12, fontWeight: '600', color: colors.primary }}>
              Additional catalog matches
            </Text>
            <View style={styles.chipWrap}>{extras.map(renderChip)}</View>
          </View>
        )}

        <View style={[styles.twoCol, !isWide && { flexDirection: 'column' }, { paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant }]}>
          <View style={[styles.field, { width: isWide ? 240 : '100%' }]}>
            <Text style={styles.label}>Priority</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              {PRIORITIES.map((p) => {
                const active = patient.investigationPriority === p;
                const bg = !active
                  ? colors.surfaceLowest
                  : p === 'STAT'
                    ? colors.errorContainer
                    : p === 'Urgent'
                      ? colors.warningContainer
                      : colors.secondaryContainer;
                const border = !active
                  ? colors.outlineVariant
                  : p === 'STAT'
                    ? colors.error
                    : p === 'Urgent'
                      ? colors.warning
                      : colors.primary;
                const fg = !active
                  ? colors.onSurface
                  : p === 'STAT'
                    ? colors.onErrorContainer
                    : p === 'Urgent'
                      ? colors.onWarningContainer
                      : colors.onSecondaryContainer;
                return (
                  <Pressable
                    key={p}
                    onPress={() => onUpdatePriority(p)}
                    style={[styles.prioBtn, { backgroundColor: bg, borderColor: border }]}
                  >
                    <Text style={{ fontSize: 12, fontWeight: '700', color: fg }}>{p}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={[styles.field, { flex: 1 }]}>
            <Text style={styles.label}>Clinical notes <Text style={{ color: colors.error }}>*</Text></Text>
            <TextInput
              value={patient.investigationClinicalNotes}
              onChangeText={onUpdateClinicalNotes}
              placeholder="Indication for imaging or special lab handling..."
              style={styles.input}
            />
            <Text style={{ fontSize: 11, color: colors.onSurfaceVariant }}>
              Required for radiology / imaging requests
            </Text>
          </View>
        </View>
      </View>

      {/* Right Rail Summary */}
      <View style={[styles.card, isWide ? { width: 300 } : { width: '100%' }, { justifyContent: 'space-between', gap: 16 }]}>
        <View style={{ gap: 10 }}>
          <View style={styles.summaryHeader}>
            <Text style={styles.cardTitle}>Order summary ({patient.investigations.length})</Text>
            <View style={styles.countBadge}>
              <Text style={{ fontFamily: fonts.mono, fontSize: 12, fontWeight: '700', color: colors.onSecondaryContainer }}>
                {patient.investigations.length}
              </Text>
            </View>
          </View>

          {patient.investigations.length === 0 ? (
            <Text style={{ fontSize: 13, color: colors.onSurfaceVariant, textAlign: 'center', paddingVertical: 24 }}>
              Select lab or imaging tests to queue orders.
            </Text>
          ) : (
            <View style={{ gap: 8 }}>
              {patient.investigations.map((inv) => (
                <View key={inv.id} style={styles.invItem}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontSize: 13, fontWeight: '700', color: colors.onSurface }} numberOfLines={1}>
                      {inv.name}
                    </Text>
                    <Text style={{ fontFamily: fonts.mono, fontSize: 11, color: colors.onSurfaceVariant }}>
                      {inv.category} · {inv.priority}
                    </Text>
                  </View>
                  <Pressable onPress={() => onRemoveInvestigation(inv.id)} style={{ padding: 6 }}>
                    <Ionicons name="trash-outline" size={18} color={colors.error} />
                  </Pressable>
                </View>
              ))}
            </View>
          )}
        </View>

        <View style={{ gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.outlineVariant }}>
          <Pressable
            disabled={patient.investigations.length === 0}
            onPress={onSignInvestigations}
            style={[styles.primaryBtnFull, patient.investigations.length === 0 && { opacity: 0.5 }]}
          >
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.onPrimary} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: colors.onPrimary }}>
              {patient.investigationsSigned && patient.investigations.every((i) => i.signed)
                ? 'Sent to LIS & RIS'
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
  field: { gap: 5 },
  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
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
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 40,
    paddingHorizontal: 13,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    backgroundColor: colors.surfaceLow,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  twoCol: { flexDirection: 'row', gap: 12 },
  prioBtn: {
    flex: 1,
    minHeight: 44,
    borderWidth: 1,
    borderRadius: radii.default,
    alignItems: 'center',
    justifyContent: 'center',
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
  invItem: {
    backgroundColor: colors.surfaceLow,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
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
