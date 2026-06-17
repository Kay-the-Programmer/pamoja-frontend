import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { Repeat, HandCoins, CheckCircle2, Flag } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useGroup, useInvalidate, useRound } from '../lib/hooks';
import { PageHeader, Spinner, StatusBadge } from '../components/ui';
import { useToast } from '../components/Toast';
import { dateTime, money } from '../lib/format';

export default function ConfirmPayout() {
  const { id = '', roundId = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: round, isLoading } = useRound(roundId);
  const invalidate = useInvalidate();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  if (isLoading || !round || !group) return <Spinner />;

  const isAdmin = group.myRole === 'ADMIN' || group.myRole === 'CO_ADMIN';
  const payout = round.activePayout;
  const expectedTotal = round.contributions
    .filter((c) => c.status === 'PAID' || c.status === 'PARTIALLY_PAID')
    .reduce((sum, c) => sum + Number(c.amount), 0);
  const isRecipient = group.myMemberId === round.recipientId;

  const refresh = () => invalidate(['round', 'payouts', 'cycle', 'groups']);

  const disburse = async () => {
    setBusy(true);
    try {
      await api.post(`/rounds/${roundId}/payout/disburse`, {
        amount: expectedTotal || Number(round.contributionAmount) * round.members.length,
        disbursedAt: new Date().toISOString(),
      });
      refresh();
      toast.success('Payout marked as disbursed. The recipient can now confirm receipt.');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const confirmReceipt = async () => {
    if (!payout) return;
    setBusy(true);
    try {
      await api.post(`/payouts/${payout.id}/confirm`);
      refresh();
      toast.success('Receipt confirmed. Thank you!');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const nameFor = (memberId: string) => round.members.find((m) => m.id === memberId)?.name ?? memberId;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader
        back={`/groups/${id}/payouts`}
        backLabel="Payouts"
        icon={<Repeat className="h-5 w-5" />}
        title={`Round ${round.roundNo}`}
        subtitle={`Recipient: ${round.recipientName}`}
        action={<StatusBadge status={payout ? payout.status : round.isReadyForPayout ? 'SCHEDULED' : 'PENDING'} />}
      />

      <div className="card">
        <h3 className="font-semibold">Contribution status</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {round.members.map((m) => {
            const paid = round.paidMemberIds.includes(m.id);
            const partial = round.partialMemberIds.includes(m.id);
            return (
              <li key={m.id} className="flex justify-between">
                <span>{m.name}</span>
                <StatusBadge status={paid ? (partial ? 'PARTIALLY_PAID' : 'PAID') : 'PENDING'} />
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm text-gray-500">
          {round.isReadyForPayout ? 'All members have contributed — ready for payout.' : 'Waiting on outstanding contributions.'}
        </p>
      </div>

      <div className="card space-y-3">
        <h3 className="font-semibold">Payout</h3>
        {!payout ? (
          <>
            <p className="text-sm text-gray-500">
              Expected total to disburse to <strong>{round.recipientName}</strong>: {money(expectedTotal, group.currency)}
            </p>
            {isAdmin ? (
              <button className="btn-primary" onClick={disburse} disabled={busy || !round.isReadyForPayout}>
                <HandCoins className="h-4 w-4" />
                {round.isReadyForPayout ? (busy ? 'Recording…' : 'Mark as disbursed') : 'Not ready for payout'}
              </button>
            ) : (
              <p className="text-sm text-gray-400">An admin will mark this as disbursed once the round is ready.</p>
            )}
          </>
        ) : (
          <div className="space-y-2 text-sm text-gray-600">
            <p>Amount: <strong>{money(payout.amount, group.currency)}</strong></p>
            <p>Disbursed: {dateTime(payout.disbursedAt)} {payout.disbursedAt && '(recorded by admin)'}</p>
            <p>Recipient confirmation: {payout.confirmedAt ? dateTime(payout.confirmedAt) : 'pending'}</p>
            {payout.flaggedAt && (
              <p className="flex items-center gap-1.5 text-red-600">
                <Flag className="h-4 w-4" /> Auto-flagged: not confirmed within 48 hours of disbursement.
              </p>
            )}
            {isRecipient && payout.status === 'DISBURSED' && (
              <button className="btn-primary" onClick={confirmReceipt} disabled={busy}>
                <CheckCircle2 className="h-4 w-4" />
                {busy ? 'Confirming…' : 'Confirm I received this payout'}
              </button>
            )}
            {!isRecipient && payout.status === 'DISBURSED' && (
              <p className="text-gray-400">Waiting for {round.recipientName} to confirm receipt.</p>
            )}
          </div>
        )}
      </div>

      <div className="card-pad-0">
        <h3 className="border-b border-gray-100 px-4 py-3 font-semibold">Recorded contributions</h3>
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>Member</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Self-confirmed</th>
              </tr>
            </thead>
            <tbody>
              {round.contributions.map((c) => (
                <tr key={c.id}>
                  <td className="font-medium text-gray-900">{nameFor(c.memberId)}</td>
                  <td className="tabular-nums">{money(c.amount, group.currency)}</td>
                  <td><StatusBadge status={c.status} /></td>
                  <td className="text-gray-500">{c.selfConfirmedAt ? 'yes' : 'no'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
