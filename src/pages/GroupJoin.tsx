import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserPlus, Search, Check } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { ErrorNote, PageHeader } from '../components/ui';
import { money } from '../lib/format';

interface Preview {
  id: string;
  name: string;
  description: string | null;
  contributionAmount: string;
  currency: string;
  frequency: string;
  payoutMethod: string;
  gracePeriodDays: number;
  memberCount: number;
  status: string;
}

export default function GroupJoin() {
  const [code, setCode] = useState('');
  const [preview, setPreview] = useState<Preview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setPreview(null);
    setLoading(true);
    try {
      const { data } = await api.get('/groups/join/preview', { params: { inviteCode: code } });
      setPreview(data);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const accept = async () => {
    setError(null);
    setLoading(true);
    try {
      const { data } = await api.post('/groups/join', { inviteCode: code });
      navigate(`/groups/${data.groupId}`);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg">
      <PageHeader
        back="/groups"
        backLabel="My Groups"
        icon={<UserPlus className="h-5 w-5" />}
        title="Join a group"
        subtitle="Enter the invite code your group admin shared"
      />
      <form onSubmit={lookup} className="card space-y-4">
        <div>
          <label className="label">Invite code</label>
          <input
            className="input uppercase"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            placeholder="CHILIMBA1"
            required
          />
        </div>
        <ErrorNote message={error} />
        <button className="btn-primary w-full" disabled={loading}>
          <Search className="h-4 w-4" /> Preview rules
        </button>
      </form>

      {preview && (
        <div className="card mt-4 space-y-3">
          <h3 className="text-lg font-semibold">{preview.name}</h3>
          {preview.description && <p className="text-sm text-gray-500">{preview.description}</p>}
          <dl className="space-y-1 text-sm text-gray-600">
            <div className="flex justify-between"><dt>Contribution</dt><dd>{money(preview.contributionAmount, preview.currency)} / {preview.frequency}</dd></div>
            <div className="flex justify-between"><dt>Payout order</dt><dd>{preview.payoutMethod === 'FIXED' ? 'Fixed join order' : 'Random draw'}</dd></div>
            <div className="flex justify-between"><dt>Grace period</dt><dd>{preview.gracePeriodDays} days</dd></div>
            <div className="flex justify-between"><dt>Members</dt><dd>{preview.memberCount}</dd></div>
          </dl>
          <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs text-brand-700">
            By joining you agree to contribute {money(preview.contributionAmount, preview.currency)} each {preview.frequency.replace('ly', '')} and to record payments honestly. The app only records — it never holds your money.
          </p>
          <button className="btn-primary w-full" disabled={loading} onClick={accept}>
            <Check className="h-4 w-4" /> Accept rules & join
          </button>
        </div>
      )}
    </div>
  );
}
