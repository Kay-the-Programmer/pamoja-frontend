import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import {
  Users,
  Wallet,
  Repeat,
  ScrollText,
  Scale,
  BarChart3,
  Play,
  CheckCircle2,
  ChevronRight,
  Trophy,
  CircleDot,
  UserPlus,
  ClipboardCheck,
  ChevronRight as ChevronRightIcon,
  History,
} from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useContributions, useCurrentCycle, useGroup, useInvalidate } from '../lib/hooks';
import { CopyButton, EmptyState, PageHeader, RecordKeepingNote, Spinner, StatusBadge } from '../components/ui';
import { useToast } from '../components/Toast';
import { date, money } from '../lib/format';

export default function GroupDashboard() {
  const { id = '' } = useParams();
  const { data: group, isLoading } = useGroup(id);
  const { data: cycle } = useCurrentCycle(id);
  const { data: pendingApprovals } = useContributions(id, { status: 'AWAITING_APPROVAL' });
  const invalidate = useInvalidate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (isLoading || !group) return <Spinner />;

  const isAdmin = group.myRole === 'ADMIN';
  const isApprover = group.myRole === 'ADMIN' || group.myRole === 'CO_ADMIN';
  const activeRound = cycle?.rounds.find((r) => !r.closedAt) ?? null;
  const totalRounds = cycle?.rounds.length ?? 0;
  const closedRounds = cycle?.rounds.filter((r) => r.closedAt).length ?? 0;
  const progress = totalRounds ? Math.round((closedRounds / totalRounds) * 100) : 0;

  const startCycle = async () => {
    setBusy(true);
    try {
      await api.post(`/groups/${id}/cycles`, {});
      invalidate(['cycle', 'groups']);
      toast.success('Cycle started — rotation order generated.');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const tiles = [
    { to: `/groups/${id}/members`, label: 'Members', icon: Users },
    { to: `/groups/${id}/contributions/mine`, label: 'My contributions', icon: Wallet },
    { to: `/groups/${id}/payouts`, label: 'Payouts', icon: Repeat },
    { to: `/groups/${id}/ledger`, label: 'Ledger', icon: ScrollText },
    { to: `/groups/${id}/disputes`, label: 'Disputes', icon: Scale },
    { to: `/groups/${id}/activity`, label: 'Activity', icon: History },
    { to: `/groups/${id}/reports`, label: 'Reports', icon: BarChart3 },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        back="/groups"
        backLabel="My Groups"
        title={group.name}
        subtitle={`${money(group.contributionAmount, group.currency)} · ${group.frequency} · ${group.payoutMethod === 'FIXED' ? 'fixed order' : 'random draw'}`}
        action={<StatusBadge status={group.status} />}
      />
      <RecordKeepingNote />

      {isAdmin && (
        <div className="flex flex-col gap-3 rounded-xl border border-brand-100 bg-brand-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-white p-2 text-brand-600 shadow-sm">
              <UserPlus className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-gray-900">Invite members</p>
              <p className="text-xs text-gray-500">
                Share code{' '}
                <code className="rounded bg-white px-1.5 py-0.5 font-mono tracking-wider text-gray-800">
                  {group.inviteCode}
                </code>
              </p>
            </div>
          </div>
          <CopyButton value={group.inviteCode} label="Copy invite code" className="btn-primary btn-sm self-start sm:self-auto" />
        </div>
      )}

      {isApprover && pendingApprovals && pendingApprovals.length > 0 && (
        <Link
          to={`/groups/${id}/contributions/record`}
          className="flex items-center justify-between gap-3 rounded-xl border border-violet-200 bg-violet-50/70 p-4 transition hover:bg-violet-50"
        >
          <div className="flex items-center gap-3">
            <span className="rounded-lg bg-white p-2 text-violet-600 shadow-sm">
              <ClipboardCheck className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-medium text-gray-900">
                {pendingApprovals.length} contribution{pendingApprovals.length > 1 ? 's' : ''} awaiting your approval
              </p>
              <p className="text-xs text-gray-500">Review member submissions</p>
            </div>
          </div>
          <ChevronRightIcon className="h-5 w-5 text-violet-400" />
        </Link>
      )}

      {!cycle ? (
        <div className="card flex flex-col items-start gap-3">
          <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
            <CircleDot className="h-5 w-5" />
          </div>
          <h3 className="font-semibold">No active cycle</h3>
          <p className="text-sm text-gray-500">
            {isAdmin
              ? 'Start a cycle to generate the rotation order and rounds for all active members.'
              : 'The group admin has not started a cycle yet.'}
          </p>
          {isAdmin && (
            <button className="btn-primary" onClick={startCycle} disabled={busy}>
              <Play className="h-4 w-4" />
              {busy ? 'Starting…' : 'Start cycle'}
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Cycle progress</h3>
              <span className="text-sm font-medium text-gray-500">{progress}%</span>
            </div>
            <p className="mt-1 text-sm text-gray-500">{closedRounds} of {totalRounds} rounds complete</p>
            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-gray-100">
              <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold">Current round</h3>
            {activeRound ? (
              <div className="mt-2 space-y-2 text-sm text-gray-600">
                <div className="flex items-center justify-between">
                  <span>Round {activeRound.roundNo}</span>
                  <span className="text-gray-400">due {date(activeRound.dueDate)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-amber-500" />
                  <span>Recipient: <strong className="text-gray-900">{activeRound.recipientName}</strong></span>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  <span className="badge bg-green-100 text-green-800">{activeRound.paidMemberIds.length} paid</span>
                  <span className="badge bg-gray-100 text-gray-600">{activeRound.missingMemberIds.length} outstanding</span>
                  {activeRound.partialMemberIds.length > 0 && (
                    <span className="badge bg-amber-100 text-amber-800">{activeRound.partialMemberIds.length} partial</span>
                  )}
                </div>
                {activeRound.isReadyForPayout && (
                  <p className="flex items-center gap-1.5 font-medium text-brand-700">
                    <CheckCircle2 className="h-4 w-4" /> Ready for payout
                  </p>
                )}
                <Link to={`/groups/${id}/payouts/${activeRound.id}`} className="btn-secondary btn-sm mt-1">
                  Open round
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <EmptyState message="All rounds complete." icon={<CheckCircle2 className="h-6 w-6" />} />
            )}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {tiles.map((t) => (
          <Link key={t.to} to={t.to} className="card flex items-center gap-3 py-4 transition hover:border-brand-200 hover:shadow-md">
            <span className="rounded-lg bg-brand-50 p-2 text-brand-600">
              <t.icon className="h-5 w-5" />
            </span>
            <span className="font-medium text-gray-800">{t.label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
