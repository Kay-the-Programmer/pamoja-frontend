import { Link, useParams } from 'react-router-dom';
import { Wallet, Check, Flag } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useGroup, useInvalidate, useMyContributions } from '../lib/hooks';
import { EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';
import { useToast } from '../components/Toast';
import { dateTime, money } from '../lib/format';

export default function MyContributions() {
  const { id = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: contributions, isLoading } = useMyContributions(id);
  const invalidate = useInvalidate();
  const toast = useToast();

  const confirm = async (contributionId: string) => {
    try {
      await api.post(`/contributions/${contributionId}/self-confirm`);
      invalidate(['my-contributions', 'contributions', 'cycle']);
      toast.success('You confirmed this contribution');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<Wallet className="h-5 w-5" />}
        title="My contributions"
        subtitle="Confirm the entries the treasurer recorded against your name"
      />
      {!contributions || contributions.length === 0 ? (
        <EmptyState message="No contributions recorded for you yet." icon={<Wallet className="h-6 w-6" />} />
      ) : (
        <div className="space-y-3">
          {contributions.map((c) => (
            <div key={c.id} className="card flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium">{money(c.amount, group?.currency)}</span>
                  <StatusBadge status={c.status} />
                </div>
                <p className="mt-1 text-xs text-gray-500">Recorded by treasurer · {dateTime(c.createdAt)}</p>
                <p className="text-xs text-gray-500">
                  {c.selfConfirmedAt
                    ? `Confirmed by you · ${dateTime(c.selfConfirmedAt)}`
                    : 'Not yet confirmed by you'}
                </p>
              </div>
              <div className="flex gap-2">
                {!c.selfConfirmedAt && c.status !== 'CORRECTED' && (
                  <button className="btn-primary" onClick={() => confirm(c.id)}>
                    <Check className="h-4 w-4" /> Confirm this is correct
                  </button>
                )}
                <Link
                  to={`/groups/${id}/disputes/new`}
                  state={{ relatedEntryType: 'contribution', relatedEntryId: c.id }}
                  className="btn-secondary"
                >
                  <Flag className="h-4 w-4" /> Dispute
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
