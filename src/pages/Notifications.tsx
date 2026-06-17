import { Bell, Repeat, Scale, Clock, ClipboardCheck } from 'lucide-react';
import { api } from '../lib/api';
import { useInvalidate, useNotifications } from '../lib/hooks';
import { EmptyState, PageHeader, Spinner } from '../components/ui';
import { dateTime } from '../lib/format';

const meta = (type: string): { icon: typeof Bell; bg: string } => {
  if (type === 'PAYOUT_ALERT') return { icon: Repeat, bg: '#198047' };
  if (type === 'DISPUTE_UPDATE') return { icon: Scale, bg: '#ff3b30' };
  if (type === 'APPROVAL_REQUEST') return { icon: ClipboardCheck, bg: '#af52de' };
  return { icon: Clock, bg: '#ff9500' };
};

export default function NotificationsPage() {
  const { data, isLoading } = useNotifications();
  const invalidate = useInvalidate();

  const markRead = async (id: string) => {
    await api.patch(`/notifications/${id}/read`);
    invalidate(['notifications']);
  };

  if (isLoading) return <Spinner />;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader back title="Notifications" subtitle={data && data.unread > 0 ? `${data.unread} unread` : 'All caught up'} />
      {!data || data.notifications.length === 0 ? (
        <EmptyState title="Nothing here yet" message="Reminders, payout alerts and dispute updates will appear here." icon={<Bell className="h-6 w-6" />} />
      ) : (
        <div className="list">
          {data.notifications.map((n) => {
            const m = meta(n.type);
            const Icon = m.icon;
            return (
              <button
                key={n.id}
                onClick={() => !n.readAt && markRead(n.id)}
                className={`list-row text-left ${n.readAt ? '' : 'bg-brand-50/40'}`}
              >
                <span className="list-icon" style={{ backgroundColor: m.bg }}>
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] leading-snug text-gray-900">
                    {n.payload?.message ?? n.type.replace(/_/g, ' ')}
                  </span>
                  <span className="mt-0.5 block text-[12px] text-gray-400">{dateTime(n.createdAt)}</span>
                </span>
                {!n.readAt && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 self-start rounded-full bg-brand-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
