import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  CheckCircle2,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Store,
  User,
  ArrowRight,
} from 'lucide-react';
import { apiClient } from '../../api/client';

export const VendorRegistrationPage: React.FC = () => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('Tamil Nadu');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<any | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError('Please enter your full name or store name.');
    const digits = phone.replace(/\D/g, '').slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) {
      return setError('Please enter a valid 10-digit mobile number.');
    }
    if (!address.trim()) return setError('Please enter your complete address.');
    if (!city.trim()) return setError('Please enter your city.');
    if (!district.trim()) return setError('Please enter your district.');
    if (!state.trim()) return setError('Please enter your state.');

    setSubmitting(true);
    try {
      const res = await apiClient.post('/vendors/register', {
        name: name.trim(),
        phone: digits,
        address: address.trim(),
        city: city.trim(),
        district: district.trim(),
        state: state.trim(),
        notes: notes.trim() || undefined,
      });
      setSubmitted(res.data?.data || { name: name.trim(), phone: digits });
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          'Could not submit your registration. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12 sm:py-16">
        <div className="surface p-6 sm:p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="text-2xl font-extrabold text-ink dark:text-white">
            Registration Received!
          </h1>
          <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
            Thank you, <strong>{submitted.name}</strong>. Our Vendor &amp; Franchise onboarding team will contact you on{' '}
            <strong className="font-mono">+91 {submitted.phone}</strong> shortly.
          </p>
          <div className="pt-3 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => {
                setSubmitted(null);
                setName('');
                setPhone('');
                setAddress('');
                setCity('');
                setDistrict('');
                setNotes('');
              }}
              className="btn-ghost"
            >
              Submit another registration
            </button>
            <Link to="/" className="btn-genie">
              Back to Home <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: Overview */}
        <div className="lg:col-span-5 space-y-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-800 dark:bg-amber-400/15 dark:text-amber-300">
            <Store className="h-3.5 w-3.5" /> Partner with Genie
          </span>
          <h1 className="text-3xl font-black tracking-tight text-ink dark:text-white sm:text-4xl">
            Vendor &amp; Franchise Registration
          </h1>
          <p className="text-sm text-slate-600 dark:text-neutral-300 leading-relaxed">
            Join Genie&apos;s Tamil Nadu buyback &amp; certified device network. Register your shop or franchise interest below and our operations team will reach out to onboard you.
          </p>

          <div className="surface p-5 space-y-3.5 text-sm">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-ink dark:text-white">Verified Local Demand</p>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Receive pre-evaluated buyback leads and doorstep collection allocations in your district.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-ink dark:text-white">Dedicated Admin Support</p>
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Direct onboarding, transparent pricing rules, and partner app access.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Registration Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 surface p-6 sm:p-7 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-ink dark:text-white">Register your details</h2>
            <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
              All location and contact fields are required so our team can reach you.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
              Full Name / Shop Name *
            </label>
            <div className="relative">
              <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. R. Gokulnath / Sri Murugan Mobiles"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
              Mobile Number *
            </label>
            <div className="relative">
              <Phone className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                inputMode="numeric"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
              Full Address *
            </label>
            <div className="relative">
              <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-3.5" />
              <textarea
                required
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Door no., Street, Area / Landmark"
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3.5 py-2.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                City *
              </label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Coimbatore"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                District *
              </label>
              <input
                type="text"
                required
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                placeholder="e.g. Coimbatore"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
                State *
              </label>
              <input
                type="text"
                required
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="e.g. Tamil Nadu"
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1.5">
              Additional Notes (Optional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Existing shop experience, preferred inquiry type (Vendor / Franchise)"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-ink outline-none focus:border-amber-400 focus:ring-4 focus:ring-amber-300/25 dark:border-neutral-800 dark:bg-neutral-950 dark:text-white"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300">
              {error}
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-genie w-full !py-3.5 !text-sm">
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
              </>
            ) : (
              <>
                Submit Vendor / Franchise Registration <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
