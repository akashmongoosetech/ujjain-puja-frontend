export type PaymentStatus =
  | 'PENDING'
  | 'PAID'
  | 'FAILED'
  | 'CANCELLED'
  | 'REFUNDED'
  | 'PAYMENT_DUE';

export type PaymentGateway = 'cashfree' | 'cash' | 'manual';

export type PaymentChoice = 'CASHFREE' | 'CASH';

export interface PaymentGatewayConfig {
  provider: 'cashfree';
  configured: boolean;
  environment: 'SANDBOX' | 'PRODUCTION';
  checkoutMode: 'sandbox' | 'production';
}

export interface CreateCashfreeOrderResponse {
  paymentRecordId: string;
  orderId: string;
  cfOrderId?: string;
  paymentSessionId: string;
  checkoutMode: 'sandbox' | 'production';
  environment: 'SANDBOX' | 'PRODUCTION';
  amount: number;
  currency: string;
  bookingId: string;
  pujaMode: 'ONLINE' | 'OFFLINE';
  reused?: boolean;
}

export interface PaymentRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  user?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
  } | string;
  booking?: {
    bookingId?: string;
    pujaName?: string;
    packageName?: string;
    pujaMode?: 'ONLINE' | 'OFFLINE';
    preferredDate?: string;
    preferredTime?: string;
    status?: string;
    paymentStatus?: string;
    amount?: number;
  };
  pujaMode: 'ONLINE' | 'OFFLINE';
  gateway: PaymentGateway;
  orderId: string;
  cfOrderId?: string;
  cfPaymentId?: string;
  transactionReference?: string;
  bankReference?: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  paymentChannel?: string;
  status: PaymentStatus;
  attemptNumber?: number;
  failureReason?: string;
  gatewayEnvironment?: 'SANDBOX' | 'PRODUCTION' | 'OFFLINE';
  gatewayStatus?: string;
  safeMetadata?: {
    cfOrderId?: string;
    orderStatus?: string;
    paymentGroup?: string;
    paymentChannelSummary?: string;
    paymentMessage?: string;
    paymentTime?: string;
    bankReference?: string;
  } | null;
  paidAt?: string | null;
  verifiedAt?: string | null;
  lastReconciledAt?: string | null;
  webhookVerified?: boolean;
  cashReceivedByName?: string;
  cashReceivedAt?: string | null;
  cashReceiptNote?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface AdminPaymentsSummary {
  totalPaid: number;
  pendingOnline: number;
  pendingCash: number;
  failedCount: number;
  refundedTotal: number;
}
