import { Link } from 'react-router-dom';
import { CheckCircle, Clock, User, Mail, Bell } from 'lucide-react';
import type { AppNotification } from '../../auth/authTypes';

interface NotificationItemProps {
  notification: AppNotification;
  onMarkRead: (id: string) => void;
  onClick?: (notification: AppNotification) => void;
}

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  PUJA_BOOKING: Bell,
  TAXI_BOOKING: User,
  LONG_DISTANCE_CAB: Clock,
  KUNDLI_REQUEST: Mail,
  BOOKING_STATUS_UPDATE: Clock,
  PAYMENT_SUCCESS: CheckCircle,
  PAYMENT_FAILED: Bell,
  PAYMENT_PENDING: Clock,
  GENERAL: Bell,
};

const CATEGORY_COLORS: Record<string, string> = {
  PUJA_BOOKING: '#E87516',
  TAXI_BOOKING: '#701F27',
  LONG_DISTANCE_CAB: '#701F27',
  KUNDLI_REQUEST: '#35251D',
  BOOKING_STATUS_UPDATE: '#E87516',
  PAYMENT_SUCCESS: '#15803d',
  PAYMENT_FAILED: '#dc2626',
  PAYMENT_PENDING: '#d97706',
  GENERAL: '#665045',
};

export function NotificationItem({
  notification,
  onMarkRead,
  onClick,
}: NotificationItemProps) {
  const categoryKey = notification.category || 'GENERAL';
  const Icon = CATEGORY_ICONS[categoryKey] || Bell;
  const color = CATEGORY_COLORS[categoryKey] || '#665045';

  const handleClick = () => {
    if (!notification.read) {
      onMarkRead(notification.id);
    }
    onClick?.(notification);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`flex items-start gap-3 p-3 rounded-lg border transition-colors hover:bg-[#FBF2E4] ${notification.read ? 'bg-[#FAFAF9]/50 text-[#665045]' : 'bg-white text-[#35251D] border-[#E8D9C3]'}`}
    >
      <div className={`p-2 rounded bg-[#FFFFFF]/40 text-${color === '#15803d' ? 'green' : color === '#dc2626' ? 'red' : color === '#d97706' ? 'amber' : 'orange'}-500 shrink-0`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold leading-tight truncate">
          {notification.title}
        </p>
        <p className="text-xs text-[#665045] mt-0.5 line-clamp-2">{notification.message}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[10px] uppercase tracking-wider text-[#9a836d]">
            {new Date(notification.createdAt).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {!notification.read && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#E87516]" />
          )}
        </div>
      </div>
    </button>
  );
}
