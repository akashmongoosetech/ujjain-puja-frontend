import type { AccountStatus, BookingWorkflowStatus, DemoPaymentStatus } from '../../auth/authTypes';

const BOOKING_STATUS_META: Record<
  BookingWorkflowStatus,
  { label: string; className: string }
> = {
  PENDING_PAYMENT: { label: 'Pending Payment', className: 'bg-amber-50 text-amber-900 border-amber-300' },
  PENDING: { label: 'Pending Review', className: 'bg-amber-50 text-amber-800 border-amber-200' },
  UNDER_REVIEW: { label: 'Under Review', className: 'bg-orange-50 text-orange-800 border-orange-200' },
  CONFIRMED: { label: 'Confirmed', className: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  PANDIT_ASSIGNED: { label: 'Pandit Assigned', className: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  SCHEDULED: { label: 'Scheduled', className: 'bg-sky-50 text-sky-800 border-sky-200' },
  IN_PROGRESS: { label: 'In Progress', className: 'bg-[#E87516]/12 text-[#9A4707] border-[#E87516]/35' },
  COMPLETED: { label: 'Completed', className: 'bg-teal-50 text-teal-800 border-teal-200' },
  REJECTED: { label: 'Rejected', className: 'bg-rose-50 text-rose-800 border-rose-200' },
  CANCELLED: { label: 'Cancelled', className: 'bg-stone-100 text-stone-700 border-stone-200' },
};

export function BookingStatusBadge({ status }: { status: BookingWorkflowStatus }) {
  const meta = BOOKING_STATUS_META[status] ?? {
    label: status,
    className: 'bg-stone-100 text-stone-700 border-stone-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

export function AccountStatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${
        status === 'ACTIVE'
          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
          : 'bg-stone-100 text-stone-700 border-stone-200'
      }`}
    >
      {status === 'ACTIVE' ? 'Active' : 'Inactive'}
    </span>
  );
}

export function PaymentStatusBadge({ status }: { status: DemoPaymentStatus | string }) {
  const map: Record<string, { label: string; cls: string }> = {
    PENDING: { label: 'Pending', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    PAYMENT_DUE: { label: 'Cash Due', cls: 'bg-orange-50 text-orange-900 border-orange-300' },
    PAID: { label: 'Paid', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    FAILED: { label: 'Failed', cls: 'bg-rose-50 text-rose-800 border-rose-200' },
    CANCELLED: { label: 'Cancelled', cls: 'bg-stone-100 text-stone-700 border-stone-300' },
    REFUNDED: { label: 'Refunded', cls: 'bg-stone-100 text-stone-700 border-stone-200' },
    DEMO_PENDING: { label: 'Pending (Demo)', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
    DEMO_PAID: { label: 'Paid (Demo)', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
    DEMO_REFUNDED: { label: 'Refunded (Demo)', cls: 'bg-stone-100 text-stone-700 border-stone-200' },
  };
  const info = map[status] ?? {
    label: status || 'Pending',
    cls: 'bg-stone-100 text-stone-700 border-stone-200',
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border whitespace-nowrap ${info.cls}`}>
      {info.label}
    </span>
  );
}
