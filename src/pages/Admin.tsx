import { Navigate } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  PiggyBank,
  Wallet,
  Repeat,
  Scale,
  UserCheck,
  TrendingUp,
} from 'lucide-react';
import { useAuth } from '../lib/auth';
import { useAdminStats } from '../lib/hooks';
import { EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';
import { date } from '../lib/format';

const Stat = ({
  icon,
  label,
  value,
  sub,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  sub?: string;
}) => (
  <div className="card">
    <div className="flex items-center justify-between">
      <span className="rounded-lg bg-brand-50 p-2 text-brand-600">{icon}</span>
    </div>
    <p className="mt-3 text-3xl font-semibold tabular-nums text-gray-900">{value}</p>
    <p className="text-sm text-gray-500">{label}</p>
    {sub && <p className="mt-1 text-xs text-gray-400">{sub}</p>}
  </div>
);

export default function Admin() {
  const { user } = useAuth();
  const isSuper = !!user?.isSuperAdmin;
  const { data: stats, isLoading } = useAdminStats(isSuper);

  if (user && !isSuper) return <Navigate to="/groups" replace />;
  if (isLoading || !stats) return <Spinner label="Loading platform metrics…" />;

  return (
    <div className="space-y-6">
      <PageHeader
        back="/groups"
        backLabel="My Groups"
        icon={<ShieldCheck className="h-5 w-5" />}
        title="Platform overview"
        subtitle="How many people are using Chilimba Digital"
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          icon={<Users className="h-5 w-5" />}
          label="Total users"
          value={stats.users.total}
          sub={`+${stats.users.newThisWeek} this week · +${stats.users.newThisMonth} this month`}
        />
        <Stat
          icon={<UserCheck className="h-5 w-5" />}
          label="Active today"
          value={stats.users.activeToday}
          sub="took an action in the last 24h"
        />
        <Stat
          icon={<PiggyBank className="h-5 w-5" />}
          label="Groups"
          value={stats.groups.total}
          sub={`${stats.groups.active} active · ${stats.groups.activeCycles} running cycles`}
        />
        <Stat
          icon={<TrendingUp className="h-5 w-5" />}
          label="Avg. group size"
          value={stats.groups.avgSize}
          sub={`${stats.memberships.active} active memberships`}
        />
        <Stat
          icon={<Wallet className="h-5 w-5" />}
          label="Contributions"
          value={stats.contributions.total}
          sub={`${stats.contributions.settled} settled · ${stats.contributions.pendingApproval} awaiting approval`}
        />
        <Stat
          icon={<Repeat className="h-5 w-5" />}
          label="Payouts"
          value={stats.payouts.total}
          sub={`${stats.payouts.confirmed} confirmed`}
        />
        <Stat
          icon={<Scale className="h-5 w-5" />}
          label="Disputes"
          value={stats.disputes.total}
          sub={`${stats.disputes.open} open`}
        />
      </div>

      <div className="card-pad-0">
        <h3 className="border-b border-gray-100 px-4 py-3 section-title">Newest groups</h3>
        {stats.recentGroups.length === 0 ? (
          <EmptyState message="No groups yet." icon={<PiggyBank className="h-6 w-6" />} />
        ) : (
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Group</th>
                  <th>Members</th>
                  <th>Status</th>
                  <th>Created</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentGroups.map((g) => (
                  <tr key={g.id}>
                    <td className="font-medium text-gray-900">{g.name}</td>
                    <td className="tabular-nums">{g.memberCount}</td>
                    <td><StatusBadge status={g.status} /></td>
                    <td className="whitespace-nowrap text-gray-500">{date(g.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-gray-400">
        Updated {new Date(stats.generatedAt).toLocaleTimeString()} · auto-refreshes
      </p>
    </div>
  );
}
