import { useParams } from 'react-router-dom';
import { Users, Trash2 } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useGroup, useInvalidate, useMembers } from '../lib/hooks';
import { PageHeader, TableSkeleton, StatusBadge } from '../components/ui';
import { useToast } from '../components/Toast';
import { Role } from '../lib/types';

export default function Members() {
  const { id = '' } = useParams();
  const { data: group } = useGroup(id);
  const { data: members, isLoading } = useMembers(id);
  const invalidate = useInvalidate();
  const toast = useToast();

  const isAdmin = group?.myRole === 'ADMIN';

  const changeRole = async (memberId: string, role: Role) => {
    try {
      await api.patch(`/groups/${id}/members/${memberId}`, { role });
      invalidate(['members', 'group']);
      toast.success('Role updated');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  const remove = async (memberId: string) => {
    if (!confirm('Remove this member from the group?')) return;
    try {
      await api.delete(`/groups/${id}/members/${memberId}`);
      invalidate(['members']);
      toast.success('Member removed');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    }
  };

  if (isLoading) return <TableSkeleton />;

  return (
    <div className="space-y-4">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        icon={<Users className="h-5 w-5" />}
        title="Members & roles"
        subtitle={`${members?.filter((m) => m.active).length ?? 0} active members`}
      />
      {/* Desktop table */}
      <div className="card-pad-0 hidden overflow-x-auto md:block">
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Position</th>
              <th>Status</th>
              {isAdmin && <th className="text-right">Actions</th>}
            </tr>
          </thead>
          <tbody>
            {members?.map((m) => (
              <tr key={m.id} className={m.active ? '' : 'opacity-50'}>
                <td className="font-medium text-gray-900">{m.name}</td>
                <td className="whitespace-nowrap text-gray-500">{m.phone}</td>
                <td><StatusBadge status={m.role} dot={false} /></td>
                <td className="tabular-nums">{m.payoutPosition ?? '—'}</td>
                <td><StatusBadge status={m.active ? 'ACTIVE' : 'REMOVED'} /></td>
                {isAdmin && (
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <select
                        className="input max-w-[130px] py-1.5"
                        value={m.role}
                        onChange={(e) => changeRole(m.id, e.target.value as Role)}
                        disabled={!m.active}
                      >
                        <option value="MEMBER">Member</option>
                        <option value="CO_ADMIN">Co-admin</option>
                        <option value="ADMIN">Admin</option>
                      </select>
                      {m.active && (
                        <button className="btn-danger-outline btn-sm" onClick={() => remove(m.id)} title="Remove member">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile cards */}
      <div className="space-y-2 md:hidden">
        {members?.map((m) => (
          <div key={m.id} className={`card ${m.active ? '' : 'opacity-60'}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-50 text-sm font-semibold text-brand-700">
                  {m.payoutPosition ?? '—'}
                </span>
                <div>
                  <p className="font-medium text-gray-900">{m.name}</p>
                  <p className="text-xs text-gray-500">{m.phone}</p>
                </div>
              </div>
              <StatusBadge status={m.role} dot={false} />
            </div>
            {isAdmin && m.active && (
              <div className="mt-3 flex items-center gap-2 border-t border-gray-100 pt-3">
                <select
                  className="input py-2"
                  value={m.role}
                  onChange={(e) => changeRole(m.id, e.target.value as Role)}
                >
                  <option value="MEMBER">Member</option>
                  <option value="CO_ADMIN">Co-admin</option>
                  <option value="ADMIN">Admin</option>
                </select>
                <button className="btn-danger-outline shrink-0" onClick={() => remove(m.id)} title="Remove member">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
