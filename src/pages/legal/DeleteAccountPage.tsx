import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Loader2, Mail, ShieldAlert, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useUserLocation } from '../../context/LocationContext';
import { authApi } from '../../api/auth';
import { SUPPORT_EMAIL } from './LegalLayout';

export const DeleteAccountPage: React.FC = () => {
  const { user, openAuthModal, logout } = useAuth();
  const { clearLocation } = useUserLocation();
  const [confirmText, setConfirmText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleted, setDeleted] = useState(false);

  const handleDelete = async () => {
    if (confirmText.trim().toUpperCase() !== 'DELETE') return;
    setLoading(true);
    setError(null);
    try {
      await authApi.deleteAccount();
      clearLocation();
      logout();
      setDeleted(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Could not delete your account right now. Please try again or email support.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs dark:border-neutral-800 dark:bg-neutral-900 sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-ink dark:text-white sm:text-2xl">Delete Genie Account</h1>
            <p className="text-xs text-slate-500 dark:text-neutral-400">Request permanent deletion of your Genie account &amp; personal data</p>
          </div>
        </div>

        <div className="mt-6 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
          <p className="font-semibold text-ink dark:text-white">What happens when you delete your account:</p>
          <ul className="list-disc space-y-1.5 pl-4">
            <li>Your account, sign-in sessions, and saved location on this browser are removed.</li>
            <li>Any pending, uncollected doorstep pickup requests are automatically cancelled.</li>
            <li>We keep limited information to complete payouts, returns or deliveries, or where needed for accounting, legal obligations or disputes. Remaining evidence is reviewed for deletion.</li>
          </ul>
        </div>

        {deleted ? (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
            <div className="flex items-center gap-2 font-bold">
              <CheckCircle2 className="h-5 w-5 shrink-0" /> Your Genie account has been deleted.
            </div>
            <p className="mt-1 text-xs">
              You have been signed out. The retention exceptions described above may still apply.{' '}
              <Link to="/" className="font-semibold underline">
                Return to Home
              </Link>
            </p>
          </div>
        ) : user ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
              Signed in as <strong>{user.email || user.phone}</strong>. Type <strong>DELETE</strong> below to confirm permanent deletion.
            </div>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder='Type "DELETE" to confirm'
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-rose-500/30 dark:border-neutral-700 dark:bg-neutral-950 dark:text-white"
            />
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {error}
              </div>
            )}
            <button
              type="button"
              disabled={loading || confirmText.trim().toUpperCase() !== 'DELETE'}
              onClick={handleDelete}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
              {loading ? 'Deleting account…' : 'Permanently Delete My Account'}
            </button>
          </div>
        ) : (
          <div className="mt-6 space-y-4">
            <p className="text-xs text-slate-600 dark:text-neutral-300">
              Sign in with the Google account or email you used on Genie to delete your account immediately, or email our support team from your registered address.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-white hover:opacity-90 dark:bg-amber-400 dark:text-black"
              >
                Sign in to Delete Account
              </button>
              <a
                href={`mailto:${SUPPORT_EMAIL}?subject=Genie%20Account%20Deletion%20Request`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-300 px-5 py-3 text-sm font-bold text-ink hover:bg-slate-50 dark:border-neutral-700 dark:text-white dark:hover:bg-neutral-800"
              >
                <Mail className="h-4 w-4" /> Email Support
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
