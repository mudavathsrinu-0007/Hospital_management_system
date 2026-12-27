import { formatStatus } from '../../utils/formatters';

interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLES: Record<string, string> = {
  ACTIVE: 'bg-blue-50 text-[#2546c4]',
  BOOKED: 'bg-blue-50 text-[#2546c4]',
  AVAILABLE: 'bg-emerald-50 text-emerald-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  APPROVED: 'bg-emerald-50 text-emerald-700',
  SUCCESS: 'bg-emerald-50 text-emerald-700',
  PENDING: 'bg-amber-50 text-amber-700',
  RESCHEDULED: 'bg-amber-50 text-amber-700',
  CANCELLED: 'bg-rose-50 text-rose-700',
  REJECTED: 'bg-rose-50 text-rose-700',
  FAILED: 'bg-rose-50 text-rose-700',
  NO_SHOW: 'bg-slate-100 text-slate-700',
  INACTIVE: 'bg-rose-50 text-rose-700',
};

const StatusBadge = ({ status }: StatusBadgeProps) => {
  const style =
    STATUS_STYLES[status.toUpperCase()] ?? 'bg-slate-100 text-slate-700';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {formatStatus(status)}
    </span>
  );
};

export default StatusBadge;
