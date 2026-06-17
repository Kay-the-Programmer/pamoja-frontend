import { Link, useParams } from 'react-router-dom';
import { Repeat, Flag, ChevronRight } from 'lucide-react';
import { useCurrentCycle, useGroup, usePayouts } from '../lib/hooks';
import { EmptyState, PageHeader, TableSkeleton, StatusBadge } from '../components/ui';
import { date, dateTime, money } from '../lib/format';

export default function Payouts() {
  const { id = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: cycle, isLoading } = useCurrentCycle(id);
  const { data: payouts } = usePayouts(id);

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<Repeat className="h-5 w-5" />}
        title="Payout schedule"
        subtitle="Rotation order for the current cycle and the history of past payouts"
      />

      <div className="card-pad-0">
        <h3 className="border-b border-gray-100 px-4 py-3 font-semibold">Rotation order</h3>
        {!cycle ? (
          <EmptyState message="No active cycle." icon={<Repeat className="h-6 w-6" />} />
        ) : (
          <ul className="divide-y divide-gray-100">
            {cycle.rounds.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-gray-50/60">
                <div className="flex items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                    {r.roundNo}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900">{r.recipientName}</p>
                    <p className="text-xs text-gray-500">due {date(r.dueDate)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {r.closedAt ? (
                    <StatusBadge status="CONFIRMED" />
                  ) : r.isReadyForPayout ? (
                    <StatusBadge status="SCHEDULED" />
                  ) : (
                    <span className="hidden text-xs text-gray-400 sm:inline">in progress</span>
                  )}
                  <Link to={`/groups/${id}/payouts/${r.id}`} className="btn-secondary btn-sm">
                    Open
                    <ChevronRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-pad-0">
        <h3 className="border-b border-gray-100 px-4 py-3 font-semibold">Payout history</h3>
        {!payouts || payouts.length === 0 ? (
          <EmptyState message="No payouts disbursed yet." icon={<Repeat className="h-6 w-6" />} />
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="table">
                <thead>
                  <tr>
                    <th>Recipient</th>
                    <th>Amount</th>
                    <th>Disbursed</th>
                    <th>Confirmed</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {payouts.map((p) => (
                    <tr key={p.id}>
                      <td className="font-medium text-gray-900">{p.recipientName}</td>
                      <td className="tabular-nums">{money(p.amount, group?.currency)}</td>
                      <td className="whitespace-nowrap text-gray-500">{dateTime(p.disbursedAt)}</td>
                      <td className="whitespace-nowrap text-gray-500">{dateTime(p.confirmedAt)}</td>
                      <td>
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={p.status} />
                          {p.flaggedAt && (
                            <span className="inline-flex items-center gap-0.5 text-xs text-red-600">
                              <Flag className="h-3 w-3" /> flagged
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile list */}
            <ul className="divide-y divide-gray-100 md:hidden">
              {payouts.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-medium text-gray-900">{p.recipientName}</p>
                    <p className="text-xs text-gray-500">Disbursed {dateTime(p.disbursedAt)}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold tabular-nums text-gray-900">{money(p.amount, group?.currency)}</p>
                    <div className="mt-1 flex items-center justify-end gap-1">
                      <StatusBadge status={p.status} />
                      {p.flaggedAt && <Flag className="h-3 w-3 text-red-600" />}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
