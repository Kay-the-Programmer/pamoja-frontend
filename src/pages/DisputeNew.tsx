import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useState } from 'react';
import { Scale, Send } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { ErrorNote, PageHeader } from '../components/ui';

export default function DisputeNew() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const prefill = (location.state as { relatedEntryType?: 'contribution' | 'payout'; relatedEntryId?: string }) || {};

  const [relatedEntryType, setType] = useState<'contribution' | 'payout'>(prefill.relatedEntryType || 'contribution');
  const [relatedEntryId, setEntryId] = useState(prefill.relatedEntryId || '');
  const [reason, setReason] = useState('');
  const [evidenceUrl, setEvidence] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      await api.post('/disputes', {
        groupId: id,
        relatedEntryType,
        relatedEntryId,
        reason,
        evidenceUrl: evidenceUrl || undefined,
      });
      navigate(`/groups/${id}/disputes`);
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <PageHeader
        back
        icon={<Scale className="h-5 w-5" />}
        title="Raise a dispute"
        subtitle="Disputes are visible to the whole group — nothing is hidden."
      />
      <form onSubmit={submit} className="card space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Entry type</label>
            <select className="input" value={relatedEntryType} onChange={(e) => setType(e.target.value as 'contribution' | 'payout')}>
              <option value="contribution">Contribution</option>
              <option value="payout">Payout</option>
            </select>
          </div>
          <div>
            <label className="label">Entry ID</label>
            <input className="input" value={relatedEntryId} onChange={(e) => setEntryId(e.target.value)} required />
          </div>
        </div>
        <div>
          <label className="label">What's wrong?</label>
          <textarea className="input" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} required placeholder="Describe the problem and any payment reference." />
        </div>
        <div>
          <label className="label">Evidence note (optional)</label>
          <input className="input" value={evidenceUrl} onChange={(e) => setEvidence(e.target.value)} placeholder="Link or reference" />
        </div>
        <ErrorNote message={error} />
        <button className="btn-primary w-full" disabled={busy}>
          <Send className="h-4 w-4" />
          {busy ? 'Submitting…' : 'Submit dispute'}
        </button>
      </form>
    </div>
  );
}
