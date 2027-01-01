import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChatMessageBubble } from '../../src/components/chatbot/ChatMessageBubble';
import type { ChatMessageItem } from '../../src/types/chat';

describe('ChatMessageBubble', () => {
  const mockOnRetry = vi.fn();

  const baseMessage: ChatMessageItem = {
    id: 'msg-1',
    sessionId: 'session-1',
    sender: 'ASSISTANT',
    content: 'Test response',
    createdAt: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render user message correctly', () => {
    const userMessage: ChatMessageItem = {
      ...baseMessage,
      sender: 'USER',
      content: 'Hello',
    };

    render(<ChatMessageBubble message={userMessage} />);

    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText(userMessage.content)).toBeInTheDocument();
  });

  it('should render assistant message correctly', () => {
    render(<ChatMessageBubble message={baseMessage} />);

    expect(screen.getByText('Test response')).toBeInTheDocument();
  });

  it('should show typing indicator when streaming', () => {
    const streamingMessage: ChatMessageItem = {
      ...baseMessage,
      streaming: true,
      content: '',
    };

    render(<ChatMessageBubble message={streamingMessage} />);

    expect(screen.getByText('Thinking...')).toBeInTheDocument();
  });

  it('should show retry button for failed messages', () => {
    const failedMessage: ChatMessageItem = {
      ...baseMessage,
      failed: true,
      originalQuery: 'Original query',
    };

    render(<ChatMessageBubble message={failedMessage} onRetry={mockOnRetry} />);

    expect(screen.getByText('Retry message')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Retry message'));
    expect(mockOnRetry).toHaveBeenCalledWith('Original query');
  });

  it('should display confidence indicator when available', () => {
    const messageWithConfidence: ChatMessageItem = {
      ...baseMessage,
      confidence: 0.85,
    };

    render(<ChatMessageBubble message={messageWithConfidence} />);

    expect(screen.getByText('Confidence: 85% (High)')).toBeInTheDocument();
  });

  it('should display search engine badge', () => {
    const messageWithSearchEngine: ChatMessageItem = {
      ...baseMessage,
      searchEngine: 'atlas_vector_search',
    };

    render(<ChatMessageBubble message={messageWithSearchEngine} />);

    expect(screen.getByText('atlas_vector_search')).toBeInTheDocument();
  });

  it('should render sources with correct format', () => {
    const messageWithSources: ChatMessageItem = {
      ...baseMessage,
      sources: [
        {
          sourceType: 'PUJA',
          sourceId: 'puja-1',
          title: 'Mangal Dosh Puja',
          href: '/pujas/mangal-dosh-puja',
          score: 0.92,
        },
        {
          sourceType: 'FAQ',
          sourceId: 'faq-1',
          title: 'How to book?',
          href: '/faq/booking',
          score: 0.88,
        },
      ],
    };

    render(<ChatMessageBubble message={messageWithSources} />);

    expect(screen.getByText('Sources & References')).toBeInTheDocument();
    expect(screen.getByText('Mangal Dosh Puja')).toBeInTheDocument();
    expect(screen.getByText('How to book?')).toBeInTheDocument();
    expect(screen.getByText('92%')).toBeInTheDocument();
    expect(screen.getByText('88%')).toBeInTheDocument();
  });

  it('should show different confidence colors', () => {
    const highConfidence: ChatMessageItem = { ...baseMessage, confidence: 0.9 };
    const goodConfidence: ChatMessageItem = { ...baseMessage, confidence: 0.7 };
    const fairConfidence: ChatMessageItem = { ...baseMessage, confidence: 0.5 };
    const lowConfidence: ChatMessageItem = { ...baseMessage, confidence: 0.3 };

    const { container: highContainer } = render(<ChatMessageBubble message={highConfidence} />);
    expect(highContainer.querySelector('.text-#228B22')).toBeInTheDocument();

    const { container: goodContainer } = render(<ChatMessageBubble message={goodConfidence} />);
    expect(goodContainer.querySelector('.text-#E87516')).toBeInTheDocument();

    const { container: fairContainer } = render(<ChatMessageBubble message={fairConfidence} />);
    expect(fairContainer.querySelector('.text-#D4A64A')).toBeInTheDocument();

    const { container: lowContainer } = render(<ChatMessageBubble message={lowConfidence} />);
    expect(lowContainer.querySelector('.text-#DC2626')).toBeInTheDocument();
  });

  it('should not show confidence when not available', () => {
    const messageWithoutConfidence: ChatMessageItem = {
      ...baseMessage,
      confidence: undefined,
    };

    render(<ChatMessageBubble message={messageWithoutConfidence} />);

    expect(screen.queryByText(/Confidence:/)).not.toBeInTheDocument();
  });

  it('should format bullet points correctly', () => {
    const messageWithBullets: ChatMessageItem = {
      ...baseMessage,
      content: '• First point\n• Second point\nRegular text',
    };

    render(<ChatMessageBubble message={messageWithBullets} />);

    expect(screen.getByText('First point')).toBeInTheDocument();
    expect(screen.getByText('Second point')).toBeInTheDocument();
    expect(screen.getByText('Regular text')).toBeInTheDocument();
  });

  it('should display timestamp', () => {
    const timestamp = new Date('2024-01-15T10:30:00Z').toISOString();
    const messageWithTime: ChatMessageItem = {
      ...baseMessage,
      createdAt: timestamp,
    };

    render(<ChatMessageBubble message={messageWithTime} />);

    expect(screen.getByText('10:30')).toBeInTheDocument();
  });
});