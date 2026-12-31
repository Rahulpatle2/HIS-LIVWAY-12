import { useState, type FormEvent } from 'react';
import { X, UserPlus } from 'lucide-react';
import type { PatientRecord } from '../types/clinical';
import { getCurrentTimeAmPm } from '../data/seedData';

interface NewAdmissionModalProps {
  open: boolean;
  onClose: () => void;
  onAdmit: (patient: PatientRecord) => void;
  existingCount: number;
}

export function NewAdmissionModal({
  open,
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

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;

    const parts = trimmedName.split(/\s+/);
    const initials = (
      (parts[0]?.[0] ?? 'P') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')
    ).toUpperCase();

    const uhid = String(100 + existingCount * 47 + Math.floor(Math.random() * 20)).padStart(6, '0');
    const ipNumber = String(4580 + existingCount);
    const nowTime = getCurrentTimeAmPm();

    const newPatient: PatientRecord = {
      id: `pat-${Date.now()}`,
      initials,
      name: trimmedName,
      age: Math.max(1, parseInt(age, 10) || 40),
      sex,
      uhid,
      ipNumber,
      bed: bed.trim() || String(12 + existingCount),
      weightKg: Math.max(1, parseFloat(weightKg) || 65),
      department: department.trim() || 'General Medicine',
      allergies: allergy
        .split(',')
        .map((a) => a.trim())
        .filter(Boolean),
      admissionDay: 1,
      admissionNote: {
        chiefComplaints: chiefComplaints.trim() || '',
        hpi: '',
        pastHistory: allergy.trim() ? `Known allergy: ${allergy.trim()}.` : '',
        examination: '',
        vitals: {
          temp: '98.6',
          pulse: '84',
          bp: '122/78',
          spo2: '98',
          rr: '18',
          recordedAt: nowTime,
        },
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-admission-title"
        className="relative z-10 w-full max-w-lg bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-xl p-6 flex flex-col gap-4"
      >
        <div className="flex items-center justify-between pb-3 border-b border-light-outline-variant/60">
          <div className="flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-light-primary" aria-hidden="true" />
            <h2
              id="new-admission-title"
              className="font-headline text-[18px] font-semibold text-light-on-surface"
            >
              Admit new patient — Ward 3
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded text-light-on-surface-variant hover:bg-light-surface-container"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">
              Full name <span className="text-light-error">*</span>
            </span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vikram Deshmukh"
              className="min-h-[42px] px-3 py-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest text-[14px] focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">Age</span>
              <input
                type="number"
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-light-outline-variant font-mono text-[13px] tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">Sex</span>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as 'Male' | 'Female' | 'Other')}
                className="min-h-[42px] px-2 py-2 rounded-lg border border-light-outline-variant text-[14px] focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">Bed</span>
              <input
                type="text"
                value={bed}
                onChange={(e) => setBed(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-light-outline-variant font-mono text-[13px] tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">Wt (kg)</span>
              <input
                type="number"
                min="1"
                step="0.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-light-outline-variant font-mono text-[13px] tabular-nums focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">Department</span>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="min-h-[42px] px-3 py-2 rounded-lg border border-light-outline-variant text-[14px] focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-[13px] font-semibold text-light-on-surface">
                Known allergies
              </span>
              <input
                type="text"
                value={allergy}
                onChange={(e) => setAllergy(e.target.value)}
                placeholder="e.g. Penicillin, Sulfa"
                className="min-h-[42px] px-3 py-2 rounded-lg border border-light-outline-variant text-[14px] focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
              />
            </label>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[13px] font-semibold text-light-on-surface">
              Initial chief complaint
            </span>
            <textarea
              rows={2}
              value={chiefComplaints}
              onChange={(e) => setChiefComplaints(e.target.value)}
              placeholder="Primary reason for admission..."
              className="px-3 py-2 rounded-lg border border-light-outline-variant text-[14px] focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </label>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-light-outline-variant/60">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[42px] px-4 py-2 rounded-lg border border-light-outline-variant text-light-on-surface text-[14px] font-semibold hover:bg-light-surface-container-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold shadow-sm hover:bg-light-primary-container"
            >
              Admit Patient
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
