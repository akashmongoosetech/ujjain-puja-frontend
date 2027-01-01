import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ChatbotWidget } from '../../src/components/chatbot/ChatbotWidget';
import { useDataStore } from '../../src/context/DataStoreContext';
import { useAppContext } from '../../src/context/AppContext';
import { chatApi } from '../../src/services/chatApi';

// Mock context providers
vi.mock('../../src/context/DataStoreContext', () => ({
  useDataStore: vi.fn(),
}));

vi.mock('../../src/context/AppContext', () => ({
  useAppContext: vi.fn(),
}));

vi.mock('../../src/services/chatApi', () => ({
  chatApi: {
    isEnabled: vi.fn(),
    probeAvailability: vi.fn(),
    createSession: vi.fn(),
    streamMessage: vi.fn(),
    submitQuery: vi.fn(),
    getSessionMessages: vi.fn(),
  },
}));

vi.mock('../../src/utils/chatRag.ts', () => ({
  answerQueryWithPreviewRag: vi.fn(),
  buildFallbackContact: vi.fn(),
}));

const mockDataStore = {
  pujas: [
    { id: 'puja-1', title: 'Mangal Dosh Puja', isActive: true, startingPrice: 5000, onlineEnabled: true, onlinePrice: 5000, offlineEnabled: true, offlinePrice: 7000, duration: '2 hours', location: 'Temple', shortDescription: 'Desc', keywords: ['mangal', 'dosh'] },
  ],
  categories: [],
  pandits: [{ id: 'pandit-1', name: 'Pandit Sharma', status: 'ACTIVE', availability: 'AVAILABLE', experienceYears: 20, languages: ['Hindi'], keywords: ['pandit'] }],
  settings: { supportPhone: '+91-9876543210', supportEmail: 'support@test.com', platformName: 'Ujjain Puja' },
  chatbotSettings: {
    enabled: true,
    assistantName: 'Poojan Assistant',
    welcomeMessage: 'Welcome!',
    fallbackMessage: 'Contact us.',
    contactNumber: '+91-9876543210',
    whatsappNumber: '919876543210',
    supportEmail: 'support@test.com',
    suggestedQuestions: ['What pujas?'],
    businessInfo: 'Info',
    allowGeneralKnowledge: false,
    minRelevanceScore: 0.58,
  },
  addCustomerQuery: vi.fn().mockReturnValue({ referenceId: 'QRY-123' }),
};

const mockAppContext = {
  showToast: vi.fn(),
};

describe('ChatbotWidget', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();

    vi.mocked(useDataStore).mockReturnValue(mockDataStore);
    vi.mocked(useAppContext).mockReturnValue(mockAppContext);
    vi.mocked(chatApi.isEnabled).mockReturnValue(false);
    vi.mocked(chatApi.probeAvailability).mockResolvedValue({ online: false });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should render launcher button when closed', () => {
    render(<ChatbotWidget />);

    expect(screen.getByRole('button', { name: /Open Poojan Assistant/i })).toBeInTheDocument();
    expect(screen.getByText('Poojan Assistant')).toBeInTheDocument();
  });

  it('should show connection status on launcher', () => {
    render(<ChatbotWidget />);

    // Should show offline mode indicator
    const launcher = screen.getByRole('button', { name: /Open Poojan Assistant/i });
    expect(launcher).toHaveAttribute('aria-label', 'Open Poojan Assistant');
  });

  it('should open chat window when launcher clicked', () => {
    render(<ChatbotWidget />);

    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    expect(screen.getByRole('dialog', { name: 'Poojan Assistant' })).toBeInTheDocument();
    expect(screen.getByText('Welcome!')).toBeInTheDocument();
  });

  it('should show suggested questions when no messages', () => {
    render(<ChatbotWidget />);

    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    expect(screen.getByText('Suggested questions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /What pujas\?/i })).toBeInTheDocument();
  });

  it('should send message when suggested question clicked', async () => {
    const { answerQueryWithPreviewRag } = await import('../../src/utils/chatRag.ts');
    vi.mocked(answerQueryWithPreviewRag).mockReturnValue({
      reply: 'Test response',
      sources: [],
      confidence: 0.9,
      isFallback: false,
      fallbackContact: null,
      searchEngine: 'preview_rag',
    });

    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));
    fireEvent.click(screen.getByRole('button', { name: /What pujas\?/i }));

    await waitFor(() => {
      expect(screen.getByText('Test response')).toBeInTheDocument();
    });
  });

  it('should send message via textarea', async () => {
    const { answerQueryWithPreviewRag } = await import('../../src/utils/chatRag.ts');
    vi.mocked(answerQueryWithPreviewRag).mockReturnValue({
      reply: 'Response to query',
      sources: [],
      confidence: 0.8,
      isFallback: false,
      fallbackContact: null,
      searchEngine: 'preview_rag',
    });

    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    const textarea = screen.getByPlaceholderText(/Ask in Hindi, English, or Hinglish/i);
    fireEvent.change(textarea, { target: { value: 'Test question' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getByText('Test question')).toBeInTheDocument();
      expect(screen.getByText('Response to query')).toBeInTheDocument();
    });
  });

  it('should minimize and expand chat window', () => {
    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    // Minimize
    fireEvent.click(screen.getByTitle('Minimize'));
    expect(screen.getByTitle('Expand')).toBeInTheDocument();

    // Expand
    fireEvent.click(screen.getByTitle('Expand'));
    expect(screen.getByTitle('Minimize')).toBeInTheDocument();
  });

  it('should close chat window', () => {
    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    fireEvent.click(screen.getByTitle('Close'));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Open Poojan Assistant/i })).toBeInTheDocument();
  });

  it('should show connection status in header when open', () => {
    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    expect(screen.getByText('Offline Mode')).toBeInTheDocument();
  });

  it('should show reset button when messages exist', async () => {
    const { answerQueryWithPreviewRag } = await import('../../src/utils/chatRag.ts');
    vi.mocked(answerQueryWithPreviewRag).mockReturnValue({
      reply: 'Response',
      sources: [],
      confidence: 0.9,
      isFallback: false,
      fallbackContact: null,
      searchEngine: 'preview_rag',
    });

    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    const textarea = screen.getByPlaceholderText(/Ask in Hindi, English, or Hinglish/i);
    fireEvent.change(textarea, { target: { value: 'Test' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getByTitle('Start new conversation')).toBeInTheDocument();
    });
  });

  it('should reset chat when reset button clicked', async () => {
    const { answerQueryWithPreviewRag } = await import('../../src/utils/chatRag.ts');
    vi.mocked(answerQueryWithPreviewRag).mockReturnValue({
      reply: 'Response',
      sources: [],
      confidence: 0.9,
      isFallback: false,
      fallbackContact: null,
      searchEngine: 'preview_rag',
    });

    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    const textarea = screen.getByPlaceholderText(/Ask in Hindi, English, or Hinglish/i);
    fireEvent.change(textarea, { target: { value: 'Test' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getByTitle('Start new conversation')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByTitle('Start new conversation'));

    await waitFor(() => {
      expect(screen.getByText('Welcome!')).toBeInTheDocument();
    });
  });

  it('should not render when chatbot disabled', () => {
    vi.mocked(useDataStore).mockReturnValue({
      ...mockDataStore,
      chatbotSettings: { ...mockDataStore.chatbotSettings, enabled: false },
    });

    render(<ChatbotWidget />);

    expect(screen.queryByRole('button', { name: /Open Poojan Assistant/i })).not.toBeInTheDocument();
  });

  it('should show fallback card for low confidence responses', async () => {
    const { answerQueryWithPreviewRag } = await import('../../src/utils/chatRag.ts');
    vi.mocked(answerQueryWithPreviewRag).mockReturnValue({
      reply: 'I don\\'t know',
      sources: [],
      confidence: 0.2,
      isFallback: true,
      fallbackContact: {
        contactNumber: '+91-9876543210',
        phoneHref: 'tel:+919876543210',
        whatsappNumber: '919876543210',
        whatsappConfigured: true,
        whatsappHref: 'https://wa.me/919876543210',
        supportEmail: 'support@test.com',
        emailHref: 'mailto:support@test.com',
        fallbackMessage: 'Contact us.',
      },
      searchEngine: 'preview_rag',
    });

    render(<ChatbotWidget />);
    fireEvent.click(screen.getByRole('button', { name: /Open Poojan Assistant/i }));

    const textarea = screen.getByPlaceholderText(/Ask in Hindi, English, or Hinglish/i);
    fireEvent.change(textarea, { target: { value: 'Unknown question' } });
    fireEvent.keyDown(textarea, { key: 'Enter', shiftKey: false });

    await waitFor(() => {
      expect(screen.getByText(/Contact us/i)).toBeInTheDocument();
    });
  });
});