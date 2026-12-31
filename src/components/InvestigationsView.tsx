import { useState } from 'react';
import {
  RefreshCw,
  Search,
  FlaskConical,
  ScanLine,
  Check,
  Trash2,
  BadgeCheck,
  Save,
  Plus,
} from 'lucide-react';
import type { CatalogTest, PatientRecord, PriorityLevel } from '../types/clinical';
import { EXTRA_CATALOG_TESTS, LAB_TESTS, RAD_CARD_TESTS } from '../data/seedData';

const PRIORITIES: PriorityLevel[] = ['Routine', 'Urgent', 'STAT'];

interface InvestigationsViewProps {
  patient: PatientRecord;
  onToggleTest: (test: CatalogTest, priority: PriorityLevel) => void;
  onRemoveInvestigation: (invId: string) => void;
  onUpdatePriority: (priority: PriorityLevel) => void;
  onUpdateClinicalNotes: (notes: string) => void;
  onSignInvestigations: () => void;
  onSaveDraft: () => void;
}

export function InvestigationsView({
  patient,
  onToggleTest,
  onRemoveInvestigation,
  onUpdatePriority,
  onUpdateClinicalNotes,
  onSignInvestigations,
  onSaveDraft,
}: InvestigationsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();
  const isSelected = (name: string) => patient.investigations.some((i) => i.name === name);

  const visibleLabs = LAB_TESTS.filter(
    (t) =>
      !q || t.chipLabel.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
  );
  const visibleRadCard = RAD_CARD_TESTS.filter(
    (t) =>
      !q || t.chipLabel.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
  );
  const extraMatches = q
    ? EXTRA_CATALOG_TESTS.filter(
        (t) => t.chipLabel.toLowerCase().includes(q) || t.name.toLowerCase().includes(q)
      )
    : [];

  const renderChip = (test: CatalogTest) => {
    const pressed = isSelected(test.name);
    return (
      <button
        key={test.name}
        type="button"
        aria-pressed={pressed}
        onClick={() => onToggleTest(test, patient.investigationPriority)}
        className={`min-h-[42px] px-3.5 py-1.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors duration-150 ${
          pressed
            ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
            : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface hover:border-light-primary'
        }`}
      >
        {pressed && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
        <span>{test.chipLabel}</span>
      </button>
    );
  };

  return (
    <main className="grid grid-cols-1 lg:grid-cols-[1fr_316px] gap-4 pt-4 flex-1 items-start">
      {/* Investigation Order Picker Card */}
      <section
        id="panel-investigations"
        role="tabpanel"
        aria-labelledby="tab-investigations"
        className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col gap-4"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-light-outline-variant/60">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
              Investigation orders
            </h2>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-light-secondary-container/70 text-light-on-secondary-container text-[12px] font-medium">
              <RefreshCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>LIS &amp; RIS Connected</span>
            </span>
          </div>
          <span className="text-[12px] text-light-on-surface-variant">
            Results appear on Ward Round
          </span>
        </div>

        {/* Search LIS / RIS Master */}
        <label className="flex flex-col gap-1">
          <span className="text-[14px] font-semibold text-light-on-surface">
            Search other tests (LIS / RIS master)
          </span>
          <div className="relative flex items-center">
            <Search
              className="w-[18px] h-[18px] text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search lab panels, cultures, X-ray, CT, or ECG..."
              className="w-full min-h-[44px] pl-10 pr-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
          </div>
        </label>

        {/* Laboratory (LIS) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-light-on-surface flex items-center gap-1.5">
              <FlaskConical className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
              <span>Laboratory (LIS)</span>
            </span>
            <span className="text-[12px] text-light-on-surface-variant">Multi-select</span>
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Laboratory tests">
            {visibleLabs.length > 0 ? (
              visibleLabs.map(renderChip)
            ) : (
              <span className="text-[12px] text-light-on-surface-variant">
                No matching lab chips.
              </span>
            )}
          </div>
        </div>

        {/* Radiology & Cardiology (RIS) */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[14px] font-semibold text-light-on-surface flex items-center gap-1.5">
              <ScanLine className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
              <span>Radiology &amp; cardiology (RIS)</span>
            </span>
            <span className="text-[12px] text-light-on-surface-variant">Multi-select</span>
          </div>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Radiology and cardiology tests"
          >
            {visibleRadCard.length > 0 ? (
              visibleRadCard.map(renderChip)
            ) : (
              <span className="text-[12px] text-light-on-surface-variant">
                No matching imaging chips.
              </span>
            )}
          </div>
        </div>

        {/* Additional LIS/RIS Catalog search matches */}
        {extraMatches.length > 0 && (
          <div className="flex flex-col gap-2 pt-2 border-t border-light-outline-variant/50">
            <span className="text-[12px] font-semibold text-light-primary">
              Additional LIS / RIS catalog matches
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {extraMatches.map((test) => {
                const selected = isSelected(test.name);
                return (
                  <button
                    key={test.name}
                    type="button"
                    onClick={() => onToggleTest(test, patient.investigationPriority)}
                    className={`min-h-[40px] px-3 py-1.5 rounded-full border text-[12px] font-semibold inline-flex items-center gap-1 transition-colors ${
                      selected
                        ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-dashed border-light-primary/60 bg-light-surface-container-lowest text-light-primary hover:bg-light-secondary-container/40'
                    }`}
                  >
                    {selected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    <span>
                      {test.name} ({test.category})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Priority & Clinical Notes */}
        <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-4 pt-3 border-t border-light-outline-variant/60">
          <div className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-light-on-surface">Priority</span>
            <div
              role="radiogroup"
              aria-label="Investigation priority"
              className="grid grid-cols-3 gap-1.5"
            >
              {PRIORITIES.map((prio) => {
                const active = patient.investigationPriority === prio;
                return (
                  <button
                    key={prio}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => onUpdatePriority(prio)}
                    className={`min-h-[44px] px-2 rounded-lg border text-[12px] font-semibold transition-colors duration-150 ${
                      active
                        ? prio === 'STAT'
                          ? 'border-light-error bg-light-error-container text-light-on-error-container'
                          : prio === 'Urgent'
                            ? 'border-warning bg-warning-container text-on-warning-container'
                            : 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {prio}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex flex-col gap-1">
            <span className="text-[14px] font-semibold text-light-on-surface">
              Clinical notes <span className="text-light-error">*</span>
            </span>
            <input
              type="text"
              required
              value={patient.investigationClinicalNotes}
              onChange={(e) => onUpdateClinicalNotes(e.target.value)}
              placeholder="Indication for imaging or special lab handling..."
              className="w-full min-h-[44px] px-3 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-[14px] text-light-on-surface placeholder:text-light-on-surface-variant/60 focus:border-light-primary focus:ring-2 focus:ring-light-primary/20"
            />
            <span className="text-[12px] text-light-on-surface-variant">
              Required for radiology / imaging requests
            </span>
          </label>
        </div>
      </section>

      {/* Right Rail: Order Summary Panel */}
      <aside className="bg-light-surface-container-lowest/95 border border-light-outline-variant/80 rounded-md p-6 shadow-sm flex flex-col justify-between gap-4 lg:min-h-[540px]">
        <div className="flex flex-col gap-3">
          <header className="flex items-center justify-between pb-2.5 border-b border-light-outline-variant/60">
            <h2 className="font-headline text-[16px] font-semibold text-light-on-surface">
              Order summary ({patient.investigations.length})
            </h2>
            <span
              role="status"
              className="inline-flex items-center justify-center min-w-[24px] h-[24px] px-2 rounded-full bg-light-secondary-container text-light-on-secondary-container text-[12px] font-semibold tabular-nums"
            >
              {patient.investigations.length}
            </span>
          </header>

          {patient.investigations.length === 0 ? (
            <p className="text-[13px] text-light-on-surface-variant text-center py-8">
              Select laboratory or radiology tests on the left to queue investigation orders.
            </p>
          ) : (
            <ul
              className="flex flex-col gap-2 max-h-[360px] overflow-y-auto pr-0.5"
              aria-label="Queued investigation orders"
            >
              {patient.investigations.map((inv) => (
                <li
                  key={inv.id}
                  className="bg-light-surface-container-low/80 border border-light-outline-variant/70 rounded-lg p-3 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0 flex flex-col gap-0.5">
                    <span className="text-[14px] font-semibold text-light-on-surface truncate">
                      {inv.name}
                    </span>
                    <span className="font-mono text-[12px] text-light-on-surface-variant">
                      {inv.category} · {inv.priority}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveInvestigation(inv.id)}
                    aria-label={`Remove ${inv.name}`}
                    className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-lg text-light-on-surface-variant hover:bg-light-error-container hover:text-light-error shrink-0 transition-colors"
                  >
                    <Trash2 className="w-[17px] h-[17px]" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="pt-3 border-t border-light-outline-variant/60 flex flex-col gap-2">
          <button
            type="button"
            disabled={patient.investigations.length === 0}
            onClick={onSignInvestigations}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[14px] font-semibold shadow-sm hover:bg-light-primary-container transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <BadgeCheck className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>
              {patient.investigationsSigned &&
              patient.investigations.every((i) => i.signed)
                ? 'Sent to LIS & RIS'
                : 'Sign & Send Orders'}
            </span>
          </button>
          <button
            type="button"
            onClick={onSaveDraft}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant text-light-primary text-[14px] font-semibold hover:bg-light-secondary-container/50 transition-colors"
          >
            <Save className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Save Draft</span>
          </button>
        </footer>
      </aside>
    </main>
  );
}
