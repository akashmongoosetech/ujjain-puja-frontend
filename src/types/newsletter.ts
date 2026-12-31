export type NewsletterStatus = 'ACTIVE' | 'UNSUBSCRIBED';
export type NewsletterSource = 'FOOTER';

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  status: NewsletterStatus;
  source: NewsletterSource;
  subscribedAt: string | null;
  unsubscribedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface NewsletterSummaryMetrics {
  total: number;
  active: number;
  unsubscribed: number;
}

export interface NewsletterListMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  summary: NewsletterSummaryMetrics;
}

export interface NewsletterApiResponse<T = undefined> {
  success: boolean;
  code?: string;
  message?: string;
  data?: T;
  meta?: NewsletterListMeta;
}
