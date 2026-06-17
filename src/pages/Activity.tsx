import { useParams } from 'react-router-dom';
import {
  History,
  ShieldCheck,
  ShieldAlert,
  UserPlus,
  UserCog,
  UserMinus,
  PiggyBank,
  Play,
  Square,
  ClipboardPlus,
  Send,
  CheckCircle2,
  XCircle,
  HandCoins,
  Scale,
  RefreshCw,
  Wrench,
  Flag,
} from 'lucide-react';
import { useActivity, useIntegrity } from '../lib/hooks';
import { EmptyState, PageHeader, TableSkeleton } from '../components/ui';
import { dateTime } from '../lib/format';
import { ActivityEntry } from '../lib/types';

// Human-readable label + icon per audited action.
const ACTIONS: Record<string, { label: string; icon: typeof History; tone: string }> = {
  GROUP_CREATED: { label: 'created the group', icon: PiggyBank, tone: 'text-brand-600 bg-brand-50' },
  GROUP_UPDATED: { label: 'updated group rules', icon: UserCog, tone: 'text-gray-600 bg-gray-100' },
  GROUP_CLOSED: { label: 'archived the group', icon: Square, tone: 'text-red-600 bg-red-50' },
  INVITE_REGENERATED: { label: 'regenerated the invite code', icon: RefreshCw, tone: 'text-gray-600 bg-gray-100' },
  MEMBER_JOINED: { label: 'joined the group', icon: UserPlus, tone: 'text-brand-600 bg-brand-50' },
  ROLE_CHANGED: { label: 'changed a member role', icon: UserCog, tone: 'text-amber-600 bg-amber-50' },
  MEMBER_REMOVED: { label: 'removed a member', icon: UserMinus, tone: 'text-red-600 bg-red-50' },
  CYCLE_STARTED: { label: 'started a cycle', icon: Play, tone: 'text-brand-600 bg-brand-50' },
  CYCLE_CLOSED: { label: 'closed a cycle', icon: Square, tone: 'text-gray-600 bg-gray-100' },
  CONTRIBUTION_RECORDED: { label: 'recorded a contribution', icon: ClipboardPlus, tone: 'text-brand-600 bg-brand-50' },
  CONTRIBUTION_SUBMITTED: { label: 'submitted a contribution for approval', icon: Send, tone: 'text-violet-600 bg-violet-50' },
  CONTRIBUTION_SELF_CONFIRMED: { label: 'confirmed their own contribution', icon: CheckCircle2, tone: 'text-brand-600 bg-brand-50' },
  CONTRIBUTION_APPROVED: { label: 'approved a contribution', icon: CheckCircle2, tone: 'text-brand-600 bg-brand-50' },
  CONTRIBUTION_REJECTED: { label: 'rejected a contribution', icon: XCircle, tone: 'text-red-600 bg-red-50' },
  CONTRIBUTION_CORRECTED: { label: 'recorded a corrective contribution', icon: Wrench, tone: 'text-amber-600 bg-amber-50' },
  PAYOUT_DISBURSED: { label: 'marked a payout disbursed', icon: HandCoins, tone: 'text-brand-600 bg-brand-50' },
  PAYOUT_CONFIRMED: { label: 'confirmed receipt of a payout', icon: CheckCircle2, tone: 'text-brand-600 bg-brand-50' },
  PAYOUT_CORRECTED: { label: 'recorded a corrective payout', icon: Wrench, tone: 'text-amber-600 bg-amber-50' },
  PAYOUT_AUTO_FLAGGED: { label: 'auto-flagged an unconfirmed payout', icon: Flag, tone: 'text-red-600 bg-red-50' },
  DISPUTE_RAISED: { label: 'raised a dispute', icon: Scale, tone: 'text-red-600 bg-red-50' },
  DISPUTE_UNDER_REVIEW: { label: 'marked a dispute under review', icon: Scale, tone: 'text-amber-600 bg-amber-50' },
  DISPUTE_RESOLVED: { label: 'resolved a dispute', icon: CheckCircle2, tone: 'text-brand-600 bg-brand-50' },
  DISPUTE_ESCALATED: { label: 'escalated a dispute', icon: ShieldAlert, tone: 'text-red-600 bg-red-50' },
};

const describe = (e: ActivityEntry) => ACTIONS[e.action] ?? { label: e.action.replace(/_/g, ' ').toLowerCase(), icon: History, tone: 'text-gray-600 bg-gray-100' };

const metaSummary = (m: Record<string, unknown> | null): string => {
  if (!m) return '';
  const parts: string[] = [];
  if (m.amount != null) parts.push(`amount ${m.amount}`);
  if (m.status) parts.push(String(m.status));
  if (m.to) parts.push(`→ ${m.to}`);
  if (m.reason) parts.push(String(m.reason));
  return parts.join(' · ');
};

export default function Activity() {
  const { id = '' } = useParams();
  const { data: entries, isLoading } = useActivity(id);
  const { data: integrity, isLoading: integrityLoading } = useIntegrity(id);

  return (
    <div className="space-y-4">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<History className="h-5 w-5" />}
        title="Group activity"
        subtitle="Every recorded action is visible to all members — full transparency."
      />

      {/* Tamper-evidence banner */}
      {integrityLoading ? (
        <div className="skeleton h-12 w-full rounded-xl" />
      ) : integrity ? (
        integrity.valid ? (
          <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-800">Records verified — tamper-evident</p>
              <p className="text-xs text-green-700">
                All {integrity.checked} ledger entries form an unbroken cryptographic chain. Any change made outside the
                app would be detected here.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
            <div>
              <p className="text-sm font-medium text-red-800">Integrity warning</p>
              <p className="text-xs text-red-700">
                The audit chain was altered at entry #{integrity.brokenAtSeq}. Records may have been tampered with
                outside the app — contact your group admin.
              </p>
            </div>
          </div>
        )
      ) : null}

      {isLoading ? (
        <TableSkeleton rows={6} />
      ) : !entries || entries.length === 0 ? (
        <EmptyState icon={<History className="h-6 w-6" />} message="No activity recorded yet." />
      ) : (
        <div className="card-pad-0 divide-y divide-gray-100">
          {entries.map((e) => {
            const d = describe(e);
            const meta = metaSummary(e.metadata);
            return (
              <div key={e.id} className="flex items-start gap-3 px-4 py-3">
                <span className={`mt-0.5 shrink-0 rounded-lg p-2 ${d.tone}`}>
                  <d.icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-800">
                    <span className="font-medium text-gray-900">{e.actorName}</span> {d.label}
                    {meta && <span className="text-gray-500"> · {meta}</span>}
                  </p>
                  <p className="text-xs text-gray-400">{dateTime(e.createdAt)}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
