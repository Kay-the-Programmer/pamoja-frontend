import { Link } from 'react-router-dom';
import { Plus, UserPlus, Users, CalendarClock, ChevronRight, PiggyBank } from 'lucide-react';
import { useGroups } from '../lib/hooks';
import { CardGridSkeleton, EmptyState, PageHeader, RecordKeepingNote, StatusBadge } from '../components/ui';
import { date, money } from '../lib/format';

export default function Groups() {
  const { data: groups, isLoading } = useGroups();

  return (
    <div className="space-y-5">
      <PageHeader
        icon={<PiggyBank className="h-5 w-5" />}
        title="My Groups"
        subtitle="Rotating savings groups you belong to"
        action={
          <>
            <Link to="/groups/join" className="btn-secondary">
              <UserPlus className="h-4 w-4" />
              Join group
            </Link>
            <Link to="/groups/new" className="btn-primary">
              <Plus className="h-4 w-4" />
              Create group
            </Link>
          </>
        }
      />
      <RecordKeepingNote />
      {isLoading ? (
        <CardGridSkeleton />
      ) : !groups || groups.length === 0 ? (
        <EmptyState
          icon={<PiggyBank className="h-6 w-6" />}
          title="Start your first chilimba"
          message="Create a savings group and invite members, or join an existing one with an invite code."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/groups/new" className="btn-primary">
                <Plus className="h-4 w-4" /> Create group
              </Link>
              <Link to="/groups/join" className="btn-secondary">
                <UserPlus className="h-4 w-4" /> Join group
              </Link>
            </div>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {groups.map((g) => (
            <Link key={g.id} to={`/groups/${g.id}`} className="card group transition hover:border-brand-200 hover:shadow-md">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-semibold text-gray-900">{g.name}</h3>
                <StatusBadge status={g.role} dot={false} />
              </div>
              <p className="mt-1 text-sm font-medium text-brand-700">
                {money(g.contributionAmount, g.currency)}{' '}
                <span className="font-normal text-gray-400">/ {g.frequency}</span>
              </p>
              <dl className="mt-4 space-y-2 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-gray-400" />
                  <span>{g.memberCount} members</span>
                </div>
                <div className="flex items-center gap-2">
                  <CalendarClock className="h-4 w-4 text-gray-400" />
                  <span>Next due {date(g.nextDueDate)}</span>
                </div>
              </dl>
              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm font-medium text-brand-700">
                <span>Open group</span>
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
