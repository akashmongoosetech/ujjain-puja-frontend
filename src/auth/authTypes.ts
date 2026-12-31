export type UserRole = 'USER' | 'ADMIN';

export type AccountStatus = 'ACTIVE' | 'INACTIVE';

export type BookingWorkflowStatus =
  | 'PENDING_PAYMENT'
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'CONFIRMED'
  | 'PANDIT_ASSIGNED'
  | 'SCHEDULED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED';

export type DemoPaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PAYMENT_DUE'
  | 'DEMO_PENDING'
  | 'DEMO_PAID'
  | 'DEMO_REFUNDED';

export interface UserAccount {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  avatarUrl?: string;
  role: 'USER';
  status: AccountStatus;
  isEmailVerified?: boolean; // undefined on legacy seed accounts treated as verified
  emailOtpHash?: string;
  emailOtpSalt?: string;
  emailOtpExpiresAt?: number;
  emailOtpAttempts?: number;
  emailOtpLastSentAt?: number;
  deletedAt?: string;
  passwordHash: string;
  salt: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAccount {
  id: string;
  username: string;
  fullName: string;
  email: string;
  mobile: string;
  title: string;
  role: 'ADMIN';
  status: AccountStatus;
  passwordHash: string;
  salt: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address: string;
  avatarUrl?: string;
  role: 'USER';
  status: AccountStatus;
  isEmailVerified?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SafeAdmin {
  id: string;
  username: string;
  fullName: string;
  email: string;
  mobile: string;
  title: string;
  role: 'ADMIN';
  status: AccountStatus;
  createdAt: string;
}

export interface AuthSession {
  token: string;
  accountId: string;
  role: UserRole;
  rememberMe: boolean;
  issuedAt: number;
  expiresAt: number;
}

export interface PanditRecord {
  id: string;
  name: string;
  avatarUrl: string;
  experienceYears: number;
  specialization: string[];
  languages: string[];
  mobile: string;
  address: string;
  availability: 'AVAILABLE' | 'BUSY' | 'ON_LEAVE';
  status: AccountStatus;
  bio: string;
  createdAt: string;
}

export interface BookingTimelineEntry {
  id: string;
  status: BookingWorkflowStatus;
  timestamp: string;
  actor: string;
  remark: string;
}

export interface OnlineBookingDetails {
  meetingLink?: string;
  streamingPlatform?: string;
  instructions?: string;
  onlineStatus: 'NOT_STARTED' | 'LINK_SHARED' | 'LIVE' | 'COMPLETED';
}

export interface OfflineBookingDetails {
  locationDetails: string;
  attendanceStatus: 'EXPECTED' | 'CHECKED_IN' | 'ABSENT' | 'COMPLETED';
  physicalInstructions?: string;
}

export interface ManagedBooking {
  bookingId: string;
  userId: string;
  userName: string;
  pujaId: string;
  pujaSlug: string;
  pujaName: string;
  packageId: string;
  packageName: string;
  pujaMode?: 'ONLINE' | 'OFFLINE'; // Optional for backward compatibility with legacy records
  pujaModeLabel?: 'Online Puja' | 'Offline Puja';
  preferredDate: string; // YYYY-MM-DD
  preferredTime: 'Morning' | 'Afternoon' | 'Evening';
  devoteeDetails: {
    fullName: string;
    mobile: string;
    whatsapp: string;
    email: string;
    gotra?: string;
    city: string;
    state: string;
    country: string;
    devoteeCount: number;
    locationPreference: string;
    priestPreference: string;
    specialRequirements?: string;
  };
  onlineDetails?: OnlineBookingDetails;
  offlineDetails?: OfflineBookingDetails;
  status: BookingWorkflowStatus;
  assignedPanditId?: string;
  /** Populated pandit object when the backend includes it (user views). */
  assignedPandit?: PanditRecord;
  confirmedDate?: string;
  confirmedTime?: string;
  baseAmount: number;
  arrangementFee: number;
  taxAmount: number;
  amount: number;
  paymentStatus: DemoPaymentStatus;
  paymentMethod?: 'CASHFREE' | 'CASH' | 'UPI' | 'CARD' | 'NET_BANKING' | 'CASH_AT_TEMPLE' | 'DEMO_UNSPECIFIED';
  latestOrderId?: string;
  latestPaymentRef?: string;
  paymentVerifiedAt?: string;
  cashReceivedByName?: string;
  cashReceivedAt?: string;
  customerRemarks: string;
  internalNotes: string; // Admin-only private note; never rendered to USER role
  timeline: BookingTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  recipientRole: UserRole;
  recipientId: string; // User ID or 'ALL_ADMINS'
  title: string;
  message: string;
  category?: string;
  type?: string;
  bookingId?: string;
  read: boolean;
  createdAt: string;
}

export interface PlatformSettings {
  platformName: string;
  supportPhone: string;
  supportEmail: string;
  taxRatePercent: number;
  arrangementFeeInr: number;
  maintenanceMode: boolean;
  allowNewRegistrations: boolean;
  announcementBanner: string;
}
