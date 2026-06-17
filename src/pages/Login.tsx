import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { PiggyBank, ArrowRight } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { firebaseEnabled, sendFirebaseOtp } from '../lib/firebase';
import { ErrorNote, RecordKeepingNote } from '../components/ui';

export default function Login() {
  const { user } = useAuth();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Already signed in? Skip login entirely.
  if (user) return <Navigate to="/groups" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (firebaseEnabled) {
        // Real SMS via Firebase phone auth (invisible reCAPTCHA).
        await sendFirebaseOtp(phone, 'recaptcha-container');
        navigate('/login/verify', { state: { phone, firebase: true } });
      } else {
        const { data } = await api.post('/auth/otp/request', { phone });
        navigate('/login/verify', { state: { phone, devCode: data.devCode } });
      }
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50/60 via-gray-50 to-gray-50 px-4 py-10">
      <div className="w-full max-w-md space-y-6 page-enter">
        <div className="flex flex-col items-center text-center">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <PiggyBank className="h-8 w-8" />
          </span>
          <h1 className="text-3xl font-bold text-gray-900">Chilimba<span className="text-brand-600"> Digital</span></h1>
          <p className="mt-2 text-sm text-gray-500">Record-keeping for rotating savings groups</p>
        </div>
        <form onSubmit={submit} className="card space-y-4">
          <h2 className="text-lg font-semibold">Sign in or sign up</h2>
          <p className="text-sm text-gray-500">Enter your phone number — we'll send a one-time code.</p>
          <div>
            <label className="label">Phone number</label>
            <input
              className="input"
              placeholder="+260971000001"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
            />
          </div>
          <ErrorNote message={error} />
          <button className="btn-primary w-full" disabled={loading}>
            {loading ? 'Sending…' : 'Send code'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
          <div id="recaptcha-container" />
        </form>
        <RecordKeepingNote />
      </div>
    </div>
  );
}
