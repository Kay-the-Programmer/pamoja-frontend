import { useEffect, useState } from 'react';
import { Phone, Check } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { useAuth } from '../lib/auth';
import { PageHeader, Section, ListRow, Spinner } from '../components/ui';
import { useToast } from '../components/Toast';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState('');
  const [language, setLanguage] = useState('en');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setLanguage(user.language);
    }
  }, [user]);

  if (!user) return <Spinner />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      await api.patch('/users/me', { name, language });
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(apiErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <form onSubmit={save} className="mx-auto max-w-lg space-y-6">
      <PageHeader back title="Profile" />

      <div className="flex flex-col items-center gap-3 pt-2">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-2xl font-semibold text-white shadow-sm">
          {initials}
        </div>
        <p className="text-[17px] font-semibold text-gray-900">{user.name}</p>
      </div>

      <Section header="Account">
        <ListRow icon={<Phone className="h-[18px] w-[18px]" />} iconBg="#34c759" title="Phone" value={user.phone} />
      </Section>

      <Section header="Details" footer="Your language preference is stored for when more languages are added.">
        <div className="list-row flex-col items-stretch gap-1.5 py-3">
          <label className="label">Name</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="list-row flex-col items-stretch gap-1.5 py-3">
          <label className="label">Language</label>
          <select className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
            <option value="en">English</option>
            <option value="ny">Chichewa / Nyanja</option>
            <option value="bem">Bemba</option>
          </select>
        </div>
      </Section>

      <button className="btn-primary w-full" disabled={busy}>
        <Check className="h-4 w-4" /> {busy ? 'Saving…' : 'Save changes'}
      </button>
    </form>
  );
}
