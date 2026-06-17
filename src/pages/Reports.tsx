import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { FileText, FileSpreadsheet } from 'lucide-react';
import { useGroup } from '../lib/hooks';
import { ErrorNote, PageHeader, Section, ListRow, Spinner } from '../components/ui';
import { downloadFile } from '../lib/download';
import { apiErrorMessage } from '../lib/api';

export default function Reports() {
  const { id = '' } = useParams();
  const { data: group, isLoading } = useGroup(id);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  if (isLoading) return <Spinner />;

  const run = async (key: string, fn: () => Promise<void>) => {
    setError(null);
    setBusy(key);
    try {
      await fn();
    } catch (err) {
      setError(apiErrorMessage(err));
    } finally {
      setBusy(null);
    }
  };

  const range = () => ({
    ...(from ? { from: new Date(from).toISOString() } : {}),
    ...(to ? { to: new Date(to).toISOString() } : {}),
  });

  const groupReport = (format: 'pdf' | 'csv') =>
    run(`group-${format}`, () =>
      downloadFile(`/groups/${id}/report`, `group-report-${group?.name}.${format}`, { format, ...range() })
    );

  const myReport = (format: 'pdf' | 'csv') =>
    run(`me-${format}`, () =>
      downloadFile('/users/me/report', `my-statement-${group?.name}.${format}`, { groupId: id, format })
    );

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <PageHeader
        back={`/groups/${id}`}
        backLabel="Dashboard"
        title="Reports"
        subtitle="Download records as PDF or CSV"
      />
      <ErrorNote message={error} />

      <Section header="Date range" footer="Applies to the group ledger export below.">
        <div className="list-row gap-3">
          <div className="flex-1">
            <label className="label">From</label>
            <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="flex-1">
            <label className="label">To</label>
            <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
      </Section>

      <Section header="Group ledger" footer="Every contribution and payout in the group.">
        <ListRow icon={<FileText className="h-[18px] w-[18px]" />} iconBg="#ff3b30" title={busy === 'group-pdf' ? 'Preparing…' : 'Download PDF'} onClick={() => groupReport('pdf')} />
        <ListRow icon={<FileSpreadsheet className="h-[18px] w-[18px]" />} iconBg="#34c759" title={busy === 'group-csv' ? 'Preparing…' : 'Download CSV'} onClick={() => groupReport('csv')} />
      </Section>

      <Section header="My statement" footer="Your contributions and payouts in this group, with totals.">
        <ListRow icon={<FileText className="h-[18px] w-[18px]" />} iconBg="#ff3b30" title={busy === 'me-pdf' ? 'Preparing…' : 'Download PDF'} onClick={() => myReport('pdf')} />
        <ListRow icon={<FileSpreadsheet className="h-[18px] w-[18px]" />} iconBg="#34c759" title={busy === 'me-csv' ? 'Preparing…' : 'Download CSV'} onClick={() => myReport('csv')} />
      </Section>
    </div>
  );
}
