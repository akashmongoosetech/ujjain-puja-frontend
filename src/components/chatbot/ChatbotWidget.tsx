import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Flame, MessageSquareText, Minus, RotateCw, Send, X, Wifi, WifiOff, Bot } from 'lucide-react';
import { ALL_FAQS } from '../../data/faqs';
import { useDataStore } from '../../context/DataStoreContext';
import { useAppContext } from '../../context/AppContext';
import { chatApi, type PublicChatbotSettingsResponse } from '../../services/chatApi';
import { answerQueryWithPreviewRag, buildFallbackContact } from '../../utils/chatRag';
import type { ChatMessageItem, CustomerQueryRecord } from '../../types/chat';
import { ChatMessageBubble } from './ChatMessageBubble';
import { ChatFallbackCard } from './ChatFallbackCard';

const SESSION_STORAGE_KEY = 'poojan_chat_session_v1';

interface StoredSessionState {
  sessionId: string;
  sessionToken: string;
}

function readStoredSession(): StoredSessionState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSessionState;
    return parsed?.sessionId && parsed?.sessionToken ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredSession(state: StoredSessionState | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!state) window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    else window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function ChatbotWidget() {
  const {
    pujas,
    categories,
    pandits,
    settings,
    chatbotSettings,
    addCustomerQuery,
  } = useDataStore();
  const { showToast } = useAppContext();

  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [remoteSettings, setRemoteSettings] = useState<PublicChatbotSettingsResponse | null>(null);
  const [sessionId, setSessionId] = useState<string>(() => readStoredSession()?.sessionId || `local_${Date.now()}`);
  const [sessionToken, setSessionToken] = useState<string>(() => readStoredSession()?.sessionToken || '');
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [backendOnline, setBackendOnline] = useState(false);
  const backendEnabled = backendOnline;

  const activeName = remoteSettings?.assistantName || chatbotSettings.assistantName || 'Poojan Assistant';
  const activeWelcome = remoteSettings?.welcomeMessage || chatbotSettings.welcomeMessage;
  const activeSuggested =
    (remoteSettings?.suggestedQuestions?.length ? remoteSettings.suggestedQuestions : chatbotSettings.suggestedQuestions) || [];
  const activeEnabled = remoteSettings ? remoteSettings.enabled : chatbotSettings.enabled;

  const fallbackContactDefaults = remoteSettings
    ? {
        contactNumber: remoteSettings.contactNumber,
        phoneHref: remoteSettings.phoneHref,
        whatsappNumber: remoteSettings.whatsappNumber,
        whatsappConfigured: remoteSettings.whatsappConfigured,
        whatsappHref: remoteSettings.whatsappHref,
        supportEmail: remoteSettings.supportEmail,
        emailHref: remoteSettings.emailHref,
        fallbackMessage: remoteSettings.fallbackMessage,
      }
    : buildFallbackContact(chatbotSettings, settings);

  // Probe backend API once; seamlessly fall back to live DataStore RAG when backend is not running
  useEffect(() => {
    if (!chatApi.isEnabled()) {
      setConnectionStatus('disconnected');
      return;
    }
    let active = true;
    setConnectionStatus('connecting');
    chatApi.probeAvailability().then(({ online, settings: publicSettings }) => {
      if (!active) return;
      setBackendOnline(online);
      setConnectionStatus(online ? 'connected' : 'disconnected');
      if (online && publicSettings) {
        setRemoteSettings(publicSettings);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Ensure isolated backend chat session when opened in API mode
  const ensureSession = useCallback(async (): Promise<StoredSessionState | null> => {
    if (!backendEnabled) return null;
    const current = readStoredSession();
    if (current?.sessionId && current?.sessionToken) {
      setSessionId(current.sessionId);
      setSessionToken(current.sessionToken);
      return current;
    }
    const created = await chatApi.createSession(window.location.pathname);
    const next: StoredSessionState = {
      sessionId: created.data.session.sessionId,
      sessionToken: created.data.sessionToken,
    };
    writeStoredSession(next);
    setSessionId(next.sessionId);
    setSessionToken(next.sessionToken);
    return next;
  }, [backendEnabled]);

  // Restore session history once when opened in backend mode
  useEffect(() => {
    if (!open || !backendEnabled || messages.length > 0) return;
    const stored = readStoredSession();
    if (!stored) return;
    chatApi
      .getSessionMessages(stored.sessionId, stored.sessionToken)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setMessages(res.data);
        }
      })
      .catch(() => {
        writeStoredSession(null);
      });
  }, [open, backendEnabled, messages.length]);

  useEffect(() => {
    if (!open || minimized) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, open, minimized]);

  // Auto-cleanup stream on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const handleResetChat = () => {
    abortRef.current?.abort();
    setMessages([]);
    setIsSending(false);
    setInput('');
    if (backendEnabled) {
      writeStoredSession(null);
      setSessionToken('');
      setSessionId(`local_${Date.now()}`);
    } else {
      setSessionId(`local_${Date.now()}`);
    }
  };

  const simulatePreviewStream = (text: string, onChunk: (partial: string) => void, signal: AbortSignal) =>
    new Promise<void>((resolve) => {
      const words = text.split(/(\s+)/);
      let cursor = 0;
      let built = '';

      const step = () => {
        if (signal.aborted) {
          resolve();
          return;
        }
        const batch = words.slice(cursor, cursor + 3).join('');
        built += batch;
        cursor += 3;
        onChunk(built);
        if (cursor >= words.length) {
          resolve();
        } else {
          window.setTimeout(step, 26);
        }
      };
      window.setTimeout(step, 160);
    });

  const handleSendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isSending) return;

    setInput('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
    setIsSending(true);

    const userMsgId = `u_${Date.now()}`;
    const assistantMsgId = `a_${Date.now() + 1}`;
    const nowIso = new Date().toISOString();

    const userMsg: ChatMessageItem = {
      id: userMsgId,
      sessionId,
      sender: 'USER',
      content: trimmed,
      createdAt: nowIso,
    };

    const placeholderAssistant: ChatMessageItem = {
      id: assistantMsgId,
      sessionId,
      sender: 'ASSISTANT',
      content: '',
      streaming: true,
      originalQuery: trimmed,
      createdAt: nowIso,
    };

    const priorHistory = [...messages];
    setMessages((prev) => [...prev, userMsg, placeholderAssistant]);

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (backendEnabled) {
      try {
        const activeSession = await ensureSession();
        if (!activeSession) throw new Error('Unable to initialize chat session.');

        await chatApi.streamMessage(
          {
            sessionId: activeSession.sessionId,
            sessionToken: activeSession.sessionToken,
            message: trimmed,
            signal: controller.signal,
          },
          {
            onMeta: (meta) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        sources: meta.sources,
                        confidence: meta.confidence,
                        isFallback: meta.isFallback,
                        fallbackContact: meta.fallbackContact,
                        intent: meta.intent,
                        requiresHumanSupport: meta.requiresHumanSupport,
                        showContactForm: meta.showContactForm,
                      }
                    : m
                )
              );
            },
            onToken: (chunk) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? { ...m, content: `${m.content}${chunk}` }
                    : m
                )
              );
            },
            onDone: (payload) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        ...payload.assistantMessage,
                        id: payload.assistantMessage.id || assistantMsgId,
                        streaming: false,
                        isFallback: payload.isFallback,
                        fallbackContact: payload.fallbackContact,
                        originalQuery: trimmed,
                      }
                    : m
                )
              );
            },
            onError: (err) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsgId
                    ? {
                        ...m,
                        streaming: false,
                        failed: true,
                        content: err.message || 'Unable to reach Poojan Assistant right now.',
                        originalQuery: trimmed,
                      }
                    : m
                )
              );
            },
          }
        );
      } catch (err) {
        if (!controller.signal.aborted) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    streaming: false,
                    failed: true,
                    content:
                      err instanceof Error
                        ? err.message
                        : 'Connection interrupted. Please retry your message.',
                    originalQuery: trimmed,
                  }
                : m
            )
          );
        }
      } finally {
        setIsSending(false);
      }
      return;
    }

    // Live DataStore RAG Mode (when VITE_API_BASE_URL is blank in preview)
    try {
      const result = answerQueryWithPreviewRag({
        query: trimmed,
        history: priorHistory,
        pujas,
        categories,
        pandits,
        faqs: ALL_FAQS,
        platformSettings: settings,
        chatbotSettings,
      });

      await simulatePreviewStream(
        result.reply,
        (partial) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsgId ? { ...m, content: partial } : m
            )
          );
        },
        controller.signal
      );

      if (!controller.signal.aborted) {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  content: result.reply,
                  sources: result.sources,
                  confidence: result.confidence,
                  isFallback: result.isFallback,
                  fallbackContact: result.fallbackContact,
                  originalQuery: trimmed,
                  streaming: false,
                }
              : m
          )
        );
      }
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmitFallbackQuery = async (payload: {
    fullName: string;
    email: string;
    mobile: string;
    query: string;
    additionalDetails?: string;
    sessionId: string;
  }): Promise<CustomerQueryRecord> => {
    if (backendEnabled) {
      const res = await chatApi.submitQuery(payload);
      showToast({
        type: 'success',
        title: 'Query Submitted',
        description: `Reference ID: ${res.data.referenceId}`,
      });
      return res.data;
    }

    const record = addCustomerQuery({
      ...payload,
      source: 'CHATBOT_FALLBACK',
    });
    showToast({
      type: 'success',
      title: 'Query Submitted',
      description: `Reference ID: ${record.referenceId}`,
    });
    return record;
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSendMessage(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSendMessage(input);
    }
  };

  if (!activeEnabled) return null;

  return (
    <div className="no-print">
      <AnimatePresence>
        {!open && (
          <motion.button
            key="poojan-chat-launcher"
            type="button"
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 10 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              setOpen(true);
              setMinimized(false);
            }}
            aria-label={`Open ${activeName}`}
            className="fixed bottom-5 right-4 sm:right-6 z-40 inline-flex items-center gap-2.5 h-12 pl-3.5 pr-4 rounded-full bg-[#701F27] hover:bg-[#54151B] text-white shadow-lg border border-[#D4A64A]/60 transition-colors cursor-pointer"
          >
            <span className="w-7 h-7 rounded-full bg-[#E87516] flex items-center justify-center shrink-0 relative">
              <MessageSquareText className="w-4 h-4 text-white" aria-hidden="true" />
              <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border-2 border-[#701F27] ${
                connectionStatus === 'connected' ? 'bg-[#228B22]' :
                connectionStatus === 'connecting' ? 'bg-[#E87516] animate-pulse' :
                'bg-[#DC2626]'
              }`} aria-hidden="true" />
            </span>
            <span className="text-sm font-semibold whitespace-nowrap">{activeName}</span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.section
            key="poojan-chat-window"
            role="dialog"
            aria-label={activeName}
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            className={`fixed right-3 sm:right-5 bottom-3 sm:bottom-5 z-50 w-[calc(100vw-1.5rem)] sm:w-[400px] max-w-[420px] flex flex-col rounded-2xl bg-[#FFF9F0] ring-1 ring-[#D4A64A]/75 shadow-2xl overflow-hidden ${
              minimized ? 'h-auto' : 'h-[min(630px,calc(100dvh-1.5rem))]'
            }`}
          >
            {/* Header — always pinned and accessible */}
            <header className="shrink-0 flex items-center justify-between gap-2 px-4 py-3 bg-[#701F27] text-white border-b border-[#D4A64A]/50">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-full bg-[#E87516] border border-[#D4A64A] flex items-center justify-center shrink-0">
                  <Flame className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-base font-bold leading-tight truncate">
                    {activeName}
                  </h2>
                  <p className="text-[11px] text-[#F3E4BE] truncate">
                    Hindi · English · Hinglish
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {!minimized && messages.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetChat}
                    aria-label="Start new conversation"
                    title="New conversation"
                    className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <RotateCw className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
                {/* Connection status indicator in header */}
                {!minimized && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      connectionStatus === 'connected' ? 'bg-[#228B22]' :
                      connectionStatus === 'connecting' ? 'bg-[#E87516] animate-pulse' :
                      'bg-[#DC2626]'
                    }`} aria-hidden="true" />
                    <span className={`
                      ${connectionStatus === 'connected' ? 'text-[#228B22]' :
                      connectionStatus === 'connecting' ? 'text-[#E87516]' :
                      'text-[#DC2626]'}
                    `}>
                      {connectionStatus === 'connected' ? 'AI Connected' :
                      connectionStatus === 'connecting' ? 'Connecting...' :
                      'Offline Mode'}
                    </span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setMinimized((prev) => !prev)}
                  aria-label={minimized ? 'Expand chat' : 'Minimize chat'}
                  title={minimized ? 'Expand' : 'Minimize'}
                  className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Minus className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    abortRef.current?.abort();
                    setOpen(false);
                  }}
                  aria-label="Close chat"
                  title="Close"
                  className="p-1.5 rounded-lg text-white/85 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </header>

            {!minimized && (
              <>
                {/* Independently scrollable conversation body */}
                <div
                  className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3.5 py-4 space-y-3 bg-[#FFF9F0]"
                  aria-live="polite"
                >
                  {/* Welcome card */}
                  <div className="bg-white border border-[#E8D9C3] rounded-2xl rounded-bl-sm px-3.5 py-3 shadow-xs space-y-2">
                    <p className="font-devanagari text-xs font-medium text-[#701F27]">
                      जय श्री महाकाल
                    </p>
                    <p className="text-[13.5px] leading-relaxed text-[#35251D]">
                      {activeWelcome}
                    </p>
                  </div>

                  {/* Suggested questions shown before first user message */}
                  {messages.length === 0 && activeSuggested.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-medium text-[#665045]">Suggested questions</p>
                      <div className="flex flex-col gap-1.5">
                        {activeSuggested.map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => void handleSendMessage(q)}
                            className="text-left px-3 py-2 rounded-xl bg-[#FBF2E4] hover:bg-[#F3E4BE]/70 border border-[#E8D9C3] text-xs font-medium text-[#35251D] transition-colors cursor-pointer"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Messages & automatic fallback cards */}
                  {messages.map((msg) => (
                    <div key={msg.id} className="space-y-2.5">
                      <ChatMessageBubble
                        message={msg}
                        onRetry={(orig) => void handleSendMessage(orig)}
                      />
                      {msg.sender === 'ASSISTANT' && !msg.streaming && (
                        (msg.isFallback && msg.confidence < 0.4) || msg.showContactForm
                      ) && (
                        <ChatFallbackCard
                          contact={msg.fallbackContact || fallbackContactDefaults}
                          initialQuery={msg.originalQuery || ''}
                          sessionId={sessionId || sessionToken}
                          onSubmitQuery={handleSubmitFallbackQuery}
                        />
                      )}
                    </div>
                  ))}

                  <div ref={messagesEndRef} />
                </div>

                {/* Footer input — always pinned and visible */}
                <form
                  onSubmit={handleFormSubmit}
                  className="shrink-0 p-3 bg-white border-t border-[#E8D9C3] flex items-end gap-2"
                >
                  <label htmlFor="poojan-chat-input" className="sr-only">
                    Type your question in Hindi, English, or Hinglish
                  </label>
                  <textarea
                    ref={textareaRef}
                    id="poojan-chat-input"
                    rows={1}
                    value={input}
                    onChange={(e) => {
                      setInput(e.target.value);
                      e.target.style.height = 'auto';
                      e.target.style.height = `${Math.min(e.target.scrollHeight, 96)}px`;
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder="Ask in Hindi, English, or Hinglish..."
                    disabled={isSending}
                    className="flex-1 min-w-0 max-h-24 resize-none px-3.5 py-2.5 rounded-xl border border-[#E8D9C3] bg-[#FFF9F0] text-[13.5px] text-[#35251D] placeholder:text-[#665045]/65 focus:outline-none focus:border-[#E87516]"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !input.trim()}
                    aria-label="Send message"
                    className="shrink-0 w-10 h-10 rounded-xl bg-[#E87516] hover:bg-[#C8600D] disabled:opacity-50 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </form>
              </>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
}
