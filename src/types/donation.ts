export type DonationPaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'USER_DROPPED';
export type DonationReceiptStatus = 'PENDING' | 'GENERATED' | 'FAILED' | 'REVOKED';
export type DonationEmailStatus = 'PENDING' | 'SENT' | 'FAILED';

export interface DonationCategory {
  id?: string;
  _id?: string;
  nameHindi: string;
  nameEnglish: string;
  slug: string;
  descriptionHindi?: string;
  descriptionEnglish?: string;
  image?: string;
  purpose?: string;
  suggestedAmounts?: number[];
  isActive?: boolean;
  displayOrder?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DonationDonor {
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface DonationCategorySnapshot {
  nameHindi: string;
  nameEnglish: string;
}

export interface DonationCreateInput {
  category: string;
  firstName: string;
  lastName: string;
  email: string;
  mobile: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  amount: number;
  message?: string;
  consent: boolean;
}

export interface DonationRecord {
  id?: string;
  _id?: string;
  donationReference: string;
  donor: DonationDonor;
  category?: string;
  categorySnapshot: DonationCategorySnapshot;
  message: string;
  amount: number;
  amountInPaise?: number;
  currency: string;
  paymentStatus: DonationPaymentStatus;
  receiptStatus: DonationReceiptStatus;
  emailStatus: DonationEmailStatus;
  cashfreeOrderId?: string;
  cashfreePaymentId?: string;
  paymentCompletedAt?: string | null;
  receiptNumber?: string | null;
  receiptGeneratedAt?: string | null;
  receiptAccessTokenRevoked?: boolean;
  totalAttempts?: number;
  lastPaymentAttemptAt?: string | null;
  refundAmount?: number;
  refundTransactionId?: string;
  auditEvents?: DonationAuditEvent[];
  createdAt?: string;
  updatedAt?: string;
}

export interface DonationAuditEvent {
  event: string;
  timestamp: string;
  source: string;
  details?: Record<string, unknown>;
}

// Sanitized public view returned by status/verify endpoints (no donor PII).
export interface DonationPublicStatus {
  donationReference: string;
  paymentStatus: DonationPaymentStatus;
  receiptStatus: DonationReceiptStatus;
  emailStatus: DonationEmailStatus;
  amount: number;
  currency: string;
  categorySnapshot: DonationCategorySnapshot;
  cashfreeOrderId?: string;
  cfOrderId?: string;
  cashfreePaymentId?: string;
  paymentCompletedAt?: string | null;
  receiptNumber?: string | null;
  totalAttempts?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface DonationConfig {
  minAmount: number;
  maxAmount: number;
}

export interface DonationPaymentResult {
  donationReference: string;
  orderId: string;
  cfOrderId?: string;
  paymentSessionId: string;
  checkoutMode: 'sandbox' | 'production';
  environment: 'SANDBOX' | 'PRODUCTION';
  amount: number;
  currency: string;
  category: DonationCategorySnapshot;
  totalAttempts?: number;
}

export interface DonationStats {
  totalSuccessfulDonations: number;
  totalSuccessfulAmount: number;
  pendingDonationAmount: number;
  failedDonationAmount: number;
  todaysDonations: number;
  thisMonthDonations: number;
  categoryWiseTotals: Array<{ category: string; total: number; count: number }>;
  dateWiseTotals: Array<{ date: string; total: number; count: number }>;
}

export interface AdminDonationListItem {
  id: string;
  donationReference: string;
  receiptNumber?: string | null;
  donorName: string;
  email: string;
  mobile: string;
  category: string;
  amount: number;
  paymentStatus: DonationPaymentStatus;
  receiptStatus: DonationReceiptStatus;
  emailStatus: DonationEmailStatus;
  paymentId?: string;
  date: string;
  totalAttempts?: number;
}

export interface DonationAmountOption {
  label: string;
  value: number;
  isCustom: boolean;
}

export const PREDEFINED_DONATION_AMOUNTS: DonationAmountOption[] = [
  { label: '₹501', value: 501, isCustom: false },
  { label: '₹1,001', value: 1001, isCustom: false },
  { label: '₹5,001', value: 5001, isCustom: false },
  { label: '₹11,000', value: 11000, isCustom: false },
  { label: '₹21,000', value: 21000, isCustom: false },
  { label: 'Custom Amount', value: 0, isCustom: true },
];
