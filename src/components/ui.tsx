import { ReactNode, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Inbox, Loader2, ShieldCheck, AlertCircle, ChevronLeft, ChevronRight, Check, Copy, X } from 'lucide-react';
import { statusColor } from '../lib/format';

const dotColor = (status: string): string => {
  switch (status) {
    case 'PAID':
    case 'CONFIRMED':
    case 'RESOLVED':
    case 'ACTIVE':
      return 'bg-green-500';
    case 'PARTIALLY_PAID':
    case 'DISBURSED':
    case 'UNDER_REVIEW':
    case 'SCHEDULED':
    case 'PAUSED':
      return 'bg-amber-500';
    case 'AWAITING_APPROVAL':
      return 'bg-violet-500';
    case 'DISPUTED':
    case 'ESCALATED':
    case 'PENDING':
    case 'REMOVED':
    case 'REJECTED':
      return 'bg-red-500';
    case 'OPEN':
      return 'bg-blue-500';
    default:
      return 'bg-gray-400';
  }
};

export const StatusBadge = ({ status, dot = true }: { status: string; dot?: boolean }) => (
  <span className={`badge ${statusColor(status)}`}>
    {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor(status)}`} />}
    {status.replace(/_/g, ' ')}
  </span>
);

export const Spinner = ({ label }: { label?: string }) => (
  <div className="flex flex-col items-center justify-center gap-2 py-16 text-gray-400">
    <Loader2 className="h-7 w-7 animate-spin text-brand-500" />
    {label && <span className="text-sm">{label}</span>}
  </div>
);

export const Skeleton = ({ className = '' }: { className?: string }) => (
  <div className={`skeleton ${className}`} />
);

export const CardGridSkeleton = ({ count = 4 }: { count?: number }) => (
  <div className="grid gap-4 sm:grid-cols-2">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className="card space-y-3">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-px w-full" />
        <Skeleton className="h-4 w-24" />
      </div>
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 6 }: { rows?: number }) => (
  <div className="list p-4">
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="h-4 flex-1" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

// iOS-style back affordance (chevron + label).
export const BackButton = ({ to, label = 'Back' }: { to?: string; label?: string }) => {
  const navigate = useNavigate();
  const cls = 'tap -ml-1 mb-1.5 inline-flex items-center text-[15px] font-medium text-brand-700 active:opacity-60';
  const inner = (
    <>
      <ChevronLeft className="h-5 w-5" />
      {label}
    </>
  );
  return to ? (
    <Link to={to} className={cls}>
      {inner}
    </Link>
  ) : (
    <button type="button" onClick={() => navigate(-1)} className={cls}>
      {inner}
    </button>
  );
};

// Large-title page header (iOS nav-bar style).
export const PageHeader = ({
  title,
  subtitle,
  action,
  back,
  backLabel,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  icon?: ReactNode; // accepted for compatibility; iOS large titles omit the icon
  back?: string | boolean;
  backLabel?: string;
}) => (
  <div className="mb-5">
    {back !== undefined && back !== false && (
      <BackButton to={typeof back === 'string' ? back : undefined} label={backLabel} />
    )}
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="text-[26px] font-bold leading-tight text-gray-900 sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-[15px] leading-snug text-gray-500">{subtitle}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap items-center gap-2 sm:pb-0.5">{action}</div>}
    </div>
  </div>
);

// ---- iOS grouped list ----
export const Section = ({
  header,
  footer,
  children,
  className = '',
}: {
  header?: string;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) => (
  <section className={`space-y-1.5 ${className}`}>
    {header && <p className="group-header">{header}</p>}
    <div className="list">{children}</div>
    {footer && <p className="group-footer">{footer}</p>}
  </section>
);

export const ListRow = ({
  icon,
  iconBg = '#8e8e93',
  title,
  subtitle,
  value,
  trailing,
  to,
  state,
  onClick,
  danger,
  showChevron,
}: {
  icon?: ReactNode;
  iconBg?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  value?: ReactNode;
  trailing?: ReactNode;
  to?: string;
  state?: unknown;
  onClick?: () => void;
  danger?: boolean;
  showChevron?: boolean;
}) => {
  const chevron = (to || onClick || showChevron) && !trailing;
  const inner = (
    <>
      {icon && (
        <span className="list-icon" style={{ backgroundColor: iconBg }}>
          {icon}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={`block truncate text-[15px] font-medium ${danger ? 'text-red-600' : 'text-gray-900'}`}>
          {title}
        </span>
        {subtitle && <span className="block truncate text-[13px] text-gray-500">{subtitle}</span>}
      </span>
      {value && <span className="shrink-0 text-[15px] tabular-nums text-gray-500">{value}</span>}
      {trailing}
      {chevron && <ChevronRight className="h-[18px] w-[18px] shrink-0 text-gray-300" />}
    </>
  );
  if (to) return <Link to={to} state={state} className="list-row">{inner}</Link>;
  if (onClick) return <button type="button" onClick={onClick} className="list-row">{inner}</button>;
  return <div className="list-row">{inner}</div>;
};

export const EmptyState = ({
  message,
  icon,
  title,
  action,
}: {
  message: string;
  icon?: ReactNode;
  title?: string;
  action?: ReactNode;
}) => (
  <div className="card flex flex-col items-center gap-3 py-12 text-center text-gray-500">
    <div className="rounded-full bg-gray-100 p-3.5 text-gray-400">{icon ?? <Inbox className="h-6 w-6" />}</div>
    {title && <p className="text-[17px] font-semibold text-gray-900">{title}</p>}
    <p className="max-w-sm text-[14px] leading-relaxed">{message}</p>
    {action && <div className="mt-1">{action}</div>}
  </div>
);

export const ErrorNote = ({ message }: { message?: string | null }) =>
  message ? (
    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-[14px] text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  ) : null;

export const SuccessNote = ({ message }: { message?: string | null }) =>
  message ? (
    <div className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 px-3.5 py-2.5 text-[14px] text-green-700">
      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  ) : null;

export const CopyButton = ({
  value,
  label = 'Copy',
  className = 'btn-tinted btn-sm',
}: {
  value: string;
  label?: string;
  className?: string;
}) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      /* clipboard may be blocked; ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button type="button" onClick={copy} className={className}>
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
      {copied ? 'Copied' : label}
    </button>
  );
};

export const RecordKeepingNote = () => (
  <div className="flex items-start gap-2 rounded-xl bg-brand-50 px-4 py-2.5 text-[13px] leading-snug text-brand-700">
    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
    <span>
      Chilimba records, it never holds money. All balances are <strong>declared</strong> — cash moves directly between
      members.
    </span>
  </div>
);
