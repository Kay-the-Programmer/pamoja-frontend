import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { ScrollText, FileText, FileSpreadsheet, Flag, ArrowDownCircle, ArrowUpCircle } from 'lucide-react';
import { useContributions, useCurrentCycle, useGroup, useMembers, usePayouts } from '../lib/hooks';
import { PageHeader, TableSkeleton, StatusBadge, EmptyState } from '../components/ui';
import { dateTime, money } from '../lib/format';
import { downloadFile } from '../lib/download';

type Row = {
  id: string;
  kind: 'Contribution' | 'Payout';
  who: string;
  amount: string;
  status: string;
  date: string;
  roundId: string;
  entryType: 'contribution' | 'payout';
};

export default function Ledger() {
  const { id = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: members } = useMembers(id);
  const { data: cycle } = useCurrentCycle(id);

  const [roundId, setRoundId] = useState('');
  const [memberId, setMemberId] = useState('');
  const [status, setStatus] = useState('');
  const [type, setType] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const { data: contributions, isLoading } = useContributions(id, {
    roundId: roundId || undefined,
    memberId: memberId || undefined,
    status: status || undefined,
  });
  const { data: payouts } = usePayouts(id);

  const rows: Row[] = [];
  if (type !== 'payout') {
    for (const c of contributions ?? []) {
      rows.push({ id: c.id, kind: 'Contribution', who: c.memberName ?? '—', amount: c.amount, status: c.status, date: c.createdAt, roundId: c.roundId, entryType: 'contribution' });
    }
  }
  if (type !== 'contribution') {
    for (const p of payouts ?? []) {
      if (roundId && p.roundId !== roundId) continue;
      if (memberId && p.recipientId !== memberId) continue;
      rows.push({ id: p.id, kind: 'Payout', who: p.recipientName ?? '—', amount: p.amount, status: p.status, date: p.createdAt, roundId: p.roundId, entryType: 'payout' });
    }
  }
  rows.sort((a, b) => +new Date(b.date) - +new Date(a.date));

  const exportFile = async (format: 'pdf' | 'csv') => {
    setBusy(format);
    try {
      await downloadFile(`/groups/${id}/report`, `ledger-${group?.name ?? 'group'}.${format}`, { format });
    } finally {
      setBusy(null);
    }
  };

  const select = 'input max-w-[180px]';

  return (
    <div className="space-y-4">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<ScrollText className="h-5 w-5" />}
        title="Ledger"
        subtitle="Append-only feed of every contribution and payout"
        action={
          <>
            <button className="btn-secondary" onClick={() => exportFile('pdf')} disabled={busy === 'pdf'}>
              <FileText className="h-4 w-4" />
              {busy === 'pdf' ? 'Preparing…' : 'PDF'}
            </button>
            <button className="btn-secondary" onClick={() => exportFile('csv')} disabled={busy === 'csv'}>
              <FileSpreadsheet className="h-4 w-4" />
              {busy === 'csv' ? 'Preparing…' : 'CSV'}
            </button>
          </>
        }
      />

      <div className="card flex flex-wrap gap-3">
        <select className={select} value={roundId} onChange={(e) => setRoundId(e.target.value)}>
          <option value="">All rounds</option>
          {cycle?.rounds.map((r) => (
            <option key={r.id} value={r.id}>Round {r.roundNo}</option>
          ))}
        </select>
        <select className={select} value={memberId} onChange={(e) => setMemberId(e.target.value)}>
          <option value="">All members</option>
          {members?.map((m) => (
            <option key={m.id} value={m.id}>{m.name}</option>
          ))}
        </select>
        <select className={select} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>
          <option value="contribution">Contributions</option>
          <option value="payout">Payouts</option>
        </select>
        <select className={select} value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>
          <option value="AWAITING_APPROVAL">Awaiting approval</option>
          <option value="PAID">Paid</option>
          <option value="PARTIALLY_PAID">Partially paid</option>
          <option value="PENDING">Pending</option>
          <option value="DISPUTED">Disputed</option>
          <option value="REJECTED">Rejected</option>
          <option value="CORRECTED">Corrected</option>
        </select>
      </div>

      {isLoading ? (
        <TableSkeleton />
      ) : rows.length === 0 ? (
        <EmptyState message="No entries match these filters." icon={<ScrollText className="h-6 w-6" />} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="card-pad-0 hidden overflow-x-auto md:block">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Member / Recipient</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={`${r.entryType}-${r.id}`}>
                    <td>
                      <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                        {r.kind === 'Contribution' ? (
                          <ArrowDownCircle className="h-4 w-4 text-green-500" />
                        ) : (
                          <ArrowUpCircle className="h-4 w-4 text-brand-500" />
                        )}
                        {r.kind}
                      </span>
                    </td>
                    <td className="font-medium text-gray-900">{r.who}</td>
                    <td className="tabular-nums">{money(r.amount, group?.currency)}</td>
                    <td><StatusBadge status={r.status} /></td>
                    <td className="whitespace-nowrap text-gray-500">{dateTime(r.date)}</td>
                    <td className="text-right">
                      <Link
                        to={`/groups/${id}/disputes/new`}
                        state={{ relatedEntryType: r.entryType, relatedEntryId: r.id }}
                        className="inline-flex items-center gap-1 text-xs font-medium text-brand-700 hover:underline"
                      >
                        <Flag className="h-3.5 w-3.5" />
                        Dispute
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile list */}
          <div className="space-y-2 md:hidden">
            {rows.map((r) => (
              <div key={`${r.entryType}-${r.id}`} className="card flex items-center gap-3 py-3">
                <span className="shrink-0">
                  {r.kind === 'Contribution' ? (
                    <ArrowDownCircle className="h-7 w-7 text-green-500" />
                  ) : (
                    <ArrowUpCircle className="h-7 w-7 text-brand-500" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate font-medium text-gray-900">{r.who}</p>
                    <span className="shrink-0 font-semibold tabular-nums text-gray-900">{money(r.amount, group?.currency)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <span className="text-xs text-gray-400">{dateTime(r.date)}</span>
                    <StatusBadge status={r.status} />
                  </div>
                </div>
                <Link
                  to={`/groups/${id}/disputes/new`}
                  state={{ relatedEntryType: r.entryType, relatedEntryId: r.id }}
                  className="tap shrink-0 rounded-lg p-2 text-gray-300 hover:text-brand-700"
                  title="Dispute this entry"
                >
                  <Flag className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
