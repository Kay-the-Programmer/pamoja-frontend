import { Link, useParams } from 'react-router-dom';
import { useState } from 'react';
import { Scale, Plus, MessageSquare, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useDisputes, useGroup, useInvalidate } from '../lib/hooks';
import { EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';
import { useToast } from '../components/Toast';
import { dateTime } from '../lib/format';
import { Dispute } from '../lib/types';

function DisputeCard({ dispute, groupId, isAdmin }: { dispute: Dispute; groupId: string; isAdmin: boolean }) {
  const invalidate = useInvalidate();
  const toast = useToast();
  const [comment, setComment] = useState('');
  const [note, setNote] = useState('');

  const transition = async (status: Dispute['status']) => {
    try {
      await api.patch(`/disputes/${dispute.id}`, { status, resolutionNote: note || undefined });
      invalidate(['disputes', 'contributions', 'payouts', 'cycle']);
      toast.success(
        status === 'RESOLVED' ? 'Dispute resolved — a corrective entry was recorded.' : `Dispute marked ${status.replace('_', ' ').toLowerCase()}.`
      );
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const addComment = async () => {
    if (!comment.trim()) return;
    try {
      await api.post(`/disputes/${dispute.id}/comments`, { body: comment });
      setComment('');
      invalidate(['disputes']);
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const terminal = dispute.status === 'RESOLVED';

  return (
    <div className="card space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <p className="font-medium">{dispute.reason}</p>
          <p className="mt-1 text-xs text-gray-500">
            Raised by {dispute.raisedByName} · {dateTime(dispute.createdAt)} · on {dispute.relatedEntryType}
          </p>
        </div>
        <StatusBadge status={dispute.status} />
      </div>

      {dispute.resolutionNote && (
        <div className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-800">
          Resolution: {dispute.resolutionNote}
        </div>
      )}

      <div className="space-y-2">
        <p className="text-xs font-medium uppercase text-gray-400">Thread</p>
        {dispute.comments.length === 0 && <p className="text-sm text-gray-400">No comments yet.</p>}
        {dispute.comments.map((c, i) => (
          <div key={i} className="rounded-lg bg-gray-50 px-3 py-2 text-sm">
            <span className="font-medium">{c.authorName}</span>{' '}
            <span className="text-xs text-gray-400">{dateTime(c.createdAt)}</span>
            <p className="text-gray-700">{c.body}</p>
          </div>
        ))}
      </div>

      {!terminal && (
        <div className="flex gap-2">
          <input
            className="input"
            placeholder="Add a comment…"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button className="btn-secondary" onClick={addComment}>
            <MessageSquare className="h-4 w-4" /> Comment
          </button>
        </div>
      )}

      {isAdmin && !terminal && (
        <div className="space-y-2 border-t border-gray-100 pt-3">
          <input
            className="input"
            placeholder="Resolution note (recorded with the corrective entry)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex flex-wrap gap-2">
            {dispute.status === 'OPEN' && (
              <button className="btn-secondary" onClick={() => transition('UNDER_REVIEW')}>
                <Eye className="h-4 w-4" /> Mark under review
              </button>
            )}
            <button className="btn-primary" onClick={() => transition('RESOLVED')}>
              <CheckCircle2 className="h-4 w-4" /> Resolve (writes corrective entry)
            </button>
            <button className="btn-danger-outline" onClick={() => transition('ESCALATED')}>
              <AlertTriangle className="h-4 w-4" /> Escalate
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Disputes() {
  const { id = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: disputes, isLoading } = useDisputes(id);
  const isAdmin = group?.myRole === 'ADMIN' || group?.myRole === 'CO_ADMIN';

  if (isLoading) return <Spinner />;

  return (
    <div className="space-y-4">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<Scale className="h-5 w-5" />}
        title="Disputes"
        subtitle={isAdmin ? 'Admin queue — resolve or escalate. Everyone in the group can see these.' : 'All disputes are visible to the whole group.'}
        action={
          <Link to={`/groups/${id}/disputes/new`} className="btn-primary">
            <Plus className="h-4 w-4" /> Raise a dispute
          </Link>
        }
      />
      {!disputes || disputes.length === 0 ? (
        <EmptyState
          icon={<Scale className="h-6 w-6" />}
          title="No disputes — all clear"
          message="If something looks wrong with a contribution or payout, anyone in the group can raise it here."
          action={
            <Link to={`/groups/${id}/disputes/new`} className="btn-secondary">
              <Plus className="h-4 w-4" /> Raise a dispute
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {disputes.map((d) => (
            <DisputeCard key={d.id} dispute={d} groupId={id} isAdmin={!!isAdmin} />
          ))}
        </div>
      )}
    </div>
  );
}
