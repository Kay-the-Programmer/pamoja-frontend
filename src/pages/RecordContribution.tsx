import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  ClipboardPlus,
  Check,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useContributions, useCurrentCycle, useGroup, useInvalidate, useMembers } from '../lib/hooks';
import { EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';
import { useToast } from '../components/Toast';
import { money } from '../lib/format';
import { Contribution } from '../lib/types';

const LIVE_MS = 8000;

// Small segmented control for premium, tactile choices.
function Segmented<T extends string>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  return (
    <div className="segmented">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`segmented-item ${value === o.value ? 'segmented-item-active' : ''}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

const LivePill = () => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700">
    <span className="relative flex h-2 w-2">
      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
      <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
    </span>
    Live
  </span>
);

export default function RecordContribution() {
  const { id = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: cycle, isLoading } = useCurrentCycle(id, LIVE_MS);
  const { data: members } = useMembers(id);
  const invalidate = useInvalidate();
  const toast = useToast();

  const isAdmin = group?.myRole === 'ADMIN' || group?.myRole === 'CO_ADMIN';
  const myMemberId = group?.myMemberId;
  const currency = group?.currency ?? 'ZMW';
  const baseAmount = Number(group?.contributionAmount ?? 0);

  const openRounds = useMemo(() => cycle?.rounds.filter((r) => !r.closedAt) ?? [], [cycle]);
  const activeMembers = members?.filter((m) => m.active) ?? [];

  const [roundId, setRoundId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [adminStatus, setAdminStatus] = useState<'PAID' | 'PARTIALLY_PAID' | 'PENDING'>('PAID');
  const [claim, setClaim] = useState<'PAID' | 'PARTIALLY_PAID'>('PAID');
  const [amount, setAmount] = useState<number>(baseAmount);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);

  // Default the round to the first open one, and the member to self.
  useEffect(() => {
    if (!roundId && openRounds.length) setRoundId(openRounds[0].id);
  }, [openRounds, roundId]);
  useEffect(() => {
    if (!memberId && myMemberId) setMemberId(myMemberId);
  }, [myMemberId, memberId]);
  useEffect(() => {
    setAmount(baseAmount);
  }, [baseAmount]);

  // Pending approvals (admin) — live.
  const { data: pending } = useContributions(id, { status: 'AWAITING_APPROVAL' }, LIVE_MS);

  if (isLoading) return <Spinner />;
  if (!cycle) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader back={`/groups/${id}`} backLabel="Dashboard" icon={<ClipboardPlus className="h-5 w-5" />} title="Record a contribution" />
        <EmptyState
          icon={<ClipboardPlus className="h-6 w-6" />}
          title="No active cycle yet"
          message={isAdmin ? 'Start a cycle from the dashboard to begin recording contributions.' : 'Your admin needs to start a cycle before contributions can be recorded.'}
        />
      </div>
    );
  }

  const selectedRound = cycle.rounds.find((r) => r.id === roundId);
  const roundContribs = (selectedRound?.contributions ?? []) as Contribution[];

  // Latest meaningful entry per member for the selected round.
  const entryForMember = (mid: string) =>
    roundContribs
      .filter((c) => c.memberId === mid && c.status !== 'CORRECTED' && c.status !== 'REJECTED')
      .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0];

  const myEntry = myMemberId ? entryForMember(myMemberId) : undefined;
  const memberAlreadyRecorded = !isAdmin && !!myEntry;
  const recordedMsg =
    myEntry?.status === 'AWAITING_APPROVAL'
      ? 'Waiting for admin approval.'
      : myEntry?.status === 'PAID' || myEntry?.status === 'PARTIALLY_PAID'
      ? 'Approved by your admin.'
      : myEntry?.status === 'DISPUTED'
      ? 'This entry is under dispute.'
      : 'Recorded.';

  const settled = activeMembers.filter((m) => {
    const e = entryForMember(m.id);
    return e && (e.status === 'PAID' || e.status === 'PARTIALLY_PAID');
  }).length;

  const setStatusAndAmount = (s: 'PAID' | 'PARTIALLY_PAID' | 'PENDING') => {
    setAdminStatus(s);
    if (s === 'PAID') setAmount(baseAmount);
  };
  const setClaimAndAmount = (c: 'PAID' | 'PARTIALLY_PAID') => {
    setClaim(c);
    if (c === 'PAID') setAmount(baseAmount);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundId) return;
    setBusy(true);
    try {
      await api.post(`/rounds/${roundId}/contributions`, {
        memberId: isAdmin ? memberId : myMemberId,
        amount: Number(amount),
        status: isAdmin ? adminStatus : claim,
        evidenceUrl: note || undefined,
      });
      setNote('');
      invalidate(['cycle', 'contributions', 'round', 'groups']);
      toast.success(isAdmin ? 'Contribution recorded.' : 'Submitted — your admin will approve it shortly.');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const approve = async (cid: string) => {
    try {
      await api.post(`/contributions/${cid}/approve`);
      invalidate(['cycle', 'contributions', 'round']);
      toast.success('Contribution approved');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };
  const reject = async (cid: string) => {
    const reason = prompt('Reason for rejecting (optional):') ?? undefined;
    try {
      await api.post(`/contributions/${cid}/reject`, { reason });
      invalidate(['cycle', 'contributions', 'round']);
      toast.info('Contribution rejected');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const roundOptions = openRounds.map((r) => (
    <option key={r.id} value={r.id}>
      Round {r.roundNo} — recipient {r.recipientName}
    </option>
  ));

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<ClipboardPlus className="h-5 w-5" />}
        title="Record a contribution"
        subtitle={isAdmin ? 'Record on behalf of a member, or approve member submissions.' : 'Record what you paid — your admin will approve it.'}
      />

      {/* ---- Submission form (round selector always visible) ---- */}
      <form onSubmit={submit} className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className={isAdmin ? '' : 'sm:col-span-2'}>
            <label className="label">Round</label>
            <select className="input" value={roundId} onChange={(e) => setRoundId(e.target.value)} required>
              {roundOptions}
            </select>
          </div>
          {isAdmin && (
            <div>
              <label className="label">Member</label>
              <select className="input" value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
                {activeMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.id === myMemberId ? `${m.name} (you)` : m.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {memberAlreadyRecorded ? (
          <div className="flex items-start gap-3 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
            <span className="shrink-0 rounded-lg bg-white p-2 text-brand-600 shadow-sm"><ShieldCheck className="h-5 w-5" /></span>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-gray-900">You've already recorded {money(myEntry!.amount, currency)} for this round</p>
              <p className="text-sm text-gray-500">{recordedMsg}</p>
              <div className="mt-2">
                <StatusBadge status={myEntry!.status} />
              </div>
            </div>
          </div>
        ) : (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">{isAdmin ? 'Status' : 'How much did you pay?'}</label>
                {isAdmin ? (
                  <Segmented
                    value={adminStatus}
                    onChange={setStatusAndAmount}
                    options={[
                      { value: 'PAID', label: 'Paid' },
                      { value: 'PARTIALLY_PAID', label: 'Partial' },
                      { value: 'PENDING', label: 'Unpaid' },
                    ]}
                  />
                ) : (
                  <Segmented
                    value={claim}
                    onChange={setClaimAndAmount}
                    options={[
                      { value: 'PAID', label: 'Full amount' },
                      { value: 'PARTIALLY_PAID', label: 'Part' },
                    ]}
                  />
                )}
              </div>
              <div>
                <label className="label">Amount ({currency})</label>
                <input
                  type="number"
                  step="0.01"
                  className="input"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  required
                />
                <p className="hint">Expected this round: {money(baseAmount, currency)}</p>
              </div>
            </div>

            <div>
              <label className="label">Reference note (optional)</label>
              <input
                className="input"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Mobile-money reference or receipt link"
              />
            </div>

            {!isAdmin && (
              <p className="flex items-start gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-700">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                Your entry will be held as <strong>awaiting approval</strong> until an admin confirms it.
              </p>
            )}

            <button className="btn-primary w-full sm:w-auto" disabled={busy || !roundId}>
              {isAdmin ? <Check className="h-4 w-4" /> : <Send className="h-4 w-4" />}
              {busy ? 'Saving…' : isAdmin ? 'Record contribution' : 'Submit for approval'}
            </button>
          </>
        )}
      </form>

      {/* ---- Pending approvals (admin) ---- */}
      {isAdmin && pending && pending.length > 0 && (
        <div className="card-pad-0">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <h3 className="section-title">Pending approvals ({pending.length})</h3>
            <LivePill />
          </div>
          <ul className="divide-y divide-gray-100">
            {pending.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                <div>
                  <p className="font-medium text-gray-900">
                    {c.memberName} · {money(c.amount, currency)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Claims {(c.claimedStatus || 'PAID').replace('_', ' ').toLowerCase()}
                    {c.evidenceUrl ? ` · ref: ${c.evidenceUrl}` : ''}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-primary btn-sm" onClick={() => approve(c.id)}>
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </button>
                  <button className="btn-danger-outline btn-sm" onClick={() => reject(c.id)}>
                    <XCircle className="h-4 w-4" /> Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ---- Live round status ---- */}
      {selectedRound && (
        <div className="card-pad-0">
          <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
            <div>
              <h3 className="section-title">Round {selectedRound.roundNo} status</h3>
              <p className="text-xs text-gray-500">{settled} of {activeMembers.length} members settled</p>
            </div>
            <LivePill />
          </div>
          <ul className="divide-y divide-gray-100">
            {activeMembers.map((m) => {
              const e = entryForMember(m.id);
              const status = e?.status ?? 'PENDING';
              return (
                <li key={m.id} className="flex items-center justify-between px-4 py-2.5">
                  <span className="text-sm text-gray-800">
                    {m.name}
                    {m.id === myMemberId && <span className="ml-1 text-xs text-gray-400">(you)</span>}
                  </span>
                  <StatusBadge status={status} />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
