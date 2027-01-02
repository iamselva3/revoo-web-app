import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Gauge, Info } from 'lucide-react';

const ERA_GROUPS: Array<{ id: string; label: string; years: string[] }> = [
  { id: 'recent', label: '2021 – 2027', years: ['2027', '2026', '2025', '2024', '2023', '2022', '2021'] },
  { id: 'mid', label: '2014 – 2020', years: ['2020', '2019', '2018', '2017', '2016', '2015', '2014'] },
  { id: 'older', label: '2013 & Older', years: ['2013', '2012', '2011', '2010', '2009', '2008', '2007', '2006', '2005', 'Before 2005'] },
];

const ODO_PRESETS = [
  { label: '5,000 km', value: '5000' },
  { label: '12,000 km', value: '12000' },
  { label: '25,000 km', value: '25000' },
  { label: '40,000 km', value: '40000' },
  { label: '60,000+ km', value: '60000' },
];

const PLATE_REGEX = /^[A-Z]{2}\s\d{2}\s[A-Z]{1,2}\s\d{4}$/;

const INDIAN_STATE_CODES = new Set([
  'AN', 'AP', 'AR', 'AS', 'BR', 'CG', 'CH', 'DD', 'DL', 'DN',
  'GA', 'GJ', 'HP', 'HR', 'JH', 'JK', 'KA', 'KL', 'LA', 'LD',
  'MH', 'ML', 'MN', 'MP', 'MZ', 'NL', 'OD', 'OR', 'PB', 'PY',
  'RJ', 'SK', 'TG', 'TN', 'TR', 'TS', 'UA', 'UK', 'UP', 'WB',
]);

/**
 * Enforces Indian number plate structure:
 * 2 letters + 2 numbers + 1 or 2 letters + 4 numbers (e.g. TN 85 S 1234 or TN 01 AZ 0000).
 */
function formatIndianPlate(raw: string, addTrailingSpace = false): string {
  const upper = raw.toUpperCase();
  const clean = upper.replace(/[^A-Z0-9]/g, '');

  let state = '';
  let rto = '';
  let series = '';
  let num = '';

  for (const ch of clean) {
    if (state.length < 2) {
      if (/[A-Z]/.test(ch)) state += ch;
    } else if (rto.length < 2) {
      if (/[0-9]/.test(ch)) rto += ch;
    } else if (series.length < 2 && num.length === 0) {
      if (/[A-Z]/.test(ch)) series += ch;
      else if (series.length >= 1 && /[0-9]/.test(ch)) num += ch;
    } else if (num.length < 4) {
      if (/[0-9]/.test(ch)) num += ch;
    }
  }

  const parts = [state, rto, series, num].filter(Boolean);
  let res = parts.join(' ');
  const userTypedSpaceAfterSingleSeries = addTrailingSpace && series.length === 1 && num.length === 0 && upper.endsWith(' ');
  if (
    addTrailingSpace &&
    num.length === 0 &&
    ((state.length === 2 && rto.length === 0) ||
      (rto.length === 2 && series.length === 0) ||
      series.length === 2 ||
      userTypedSpaceAfterSingleSeries)
  ) {
    res += ' ';
  }
  return res;
}

/**
 * Step A: Indian Number Plate Registration Input
 */
export const BikeRegStep: React.FC<{
  brandName: string;
  modelName: string;
  vehicleNumber: string;
  onChange: (val: string) => void;
  onBack: () => void;
  onContinue: () => void;
}> = ({ brandName, modelName, vehicleNumber, onChange, onBack, onContinue }) => {
  const formatted = vehicleNumber;
  const stateCode = formatted.replace(/[^A-Z]/g, '').slice(0, 2);
  const invalidState = stateCode.length === 2 && !INDIAN_STATE_CODES.has(stateCode);
  const isValid = !invalidState && PLATE_REGEX.test(formatIndianPlate(vehicleNumber, false));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const canonical = formatIndianPlate(vehicleNumber, false);
    if (!invalidState && PLATE_REGEX.test(canonical)) {
      if (canonical !== vehicleNumber) onChange(canonical);
      onContinue();
    }
  };

  return (
    <div className="mx-auto max-w-xl animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Change Model ({brandName} {modelName})
      </button>

      <form onSubmit={handleSubmit} className="surface p-6 sm:p-8 space-y-6">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
            Step 1 of 3 · {brandName} {modelName}
          </span>
          <h2 className="mt-3 text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
            Enter Registration Number
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            Enter your bike&apos;s number plate to pre-fill your vehicle details.
          </p>
        </div>

        {/* Indian Number Plate Frame */}
        <div className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white shadow-sm dark:border-neutral-300 dark:bg-neutral-950">
          <div className="flex items-stretch">
            <div className="flex w-14 shrink-0 flex-col items-center justify-center border-r border-slate-300 bg-slate-50 py-3 dark:border-neutral-700 dark:bg-neutral-900">
              <div className="h-3.5 w-3.5 rounded-sm bg-slate-300 dark:bg-neutral-700" />
              <span className="mt-1.5 text-[11px] font-extrabold tracking-wider text-blue-700 dark:text-blue-400">
                IND
              </span>
            </div>
            <input
              type="text"
              autoFocus
              value={formatted}
              onChange={(e) => {
                const raw = e.target.value;
                const isDeleting = raw.length < formatted.length;
                onChange(formatIndianPlate(raw, !isDeleting));
              }}
              placeholder="TN 01 AZ 0000"
              maxLength={13}
              className="w-full bg-transparent px-4 py-4 font-mono text-2xl font-black uppercase tracking-[0.14em] text-ink placeholder:text-slate-300 focus:outline-none dark:text-white dark:placeholder:text-neutral-700 sm:text-3xl"
            />
          </div>
        </div>

        {invalidState && (
          <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
            &ldquo;{stateCode}&rdquo; is not a valid Indian state/UT registration code (e.g. TN, KA, KL, MH, DL).
          </p>
        )}

        <button
          type="submit"
          disabled={!isValid}
          className="btn-genie inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-50"
        >
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

/**
 * Step B: Aesthetic & User-Friendly Manufacturing Year Picker (Era tabs + clean pills)
 */
export const BikeYearStep: React.FC<{
  brandName: string;
  modelName: string;
  selectedYear: string;
  onSelect: (year: string) => void;
  onBack: () => void;
}> = ({ brandName, modelName, selectedYear, onSelect, onBack }) => {
  const initialEra =
    ERA_GROUPS.find((g) => g.years.includes(selectedYear))?.id || 'recent';
  const [era, setEra] = useState<string>(initialEra);
  const currentGroup = ERA_GROUPS.find((g) => g.id === era) || ERA_GROUPS[0];

  const ageLabel = (y: string) => {
    if (y === 'Before 2005') return '22+ yrs';
    const diff = 2027 - Number(y);
    if (diff <= 0) return 'Brand new';
    if (diff === 1) return '1 yr old';
    return `${diff} yrs old`;
  };

  return (
    <div className="mx-auto max-w-xl animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Registration Number
      </button>

      <div className="surface p-6 sm:p-8 space-y-5">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
            Step 2 of 3 · {brandName} {modelName}
          </span>
          <h2 className="mt-3 text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
            Select Year of Manufacturing
          </h2>
          <div className="mt-2.5 flex items-center gap-2 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-medium text-slate-600 dark:bg-neutral-900 dark:text-neutral-300">
            <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>Check this in RC, this isn&apos;t Purchase Year</span>
          </div>
        </div>

        {/* Segmented Era Selector */}
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5 dark:bg-neutral-900">
          {ERA_GROUPS.map((g) => {
            const active = g.id === era;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setEra(g.id)}
                className={`rounded-xl px-2 py-2 text-xs font-bold transition-all ${
                  active
                    ? 'bg-white text-ink shadow-sm dark:bg-neutral-800 dark:text-white'
                    : 'text-slate-500 hover:text-ink dark:text-neutral-400 dark:hover:text-white'
                }`}
              >
                {g.label}
              </button>
            );
          })}
        </div>

        {/* Clean, airy year pills */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {currentGroup.years.map((y) => {
            const active = selectedYear === y;
            return (
              <button
                key={y}
                type="button"
                onClick={() => onSelect(y)}
                className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm ring-2 ring-amber-400/40 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-200'
                    : 'border-slate-200 bg-white text-ink hover:border-amber-400/70 hover:bg-amber-50/40 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-amber-400/50'
                }`}
              >
                <span className="text-base font-extrabold tracking-tight">{y}</span>
                <span
                  className={`text-[11px] font-semibold ${
                    active ? 'text-amber-700 dark:text-amber-300' : 'text-slate-400 dark:text-neutral-500'
                  }`}
                >
                  {ageLabel(y)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/**
 * Step C: Digital Odometer Cluster Input
 */
export const BikeOdometerStep: React.FC<{
  brandName: string;
  modelName: string;
  kilometersDriven: string;
  onChange: (val: string) => void;
  onBack: () => void;
  onContinue: () => void;
}> = ({ brandName, modelName, kilometersDriven, onChange, onBack, onContinue }) => {
  const digitsOnly = kilometersDriven.replace(/\D/g, '').slice(0, 6);
  const padded = digitsOnly.padStart(6, '0').split('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kilometersDriven.trim()) return;
    onContinue();
  };

  return (
    <div className="mx-auto max-w-xl animate-fade-in">
      <button
        type="button"
        onClick={onBack}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-ink dark:text-neutral-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Manufacturing Year
      </button>

      <form onSubmit={handleSubmit} className="surface p-6 sm:p-8 space-y-6">
        <div>
          <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
            Step 3 of 3 · {brandName} {modelName}
          </span>
          <h2 className="mt-3 text-xl font-extrabold text-ink dark:text-white sm:text-2xl">
            What&apos;s the odometer reading
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-neutral-400">
            How many KMs has your vehicle been ridden for
          </p>
        </div>

        {/* Digital Odometer Cluster Readout */}
        <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 p-5 dark:border-neutral-800 dark:bg-neutral-950">
          <div className="flex items-center justify-center gap-1.5 sm:gap-2">
            {padded.map((ch, idx) => {
              const isLeadingZero = idx < 6 - digitsOnly.length;
              return (
                <div
                  key={idx}
                  className={`flex h-12 w-9 items-center justify-center rounded-lg border font-mono text-2xl font-black sm:h-14 sm:w-11 sm:text-3xl ${
                    isLeadingZero
                      ? 'border-slate-200 bg-white/70 text-slate-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-700'
                      : 'border-amber-400/70 bg-white text-ink shadow-sm dark:border-amber-400/50 dark:bg-neutral-900 dark:text-amber-300'
                  }`}
                >
                  {ch}
                </div>
              );
            })}
            <span className="ml-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
              KM
            </span>
          </div>

          <div className="relative mt-4">
            <Gauge className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoFocus
              value={digitsOnly}
              onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="Enter kilometers (e.g. 18500)"
              maxLength={6}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {ODO_PRESETS.map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => onChange(preset.value)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  digitsOnly === preset.value
                    ? 'border-amber-500 bg-amber-100 text-amber-900 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!kilometersDriven.trim()}
          className="btn-genie inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-50"
        >
          Start Condition Check <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};
