import { API_BASE_URL, apiRequest, getStoredAuthToken, isBackendApiEnabled } from './apiClient';
import type { ApiEnvelope } from './poojanApi';
import type {
  ChatbotSettingsConfig,
  ChatFallbackContact,
  ChatMessageItem,
  ChatSourceRef,
  CustomerQueryRecord,
  CustomerQueryStatus,
  KnowledgeSyncStatus,
} from '../types/chat';

export interface PublicChatbotSettingsResponse extends ChatFallbackContact {
  enabled: boolean;
  assistantName: string;
  welcomeMessage: string;
  suggestedQuestions: string[];
  aiAvailable: boolean;
}

export interface StreamHandlers {
  onMeta?: (meta: {
    userMessageId?: string;
    sources: ChatSourceRef[];
    confidence: number;
    isFallback: boolean;
    fallbackContact: ChatFallbackContact | null;
  }) => void;
  onToken?: (text: string) => void;
  onDone?: (payload: {
    assistantMessage: ChatMessageItem;
    isFallback: boolean;
    fallbackContact: ChatFallbackContact | null;
  }) => void;
  onError?: (err: { code: string; message: string }) => void;
}

let availabilityPromise: Promise<{ online: boolean; settings: PublicChatbotSettingsResponse | null }> | null = null;

export const chatApi = {
  isEnabled(): boolean {
    return isBackendApiEnabled();
  },

  probeAvailability(): Promise<{ online: boolean; settings: PublicChatbotSettingsResponse | null }> {
    if (!isBackendApiEnabled()) {
      return Promise.resolve({ online: false, settings: null });
    }
    if (!availabilityPromise) {
      const controller = new AbortController();
      const timer = typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), 1800)
        : null;
      availabilityPromise = apiRequest<ApiEnvelope<PublicChatbotSettingsResponse>>(
        '/chat/settings',
        { skipAuth: true, signal: controller.signal }
      )
        .then((res) => ({ online: true, settings: res.data ?? null }))
        .catch(() => ({ online: false, settings: null }))
        .finally(() => {
          if (timer !== null) window.clearTimeout(timer);
        });
    }
    return availabilityPromise;
  },

  getPublicSettings() {
    return apiRequest<ApiEnvelope<PublicChatbotSettingsResponse>>('/chat/settings', {
      skipAuth: true,
    });
  },

  createSession(entryPath = '/') {
    return apiRequest<ApiEnvelope<{ session: { sessionId: string }; sessionToken: string }>>(
      '/chat/sessions',
      {
        method: 'POST',
        body: JSON.stringify({ entryPath }),
      }
    );
  },

  getSessionMessages(sessionId: string, sessionToken: string) {
    return apiRequest<ApiEnvelope<ChatMessageItem[]>>(
      `/chat/sessions/${encodeURIComponent(sessionId)}/messages`,
      {
        headers: { 'x-chat-session-token': sessionToken },
      }
    );
  },

  async streamMessage(
    {
      sessionId,
      sessionToken,
      message,
      signal,
    }: {
      sessionId: string;
      sessionToken: string;
      message: string;
      signal?: AbortSignal;
    },
    handlers: StreamHandlers
  ): Promise<void> {
    if (!isBackendApiEnabled()) {
      throw new Error('VITE_API_BASE_URL is not configured.');
    }

    const token = getStoredAuthToken('USER');
    const response = await fetch(`${API_BASE_URL}/chat/stream`, {
      method: 'POST',
      signal,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'x-chat-session-token': sessionToken,
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ sessionId, message }),
    });

    if (!response.ok || !response.body) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload?.message || `Chat stream failed (${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const frames = buffer.split('\n\n');
      buffer = frames.pop() || '';

      for (const frame of frames) {
        const lines = frame.split('\n');
        let eventName = 'message';
        const dataLines: string[] = [];

        for (const line of lines) {
          if (line.startsWith('event:')) {
            eventName = line.slice(6).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trim());
          }
        }
        if (dataLines.length === 0) continue;
        try {
          const parsed = JSON.parse(dataLines.join('\n'));
          if (eventName === 'meta') handlers.onMeta?.(parsed);
          else if (eventName === 'token') handlers.onToken?.(parsed.text || '');
          else if (eventName === 'done') handlers.onDone?.(parsed);
          else if (eventName === 'error') handlers.onError?.(parsed);
        } catch {
          // Ignore malformed SSE frame
        }
      }
    }
  },

  submitQuery(payload: {
    fullName: string;
    email: string;
    mobile: string;
    query: string;
    additionalDetails?: string;
    sessionId?: string;
  }) {
    return apiRequest<ApiEnvelope<CustomerQueryRecord>>('/chat/submit-query', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  // Admin endpoints
  listQueriesAdmin(params: { status?: string; search?: string; page?: number; limit?: number } = {}) {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== 'ALL') qs.set(k, String(v));
    });
    return apiRequest<
      ApiEnvelope<CustomerQueryRecord[]> & {
        statusCounts?: Record<CustomerQueryStatus, number>;
      }
    >(`/admin/chat/queries?${qs}`, { role: 'ADMIN' });
  },

  updateQueryAdmin(
    id: string,
    patch: { status?: CustomerQueryStatus; internalRemarks?: string }
  ) {
    return apiRequest<ApiEnvelope<CustomerQueryRecord>>(
      `/admin/chat/queries/${encodeURIComponent(id)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
        role: 'ADMIN',
      }
    );
  },

  deleteQueryAdmin(id: string) {
    return apiRequest<ApiEnvelope<null>>(
      `/admin/chat/queries/${encodeURIComponent(id)}`,
      {
        method: 'DELETE',
        role: 'ADMIN',
      }
    );
  },

  getSettingsAdmin() {
    return apiRequest<ApiEnvelope<ChatbotSettingsConfig>>('/admin/chat/settings', {
      role: 'ADMIN',
    });
  },

  updateSettingsAdmin(patch: Partial<ChatbotSettingsConfig>) {
    return apiRequest<ApiEnvelope<ChatbotSettingsConfig>>('/admin/chat/settings', {
      method: 'PUT',
      body: JSON.stringify(patch),
      role: 'ADMIN',
    });
  },

  triggerKnowledgeSync(forceReindex = false) {
    return apiRequest<ApiEnvelope<{ status: string; summaryText: string }>>(
      '/chat/knowledge/sync',
      {
        method: 'POST',
        body: JSON.stringify({ forceReindex }),
        role: 'ADMIN',
      }
    );
  },

  getKnowledgeStatus() {
    return apiRequest<ApiEnvelope<KnowledgeSyncStatus>>('/chat/knowledge/status', {
      role: 'ADMIN',
    });
  },
};
