import React from 'react';
import { ArrowLeft, ArrowRight, Calendar, Gauge, Info } from 'lucide-react';

const YEARS = Array.from({ length: 23 }, (_, i) => String(2027 - i)); // 2027 down to 2005
const ODO_PRESETS = ['5,000 km', '12,000 km', '25,000 km', '40,000 km', '60,000+ km'];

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
  const canContinue = vehicleNumber.trim().length >= 4;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (canContinue) onContinue();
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
              value={vehicleNumber}
              onChange={(e) => onChange(e.target.value.toUpperCase())}
              placeholder="KA 01 AZ 0000"
              maxLength={15}
              className="w-full bg-transparent px-4 py-4 font-mono text-2xl font-black uppercase tracking-[0.14em] text-ink placeholder:text-slate-300 focus:outline-none dark:text-white dark:placeholder:text-neutral-700 sm:text-3xl"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={!canContinue}
          className="btn-genie inline-flex w-full items-center justify-center gap-2 py-3.5 text-sm font-bold disabled:opacity-50"
        >
          Continue <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
};

/**
 * Step B: Aesthetic Manufacturing Year Grid (Bike-themed cards)
 */
export const BikeYearStep: React.FC<{
  brandName: string;
  modelName: string;
  selectedYear: string;
  onSelect: (year: string) => void;
  onBack: () => void;
}> = ({ brandName, modelName, selectedYear, onSelect, onBack }) => {
  return (
    <div className="mx-auto max-w-2xl animate-fade-in">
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

        <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5">
          {YEARS.map((y) => {
            const active = selectedYear === y;
            return (
              <button
                key={y}
                type="button"
                onClick={() => onSelect(y)}
                className={`group relative flex flex-col items-center justify-center rounded-2xl border px-3 py-3.5 text-center transition-all duration-150 hover:-translate-y-0.5 ${
                  active
                    ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm ring-2 ring-amber-400/40 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-200'
                    : 'border-slate-200 bg-white text-ink hover:border-amber-400/70 hover:bg-amber-50/40 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white dark:hover:border-amber-400/50'
                }`}
              >
                <Calendar
                  className={`mb-1 h-4 w-4 ${
                    active ? 'text-amber-600 dark:text-amber-300' : 'text-slate-400 group-hover:text-amber-500 dark:text-neutral-500'
                  }`}
                />
                <span className="text-base font-extrabold tracking-tight">{y}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => onSelect('Before 2005')}
            className={`group relative col-span-3 flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-center transition-all duration-150 hover:-translate-y-0.5 sm:col-span-2 ${
              selectedYear === 'Before 2005'
                ? 'border-amber-500 bg-amber-50 text-amber-950 ring-2 ring-amber-400/40 dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-200'
                : 'border-slate-200 bg-white text-slate-700 hover:border-amber-400/70 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300'
            }`}
          >
            <span className="text-xs font-bold">Before 2005</span>
          </button>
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
              autoFocus
              value={kilometersDriven}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Enter kilometers (e.g. 18500)"
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-amber-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white"
            />
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {ODO_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChange(preset)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  kilometersDriven === preset
                    ? 'border-amber-500 bg-amber-100 text-amber-900 dark:border-amber-400 dark:bg-amber-400/20 dark:text-amber-200'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-amber-300 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400'
                }`}
              >
                {preset}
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
