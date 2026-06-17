import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { PiggyBank, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { api, apiErrorMessage } from '../lib/api';
import { ErrorNote, PageHeader } from '../components/ui';
import { money } from '../lib/format';

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().optional(),
  contributionAmount: z.coerce.number().positive('Must be greater than 0'),
  currency: z.string().min(1),
  frequency: z.enum(['weekly', 'monthly']),
  payoutMethod: z.enum(['FIXED', 'RANDOM']),
  gracePeriodDays: z.coerce.number().int().min(0),
  allowPartials: z.boolean(),
});
type FormValues = z.infer<typeof schema>;

export default function GroupNew() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const { register, handleSubmit, watch, trigger, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      currency: 'ZMW',
      frequency: 'monthly',
      payoutMethod: 'FIXED',
      gracePeriodDays: 2,
      allowPartials: true,
      contributionAmount: 200,
    },
  });

  const values = watch();

  const next = async () => {
    const ok = await trigger(['name', 'contributionAmount', 'currency']);
    if (ok) setStep(2);
  };

  const onSubmit = async (data: FormValues) => {
    setError(null);
    try {
      const { data: group } = await api.post('/groups', data);
      navigate(`/groups/${group.id}`);
    } catch (err) {
      setError(apiErrorMessage(err));
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader back="/groups" backLabel="My Groups" icon={<PiggyBank className="h-5 w-5" />} title="Create a group" subtitle={`Step ${step} of 2`} />
      <div className="mb-4 flex gap-2">
        {[1, 2].map((s) => (
          <div key={s} className={`h-1.5 flex-1 rounded-full ${s <= step ? 'bg-brand-500' : 'bg-gray-200'}`} />
        ))}
      </div>
      <form onSubmit={handleSubmit(onSubmit)} className="card space-y-4">
        {step === 1 && (
          <>
            <div>
              <label className="label">Group name</label>
              <input className="input" {...register('name')} placeholder="e.g. Soweto Market Women" />
              {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
            </div>
            <div>
              <label className="label">Description (optional)</label>
              <textarea className="input" rows={2} {...register('description')} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Contribution amount</label>
                <input type="number" step="0.01" className="input" {...register('contributionAmount')} />
                {errors.contributionAmount && (
                  <p className="mt-1 text-xs text-red-600">{errors.contributionAmount.message}</p>
                )}
              </div>
              <div>
                <label className="label">Currency</label>
                <input className="input" {...register('currency')} />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="button" className="btn-primary" onClick={next}>
                Next <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Frequency</label>
                <select className="input" {...register('frequency')}>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
              <div>
                <label className="label">Payout order</label>
                <select className="input" {...register('payoutMethod')}>
                  <option value="FIXED">Fixed (join order)</option>
                  <option value="RANDOM">Random draw at cycle start</option>
                </select>
              </div>
              <div>
                <label className="label">Grace period (days)</label>
                <input type="number" className="input" {...register('gracePeriodDays')} />
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" {...register('allowPartials')} />
                  Allow partial payments
                </label>
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-4 text-sm">
              <h3 className="mb-2 font-medium">Review</h3>
              <ul className="space-y-1 text-gray-600">
                <li>{values.name}</li>
                <li>{money(values.contributionAmount, values.currency)} · {values.frequency}</li>
                <li>Payout: {values.payoutMethod === 'FIXED' ? 'Fixed join order' : 'Random draw'}</li>
                <li>Grace period: {values.gracePeriodDays} days · Partials {values.allowPartials ? 'allowed' : 'blocked'}</li>
              </ul>
            </div>

            <ErrorNote message={error} />
            <div className="flex justify-between">
              <button type="button" className="btn-secondary" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button className="btn-primary" disabled={isSubmitting}>
                <Check className="h-4 w-4" />
                {isSubmitting ? 'Creating…' : 'Create group'}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
