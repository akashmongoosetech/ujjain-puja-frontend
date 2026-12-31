export type KundliPaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED' | 'REFUNDED';

export type KundliRequestStatus =
  | 'PENDING_PAYMENT'
  | 'NEW'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'DELIVERED'
  | 'CANCELLED';

export type BirthTimePeriod = 'AM' | 'PM';

export interface KundliServiceSettings {
  enabled: boolean;
  priceInr: number;
  currency: 'INR';
  heroHeading: string;
  heroSubheading: string;
  heroDescription: string;
  ctaText: string;
  expectedDeliveryMessage: string;
  supportPhone: string;
  supportEmail: string;
  serviceDescription: string;
  paymentGatewayConfigured?: boolean;
  gatewayEnvironment?: 'SANDBOX' | 'PRODUCTION';
  updatedAt?: string;
}

export interface KundliStatusHistoryEntry {
  oldStatus: string;
  newStatus: string;
  updatedByRole?: 'USER' | 'ADMIN' | 'SYSTEM';
  updatedByName?: string;
  updatedAt: string;
  note: string;
}

export interface KundliPaymentAttempt {
  orderId: string;
  cfOrderId?: string;
  cfPaymentId?: string;
  amount: number;
  currency: string;
  status: KundliPaymentStatus;
  attemptNumber: number;
  paymentChannel?: string;
  bankReference?: string;
  gatewayStatus?: string;
  failureReason?: string;
  paidAt?: string | null;
  verifiedAt?: string | null;
  createdAt?: string;
}

export interface KundliRequestRecord {
  id: string;
  requestId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // Literal YYYY-MM-DD (no TZ conversion)
  birthTime: string; // Literal 12-hour HH:MM
  birthTimePeriod: BirthTimePeriod;
  placeOfBirth: string;
  additionalQuestion: string;
  amount: number;
  currency: 'INR';
  paymentStatus: KundliPaymentStatus;
  requestStatus: KundliRequestStatus;
  paymentOrderId: string;
  paymentReference: string;
  paymentMethod: string;
  paymentChannel: string;
  lastFailureReason: string;
  paidAt: string | null;
  processingAt: string | null;
  completedAt: string | null;
  deliveredAt: string | null;
  deliveryMessage: string;
  deliveryUrl: string;
  statusHistory: KundliStatusHistoryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface AdminKundliRequestRecord extends KundliRequestRecord {
  cfOrderId?: string;
  cfPaymentId?: string;
  bankReference?: string;
  gatewayEnvironment?: 'SANDBOX' | 'PRODUCTION';
  paymentVerifiedAt?: string | null;
  paymentAttempts: KundliPaymentAttempt[];
  adminNotes: string;
  assignedAdminName?: string;
  user: {
    id: string;
    name: string;
    email: string;
    mobile: string;
  };
}

export interface KundliSummaryMetrics {
  totalRequests: number;
  pendingPayment: number;
  newCount: number;
  processingCount: number;
  completedCount: number;
  deliveredCount: number;
  paidRevenue: number;
}

export interface CreateKundliRequestPayload {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  birthTime: string;
  birthTimePeriod: BirthTimePeriod;
  placeOfBirth: string;
  additionalQuestion?: string;
}

export interface KundliPaymentOrderResponse {
  requestId: string;
  orderId: string;
  cfOrderId: string;
  paymentSessionId: string;
  checkoutMode: 'sandbox' | 'production';
  environment: 'SANDBOX' | 'PRODUCTION';
  amount: number;
  currency: string;
  reused: boolean;
}
