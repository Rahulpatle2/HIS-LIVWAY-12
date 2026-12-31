import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { PatientRecord } from '../types/clinical';
import { getCurrentTimeAmPm } from '../data/seedData';
import { colors, fonts, radii } from '../theme';

interface NewAdmissionModalProps {
  visible: boolean;
  onClose: () => void;
  onAdmit: (patient: PatientRecord) => void;
  existingCount: number;
}

export function NewAdmissionModal({
  visible,
  onClose,
  onAdmit,
  existingCount,
}: NewAdmissionModalProps) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('42');
  const [sex, setSex] = useState<'Male' | 'Female' | 'Other'>('Male');
  const [bed, setBed] = useState(String(12 + existingCount));
  const [weightKg, setWeightKg] = useState('68');
  const [department, setDepartment] = useState('General Medicine');
  const [allergy, setAllergy] = useState('');
  const [chiefComplaints, setChiefComplaints] = useState('');

  const handleSubmit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);
    const initials = ((parts[0]?.[0] ?? 'P') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase();
    const nowTime = getCurrentTimeAmPm();

    const newPatient: PatientRecord = {
      id: `pat-${Date.now()}`,
      initials,
      name: trimmed,
      age: Math.max(1, parseInt(age, 10) || 40),
      sex,
      uhid: String(100 + existingCount * 47 + Math.floor(Math.random() * 20)).padStart(6, '0'),
      ipNumber: String(4580 + existingCount),
      bed: bed.trim() || String(12 + existingCount),
      weightKg: Math.max(1, parseFloat(weightKg) || 65),
      department: department.trim() || 'General Medicine',
      allergies: allergy.split(',').map((a) => a.trim()).filter(Boolean),
      admissionDay: 1,
      admissionNote: {
        chiefComplaints: chiefComplaints.trim(),
        hpi: '',
        pastHistory: allergy.trim() ? `Known allergy: ${allergy.trim()}.` : '',
        examination: '',
        vitals: { temp: '98.6', pulse: '84', bp: '122/78', spo2: '98', rr: '18', recordedAt: nowTime },
        diagnosis: '',
        condition: 'Stable',
        diet: 'Normal diet',
        planOfCare: '',
        status: 'draft',
        lastSavedAt: nowTime,
      },
      medicationOrders: [],
      medicationOrdersSigned: false,
      investigations: [],
      investigationsSigned: false,
      investigationClinicalNotes: '',
      investigationPriority: 'Routine',
      vitalsHistory: [
        { label: '00:00', temp: 98.8, pulse: 88, bpSys: 124, bpDia: 80, spo2: 98, rr: 18 },
        { label: '04:00', temp: 98.7, pulse: 86, bpSys: 122, bpDia: 78, spo2: 98, rr: 18 },
        { label: '08:00', temp: 98.6, pulse: 84, bpSys: 120, bpDia: 78, spo2: 98, rr: 18 },
        { label: 'Now', temp: 98.6, pulse: 84, bpSys: 122, bpDia: 78, spo2: 98, rr: 18 },
      ],
      fluidBalance: { intakeMl: 800, outputMl: 650 },
      results: [],
      wardRoundNote: {
        subjective: '',
        objective: '',
        assessment: '',
        plan: '',
        condition: 'Same',
        actions: {
          continueMeds: true,
          changeMeds: false,
          newInvestigation: false,
          dietChange: false,
          crossConsultation: false,
          planDischarge: false,
        },
        status: 'draft',
      },
      marRows: [],
    };

    onAdmit(newPatient);
    setName('');
    setAllergy('');
    setChiefComplaints('');
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Ionicons name="person-add" size={20} color={colors.primary} />
              <Text style={styles.title}>Admit new patient — Ward 3</Text>
            </View>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={colors.onSurfaceVariant} />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={{ gap: 12 }}>
            <View style={styles.field}>
              <Text style={styles.label}>Full name *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Vikram Deshmukh"
                style={styles.input}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>Age</Text>
                <TextInput
                  value={age}
                  onChangeText={setAge}
                  keyboardType="numeric"
                  style={[styles.input, { fontFamily: fonts.mono }]}
                />
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>Bed</Text>
                <TextInput
                  value={bed}
                  onChangeText={setBed}
                  style={[styles.input, { fontFamily: fonts.mono }]}
                />
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>Wt (kg)</Text>
                <TextInput
                  value={weightKg}
                  onChangeText={setWeightKg}
                  keyboardType="numeric"
                  style={[styles.input, { fontFamily: fonts.mono }]}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Sex</Text>
              <View style={styles.row}>
                {(['Male', 'Female', 'Other'] as const).map((s) => (
                  <Pressable
                    key={s}
                    onPress={() => setSex(s)}
                    style={[
                      styles.sexBtn,
                      sex === s && { backgroundColor: colors.secondaryContainer, borderColor: colors.primary },
                    ]}
                  >
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: '600',
                        color: sex === s ? colors.onSecondaryContainer : colors.onSurface,
                      }}
                    >
                      {s}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>Department</Text>
                <TextInput value={department} onChangeText={setDepartment} style={styles.input} />
              </View>
              <View style={[styles.field, { flex: 1 }]}>
                <Text style={styles.label}>Allergies</Text>
                <TextInput
                  value={allergy}
                  onChangeText={setAllergy}
                  placeholder="e.g. Penicillin"
                  style={styles.input}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Initial chief complaint</Text>
              <TextInput
                value={chiefComplaints}
                onChangeText={setChiefComplaints}
                multiline
                numberOfLines={2}
                placeholder="Primary reason for admission..."
                style={[styles.input, { minHeight: 68, textAlignVertical: 'top' }]}
              />
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable onPress={onClose} style={styles.cancelBtn}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.onSurface }}>Cancel</Text>
            </Pressable>
            <Pressable onPress={handleSubmit} style={styles.submitBtn}>
              <Text style={{ fontSize: 14, fontWeight: '600', color: colors.onPrimary }}>
                Admit Patient
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  card: {
    width: '100%',
    maxWidth: 520,
    maxHeight: '90%',
    backgroundColor: colors.surfaceLowest,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    padding: 20,
    gap: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.outlineVariant,
  },
  title: { fontSize: 17, fontWeight: '700', color: colors.onSurface },
  closeBtn: { padding: 4 },
  field: { gap: 4 },
  label: { fontSize: 13, fontWeight: '600', color: colors.onSurface },
  input: {
    minHeight: 42,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.onSurface,
    backgroundColor: colors.surfaceLowest,
  },
  row: { flexDirection: 'row', gap: 8 },
  sexBtn: {
    flex: 1,
    minHeight: 40,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    borderRadius: radii.default,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.outlineVariant,
  },
  cancelBtn: {
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: radii.default,
    borderWidth: 1,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitBtn: {
    minHeight: 42,
    paddingHorizontal: 18,
    borderRadius: radii.default,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
