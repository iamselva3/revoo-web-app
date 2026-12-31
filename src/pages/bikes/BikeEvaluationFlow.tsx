import React, { useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronRight, X } from 'lucide-react';
import { BikeArtKind, BikeConditionArt } from '../../components/sell/CategoryConditionArt';
import { OptionCard } from '../sell/components/shared';

export type BikeEvalTabId = 'overall' | 'body' | 'faults';

export interface BikeConditionAnswers {
  runsSmoothly: boolean | null;
  engineOpenedBefore: boolean | null;
  hasActiveWarranty: boolean | null;
  tyresCondition: string | null;
  bodyCondition: string | null;
  lightsCondition: string | null;
  faults: Record<string, boolean>;
}

export const emptyBikeAnswers = (): BikeConditionAnswers => ({
  runsSmoothly: null,
  engineOpenedBefore: null,
  hasActiveWarranty: null,
  tyresCondition: null,
  bodyCondition: null,
  lightsCondition: null,
  faults: {},
});

const BIKE_TABS: Array<{ id: BikeEvalTabId; label: string }> = [
  { id: 'overall', label: 'Overall condition' },
  { id: 'body', label: 'Tyres, Body & Lights' },
  { id: 'faults', label: 'Mechanical & Electrical' },
];

const BIKE_SCREENING: Array<{
  key: 'runsSmoothly' | 'engineOpenedBefore' | 'hasActiveWarranty';
  question: string;
  helper: string;
}> = [
  {
    key: 'runsSmoothly',
    question: 'Does the bike start and run smoothly?',
    helper: 'Engine starts normally (self/kick) and rides without stalling.',
  },
  {
    key: 'engineOpenedBefore',
    question: 'Has the engine ever been opened or rebuilt?',
    helper: 'Major engine repair, bore/piston work, or gearbox overhaul.',
  },
  {
    key: 'hasActiveWarranty',
    question: 'Is the bike still under manufacturer or extended warranty?',
    helper: 'Active brand warranty helps fetch a higher valuation.',
  },
];

interface BikeOption {
  id: string;
  label: string;
  hint: string;
  art: BikeArtKind;
}

const BIKE_PHYSICAL_SECTIONS: Array<{
  key: 'tyresCondition' | 'bodyCondition' | 'lightsCondition';
  title: string;
  subtitle: string;
  options: BikeOption[];
}> = [
  {
    key: 'tyresCondition',
    title: 'Tyres condition',
    subtitle: 'Check front and rear tyre tread depth and sidewall condition.',
    options: [
      { id: 'GOOD_TREAD', label: 'Good tread (70%+)', hint: 'Deep grip on both tyres', art: 'tyre-good' },
      { id: 'AVERAGE_TREAD', label: 'Average tread (40–70%)', hint: 'Normal wear, usable', art: 'tyre-average' },
      { id: 'WORN_OUT', label: 'Worn out (< 40%)', hint: 'Needs tyre replacement soon', art: 'tyre-worn' },
    ],
  },
  {
    key: 'bodyCondition',
    title: 'Body, tank & paint condition',
    subtitle: 'Check fuel tank, side panels, mudguards, and frame.',
    options: [
      { id: 'CLEAN', label: 'Clean / No dents', hint: 'Original paint, well maintained', art: 'body-clean' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scratches', hint: 'Light daily-use scuffs', art: 'body-scratches' },
      { id: 'DENTS_MAJOR', label: 'Dents / Major scratches', hint: 'Visible tank or panel dents', art: 'body-dents' },
      { id: 'ACCIDENT_DAMAGE', label: 'Broken panels / Bent frame', hint: 'Cracked fairing or accident mark', art: 'body-accident' },
    ],
  },
  {
    key: 'lightsCondition',
    title: 'Headlight, tail lamp & indicators',
    subtitle: 'Check headlight beam, brake light, and all 4 indicators.',
    options: [
      { id: 'ALL_WORKING', label: 'All lights working', hint: 'Headlight, tail & indicators OK', art: 'lights-ok' },
      { id: 'PARTIAL_ISSUE', label: 'Dim / 1 light not working', hint: 'Bulb or indicator issue', art: 'lights-partial' },
      { id: 'HEADLIGHT_DAMAGED', label: 'Headlight / assembly broken', hint: 'Needs headlight unit replacement', art: 'lights-broken' },
    ],
  },
];

export const BIKE_FAULTS: Array<{ key: string; label: string; art: BikeArtKind }> = [
  { key: 'engineProblem', label: 'Engine problem (smoke, knocking, oil leak)', art: 'engine' },
  { key: 'batterySelfStart', label: 'Battery weak / Self-start not working', art: 'battery' },
  { key: 'brakesWorn', label: 'Brakes / Disc pad worn or noisy', art: 'brakes' },
  { key: 'chainSprocket', label: 'Chain & sprocket worn / noisy', art: 'chain' },
  { key: 'suspensionLeak', label: 'Front fork / Suspension oil leak', art: 'suspension' },
  { key: 'clutchGearbox', label: 'Clutch slip / Hard gear shifting', art: 'clutch' },
  { key: 'speedometerIssue', label: 'Speedometer / Digital cluster not working', art: 'speedometer' },
  { key: 'hornSwitches', label: 'Horn / Handlebar switches not working', art: 'horn' },
  { key: 'spareKeyMissing', label: 'Spare key missing', art: 'key' },
];

export function buildBikeConditionSummary(a: BikeConditionAnswers): Array<{ title: string; items: string[] }> {
  const groups: Array<{ title: string; items: string[] }> = [];
  const overall = BIKE_SCREENING.map((q) => {
    const val = a[q.key];
    return val === null ? null : `${val ? 'Yes' : 'No'} — ${q.question}`;
  }).filter(Boolean) as string[];
  if (overall.length) groups.push({ title: 'Overall condition', items: overall });

  const body = BIKE_PHYSICAL_SECTIONS.map((s) => {
    const opt = s.options.find((o) => o.id === a[s.key]);
    return opt ? `${s.title}: ${opt.label}` : null;
  }).filter(Boolean) as string[];
  if (body.length) groups.push({ title: 'Tyres, Body & Lights', items: body });

  const faults = BIKE_FAULTS.filter((f) => a.faults[f.key]).map((f) => f.label);
  if (faults.length) groups.push({ title: 'Reported faults', items: faults });

  return groups;
}

export function formatBikeConditionText(a: BikeConditionAnswers): string {
  const groups = buildBikeConditionSummary(a);
  if (groups.length === 0) return '';
  return groups.map((g) => `[${g.title}]\n- ${g.items.join('\n- ')}`).join('\n\n');
}

const YesNo: React.FC<{ value: boolean | null; onChange: (v: boolean) => void }> = ({ value, onChange }) => (
  <div className="grid grid-cols-2 gap-3">
    {[true, false].map((v) => (
      <button
        key={String(v)}
        type="button"
        onClick={() => onChange(v)}
        aria-pressed={value === v}
        className={`chip h-12 ${value === v ? 'chip-selected' : ''}`}
      >
        {v ? <Check className="h-4 w-4" strokeWidth={2.6} /> : <X className="h-4 w-4" strokeWidth={2.6} />}
        {v ? 'Yes' : 'No'}
      </button>
    ))}
  </div>
);

function isBikeTabComplete(tab: BikeEvalTabId, a: BikeConditionAnswers): boolean {
  if (tab === 'overall') {
    return a.runsSmoothly !== null && a.engineOpenedBefore !== null && a.hasActiveWarranty !== null;
  }
  if (tab === 'body') {
    return a.tyresCondition !== null && a.bodyCondition !== null && a.lightsCondition !== null;
  }
  return true;
}

export const BikeEvaluationFlow: React.FC<{
  brandName: string;
  modelName: string;
  answers: BikeConditionAnswers;
  onChange: (next: BikeConditionAnswers) => void;
  onBack: () => void;
  onContinue: () => void;
}> = ({ brandName, modelName, answers, onChange, onBack, onContinue }) => {
  const [active, setActive] = useState<BikeEvalTabId>('overall');
  const [summaryOpen, setSummaryOpen] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const activeIndex = BIKE_TABS.findIndex((t) => t.id === active);
  const isLast = activeIndex === BIKE_TABS.length - 1;
  const canContinue = isBikeTabComplete(active, answers);
  const progress = useMemo(() => {
    const done = BIKE_TABS.filter((t) => isBikeTabComplete(t.id, answers)).length;
    return Math.round(((done + (canContinue ? 0 : 0.35)) / BIKE_TABS.length) * 100);
  }, [answers, canContinue]);

  const groups = useMemo(() => buildBikeConditionSummary(answers), [answers]);

  const goTo = (tab: BikeEvalTabId) => {
    setActive(tab);
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const next = () => {
    if (!canContinue) return;
    if (isLast) onContinue();
    else goTo(BIKE_TABS[activeIndex + 1].id);
  };

  const prev = () => {
    if (activeIndex <= 0) onBack();
    else goTo(BIKE_TABS[activeIndex - 1].id);
  };

  return (
    <div ref={topRef} className="scroll-mt-28 animate-fade-in">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="min-w-0">
          <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
            <nav className="flex min-w-max items-center gap-1 border-b border-slate-200 dark:border-neutral-800" aria-label="Bike evaluation steps">
              {BIKE_TABS.map((t, i) => {
                const isActive = active === t.id;
                const reachable = i <= activeIndex || BIKE_TABS.slice(0, i).every((p) => isBikeTabComplete(p.id, answers));
                return (
                  <React.Fragment key={t.id}>
                    {i > 0 && <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 dark:text-neutral-700" aria-hidden="true" />}
                    <button
                      type="button"
                      disabled={!reachable}
                      onClick={() => goTo(t.id)}
                      className={`relative whitespace-nowrap px-2 py-3.5 text-[15px] transition-colors sm:px-3 sm:text-base ${
                        isActive
                          ? 'font-semibold text-ink dark:text-white'
                          : reachable
                            ? 'text-slate-500 hover:text-ink dark:text-neutral-400 dark:hover:text-white'
                            : 'cursor-not-allowed text-slate-400 dark:text-neutral-600'
                      }`}
                    >
                      {t.label}
                      {isActive && <span className="absolute inset-x-1 -bottom-px h-[3px] rounded-full bg-amber-400" />}
                    </button>
                  </React.Fragment>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-neutral-900" aria-hidden="true">
            <div className="h-full rounded-full bg-gradient-to-r from-amber-300 to-amber-500 transition-all duration-500" style={{ width: `${Math.max(8, progress)}%` }} />
          </div>

          <div className="mt-6 space-y-8">
            {active === 'overall' && (
              <div className="space-y-4">
                <div>
                  <h2 className="text-lg font-semibold text-ink dark:text-white sm:text-xl">Tell us about your bike</h2>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-neutral-400">
                    Answer a few quick questions about your {brandName} {modelName}.
                  </p>
                </div>
                {BIKE_SCREENING.map((q, idx) => (
                  <div key={q.key} className="surface p-5 sm:p-6">
                    <p className="text-[15px] font-semibold text-ink dark:text-white">
                      {idx + 1}. {q.question}
                    </p>
                    <p className="mb-4 mt-1 text-sm text-slate-500 dark:text-neutral-400">{q.helper}</p>
                    <YesNo value={answers[q.key]} onChange={(v) => onChange({ ...answers, [q.key]: v })} />
                  </div>
                ))}
              </div>
            )}

            {active === 'body' &&
              BIKE_PHYSICAL_SECTIONS.map((section) => (
                <div key={section.key}>
                  <div className="mb-4">
                    <h2 className="text-lg font-semibold text-ink dark:text-white sm:text-xl">{section.title}</h2>
                    <p className="mt-0.5 text-sm text-slate-500 dark:text-neutral-400">{section.subtitle}</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
                    {section.options.map((opt) => (
                      <OptionCard
                        key={opt.id}
                        selected={answers[section.key] === opt.id}
                        onClick={() => onChange({ ...answers, [section.key]: opt.id })}
                        art={<BikeConditionArt kind={opt.art} className="h-full w-auto" />}
                        label={opt.label}
                        hint={opt.hint}
                      />
                    ))}
                  </div>
                </div>
              ))}

            {active === 'faults' && (
              <div>
                <div className="mb-4">
                  <h2 className="text-lg font-semibold text-ink dark:text-white sm:text-xl">
                    Select any mechanical or electrical faults
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500 dark:text-neutral-400">
                    Skip this if everything on your bike works fine.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4">
                  {BIKE_FAULTS.map((f) => (
                    <OptionCard
                      key={f.key}
                      multi
                      selected={Boolean(answers.faults[f.key])}
                      onClick={() =>
                        onChange({
                          ...answers,
                          faults: { ...answers.faults, [f.key]: !answers.faults[f.key] },
                        })
                      }
                      art={<BikeConditionArt kind={f.art} className="h-full w-auto" />}
                      label={f.label}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 flex items-center gap-3">
            <button type="button" onClick={prev} className="btn-ghost !px-4 sm:!px-5">
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </button>
            <button type="button" onClick={next} disabled={!canContinue} className="btn-genie flex-1 lg:flex-none lg:min-w-[240px]">
              {isLast ? 'Continue to Bike Details' : 'Continue'} <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile collapsible summary */}
          <div className="mt-4 lg:hidden">
            <button
              type="button"
              onClick={() => setSummaryOpen((o) => !o)}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 dark:border-neutral-800 dark:text-neutral-300"
            >
              <span>{brandName} {modelName} · Condition summary</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${summaryOpen ? 'rotate-180' : ''}`} />
            </button>
            {summaryOpen && groups.length > 0 && (
              <div className="mt-2 surface p-4 space-y-3">
                {groups.map((g) => (
                  <div key={g.title}>
                    <p className="text-xs font-semibold text-slate-700 dark:text-neutral-200">{g.title}</p>
                    <ul className="mt-1 list-disc pl-4 text-xs text-slate-500 dark:text-neutral-400 space-y-1">
                      {g.items.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Desktop summary */}
        <aside className="hidden lg:block">
          <div className="surface sticky top-28 p-6">
            <p className="text-sm font-semibold text-amber-700 dark:text-amber-300">Bike evaluation</p>
            <h3 className="mt-1 text-xl font-semibold text-ink dark:text-white">
              {brandName} {modelName}
            </h3>
            {groups.length === 0 ? (
              <p className="mt-4 text-sm text-slate-400 dark:text-neutral-500">Your answers will appear here.</p>
            ) : (
              <div className="mt-5 space-y-4">
                {groups.map((g) => (
                  <div key={g.title}>
                    <p className="text-sm font-semibold text-slate-700 dark:text-neutral-200">{g.title} :</p>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-600 dark:text-neutral-400">
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};
