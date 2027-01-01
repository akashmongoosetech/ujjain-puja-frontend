export type ChatSender = 'USER' | 'ASSISTANT';

export type CustomerQueryStatus = 'PENDING' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface ChatSourceRef {
  sourceType: 'PUJA' | 'CATEGORY' | 'PANDIT' | 'FAQ' | 'SETTING' | 'POLICY';
  sourceId: string;
  title: string;
  slug?: string;
  href?: string;
  score?: number;
  sourceUpdatedAt?: string | null;
}

export interface ChatFallbackContact {
  contactNumber: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappConfigured: boolean;
  whatsappHref: string;
  supportEmail: string;
  emailHref: string;
  fallbackMessage: string;
}

export type ChatIntent =
  | 'greeting'
  | 'farewell'
  | 'thanks'
  | 'general_conversation'
  | 'puja_information'
  | 'puja_pricing'
  | 'puja_categories'
  | 'booking_information'
  | 'online_offline_booking'
  | 'pandit_information'
  | 'payment_information'
  | 'donation_information'
  | 'booking_status'
  | 'payment_status'
  | 'website_navigation'
  | 'contact_request'
  | 'unknown';

export interface ChatMessageItem {
  id: string;
  sessionId: string;
  sender: ChatSender;
  content: string;
  sources?: ChatSourceRef[];
  confidence?: number | null;
  isFallback?: boolean;
  fallbackContact?: ChatFallbackContact | null;
  originalQuery?: string;
  failed?: boolean;
  errorMessage?: string;
  streaming?: boolean;
  searchEngine?: string;
  createdAt: string;
  intent?: ChatIntent;
  requiresHumanSupport?: boolean;
  showContactForm?: boolean;
}

export interface CustomerQueryRecord {
  id: string;
  referenceId: string;
  fullName: string;
  email: string;
  mobile: string;
  query: string;
  additionalDetails?: string;
  status: CustomerQueryStatus;
  internalRemarks?: string;
  sessionId?: string;
  source: 'CHATBOT_FALLBACK' | 'CONTACT_FORM';
  createdAt: string;
  updatedAt: string;
}

export interface ChatbotSettingsConfig {
  enabled: boolean;
  assistantName: string;
  welcomeMessage: string;
  fallbackMessage: string;
  contactNumber: string;
  whatsappNumber: string;
  supportEmail: string;
  suggestedQuestions: string[];
  businessInfo: string;
  allowGeneralKnowledge: boolean;
  minRelevanceScore: number;
  syncMeta?: {
    lastFullSyncAt: string | null;
    lastSyncStatus: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'PARTIAL' | 'FAILED';
    lastSyncSummary: string;
  };
}

export interface KnowledgeSyncStatus {
  totalDocuments: number;
  byType: Record<string, number>;
  byStatus: { INDEXED: number; PENDING: number; FAILED: number };
  queueDepth: number;
  searchEngine: string;
  ai: {
    provider: string;
    configured: boolean;
    chatModel: string;
    embeddingModel: string;
  };
  syncMeta: {
    lastFullSyncAt: string | null;
    lastSyncStatus: string;
    lastSyncSummary: string;
  };
}
