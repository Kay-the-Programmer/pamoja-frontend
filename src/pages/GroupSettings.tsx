import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { RefreshCw, Users, Check, Archive, Hash } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useCurrentCycle, useGroup, useInvalidate } from '../lib/hooks';
import { CopyButton, EmptyState, PageHeader, Section, ListRow, Spinner } from '../components/ui';
import { useToast } from '../components/Toast';

export default function GroupSettings() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const { data: group, isLoading } = useGroup(id);
  const { data: cycle } = useCurrentCycle(id);
  const invalidate = useInvalidate();
  const toast = useToast();

  const [form, setForm] = useState({
    name: '',
    description: '',
    contributionAmount: 0,
    frequency: 'monthly',
    payoutMethod: 'FIXED',
    gracePeriodDays: 2,
    allowPartials: true,
    status: 'ACTIVE',
  });
  useEffect(() => {
    if (group) {
      setForm({
        name: group.name,
        description: group.description ?? '',
        contributionAmount: Number(group.contributionAmount),
        frequency: group.frequency,
        payoutMethod: group.payoutMethod,
        gracePeriodDays: group.gracePeriodDays,
        allowPartials: group.allowPartials,
        status: group.status,
      });
    }
  }, [group]);

  if (isLoading || !group) return <Spinner />;
  if (group.myRole !== 'ADMIN') return <EmptyState message="Only the group admin can change settings." />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/groups/${id}`, { ...form, contributionAmount: Number(form.contributionAmount) });
      invalidate(['group', 'groups']);
      toast.success('Settings saved');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const regenerate = async () => {
    try {
      await api.post(`/groups/${id}/invite/regenerate`);
      invalidate(['group']);
      toast.success('Invite code regenerated');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const closeCycle = async () => {
    if (!cycle || !confirm('Close the current cycle?')) return;
    try {
      await api.post(`/groups/${id}/cycles/${cycle.id}/close`);
      invalidate(['cycle', 'groups']);
      toast.success('Cycle closed');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const archive = async () => {
    if (!confirm('Close and archive this group? Members will no longer be able to record entries.')) return;
    try {
      await api.delete(`/groups/${id}`);
      invalidate(['group', 'groups']);
      toast.success('Group archived');
      navigate('/groups');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader back={`/groups/${id}`} backLabel="Dashboard" title="Settings" subtitle={group.name} />

      <form onSubmit={save} className="space-y-6">
        <Section header="Rules">
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Name</label>
            <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Description</label>
            <textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Contribution amount</label>
            <input type="number" step="0.01" className="input" value={form.contributionAmount} onChange={(e) => setForm({ ...form, contributionAmount: Number(e.target.value) })} />
          </div>
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Frequency</label>
            <select className="input" value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
            </select>
          </div>
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Payout method</label>
            <select className="input" value={form.payoutMethod} onChange={(e) => setForm({ ...form, payoutMethod: e.target.value })}>
              <option value="FIXED">Fixed (join order)</option>
              <option value="RANDOM">Random draw</option>
            </select>
          </div>
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Grace period (days)</label>
            <input type="number" className="input" value={form.gracePeriodDays} onChange={(e) => setForm({ ...form, gracePeriodDays: Number(e.target.value) })} />
          </div>
          <label className="list-row justify-between">
            <span className="text-[15px] text-gray-900">Allow partial payments</span>
            <input type="checkbox" className="h-5 w-5 accent-brand-600" checked={form.allowPartials} onChange={(e) => setForm({ ...form, allowPartials: e.target.checked })} />
          </label>
          <div className="list-row flex-col items-stretch gap-1.5 py-3">
            <label className="label">Status</label>
            <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="ACTIVE">Active</option>
              <option value="PAUSED">Paused</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
        </Section>
        <button className="btn-primary w-full"><Check className="h-4 w-4" /> Save changes</button>
      </form>

      <Section header="Invite" footer="Share this code so new members can join the group.">
        <ListRow
          icon={<Hash className="h-[18px] w-[18px]" />}
          iconBg="#0a84ff"
          title={<span className="font-mono tracking-wider">{group.inviteCode}</span>}
          trailing={<CopyButton value={group.inviteCode} label="Copy" />}
        />
        <button type="button" onClick={regenerate} className="list-row">
          <span className="list-icon" style={{ backgroundColor: '#8e8e93' }}><RefreshCw className="h-[18px] w-[18px]" /></span>
          <span className="flex-1 text-[15px] text-brand-700">Regenerate invite code</span>
        </button>
      </Section>

      <Section header="Members">
        <ListRow
          to={`/groups/${id}/members`}
          icon={<Users className="h-[18px] w-[18px]" />}
          iconBg="#34c759"
          title="Manage members & roles"
        />
      </Section>

      <Section header="Danger zone">
        {cycle && (
          <button type="button" onClick={closeCycle} className="list-row">
            <span className="list-icon" style={{ backgroundColor: '#ff9500' }}><Archive className="h-[18px] w-[18px]" /></span>
            <span className="flex-1 text-[15px] text-gray-900">Close current cycle</span>
          </button>
        )}
        <button type="button" onClick={archive} className="list-row">
          <span className="list-icon" style={{ backgroundColor: '#ff3b30' }}><Archive className="h-[18px] w-[18px]" /></span>
          <span className="flex-1 text-[15px] text-red-600">Close &amp; archive group</span>
        </button>
      </Section>
    </div>
  );
}
