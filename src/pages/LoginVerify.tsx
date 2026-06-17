import { useState } from 'react';
import { useLocation, useNavigate, Navigate } from 'react-router-dom';
import { api, apiErrorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { confirmFirebaseOtp } from '../lib/firebase';
import { ErrorNote } from '../components/ui';

export default function LoginVerify() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setSession, user } = useAuth();
  const state = (location.state as { phone?: string; devCode?: string; firebase?: boolean }) || {};
  const [code, setCode] = useState(state.devCode || '');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/groups" replace />;
  if (!state.phone) return <Navigate to="/login" replace />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      let data;
      if (state.firebase) {
        // Confirm the real SMS code with Firebase, then exchange the ID token
        // for our app session.
        const idToken = await confirmFirebaseOtp(code);
        ({ data } = await api.post('/auth/firebase/verify', { idToken, name: name || undefined }));
      } else {
        ({ data } = await api.post('/auth/otp/verify', {
          phone: state.phone,
          code,
          name: name || undefined,
        }));
      }
      setSession(data.accessToken, data.refreshToken, data.user);
      navigate('/groups', { replace: true });
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-brand-50/60 via-gray-50 to-gray-50 px-4 py-10">
      <form onSubmit={submit} className="card w-full max-w-md space-y-4 page-enter">
        <h2 className="text-lg font-semibold">Enter your code</h2>
        <p className="text-sm text-gray-500">
          We sent a 6-digit code to <strong>{state.phone}</strong>.
        </p>
        {state.devCode && (
          <div className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Dev mode: your code is <strong>{state.devCode}</strong> (also printed in backend logs).
          </div>
        )}
        <div>
          <label className="label">One-time code</label>
          <input
            className="input tracking-[0.5em] text-center text-lg"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            required
          />
        </div>
        <div>
          <label className="label">Your name (first time only)</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Optional" />
        </div>
        <ErrorNote message={error} />
        <button className="btn-primary w-full" disabled={loading || code.length !== 6}>
          {loading ? 'Verifying…' : 'Verify & continue'}
        </button>
        <button type="button" className="btn-secondary w-full" onClick={() => navigate('/login')}>
          Back
        </button>
      </form>
    </div>
  );
}
