export const money = (amount: string | number, currency = 'ZMW') =>
  `${currency} ${Number(amount).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

export const date = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—';

export const dateTime = (d: string | Date | null | undefined) =>
  d ? new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export const statusColor = (status: string): string => {
  switch (status) {
    case 'PAID':
    case 'CONFIRMED':
    case 'RESOLVED':
      return 'bg-green-100 text-green-800';
    case 'PARTIALLY_PAID':
    case 'DISBURSED':
    case 'UNDER_REVIEW':
    case 'SCHEDULED':
      return 'bg-amber-100 text-amber-800';
    case 'AWAITING_APPROVAL':
      return 'bg-violet-100 text-violet-800';
    case 'DISPUTED':
    case 'ESCALATED':
    case 'REJECTED':
      return 'bg-red-100 text-red-800';
    case 'CORRECTED':
      return 'bg-gray-200 text-gray-600';
    case 'OPEN':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-700';
  }
};
