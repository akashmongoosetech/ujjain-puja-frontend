import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../../data/faqs', () => ({
  ALL_FAQS: [
    { question: 'How to book?', answer: 'Book online or offline', category: 'Booking' },
    { question: 'What is Mangal Dosh?', answer: 'Astrological condition', category: 'General' },
  ],
}));

import {
  answerQueryWithPreviewRag,
  sanitizeUntrustedText,
  detectQueryLanguage,
  tokenizeNormalized,
  buildFallbackContact,
  formatInr,
} from '../../src/utils/chatRag.ts';

describe('Preview RAG - chatRag.ts', () => {
  const mockPujas = [
    {
      id: 'puja-1',
      title: 'Mangal Dosh Puja',
      slug: 'mangal-dosh-puja',
      href: '/pujas/mangal-dosh-puja',
      isActive: true,
      startingPrice: 5000,
      onlineEnabled: true,
      onlinePrice: 5000,
      offlineEnabled: true,
      offlinePrice: 7000,
      duration: '2 hours',
      location: 'Mahakaleshwar Temple',
      shortDescription: 'Removes Mangal Dosh effects',
      sanskritName: 'मंगल दोष पूजा',
      keywords: ['mangal', 'dosh', 'puja', 'mars'],
    },
    {
      id: 'puja-2',
      title: 'Kaal Sarp Dosh Puja',
      slug: 'kaal-sarp-dosh-puja',
      href: '/pujas/kaal-sarp-dosh-puja',
      isActive: true,
      startingPrice: 8000,
      onlineEnabled: true,
      onlinePrice: 8000,
      offlineEnabled: false,
      duration: '3 hours',
      location: 'Mahakaleshwar Temple',
      shortDescription: 'Removes Kaal Sarp Dosh',
      sanskritName: 'काल सर्प दोष पूजा',
      keywords: ['kaal', 'sarp', 'dosh', 'puja'],
    },
  ];

  const mockCategories = [
    {
      id: 'cat-1',
      title: 'Dosh Nivaran Pujas',
      slug: 'dosh-nivaran',
      href: '/categories/dosh-nivaran',
      isActive: true,
      shortDescription: 'Pujas for dosh removal',
      sanskritName: 'दोष निवारण पूजा',
      keywords: ['dosh', 'nivaran', 'remedies'],
    },
  ];

  const mockPandits = [
    {
      id: 'pandit-1',
      name: 'Pandit Sharma',
      status: 'ACTIVE',
      availability: 'AVAILABLE',
      experienceYears: 20,
      languages: ['Hindi', 'Sanskrit', 'English'],
      keywords: ['pandit', 'sharma', 'experienced'],
    },
  ];

  const mockSettings = {
    supportPhone: '+91-9876543210',
    supportEmail: 'support@ujjainpuja.com',
    platformName: 'Ujjain Puja',
  };

  const mockChatbotSettings = {
    enabled: true,
    assistantName: 'Poojan Assistant',
    welcomeMessage: 'Welcome!',
    fallbackMessage: 'Contact us for help.',
    contactNumber: '+91-9876543210',
    whatsappNumber: '919876543210',
    supportEmail: 'support@ujjainpuja.com',
    suggestedQuestions: ['What pujas are available?'],
    businessInfo: 'Ujjain Puja platform info',
    allowGeneralKnowledge: false,
    minRelevanceScore: 0.58,
  };

  describe('sanitizeUntrustedText', () => {
    it('should remove HTML tags', () => {
      expect(sanitizeUntrustedText('<script>alert(1)</script>')).toBe('alert(1)');
      expect(sanitizeUntrustedText('<b>Bold</b> text')).toBe('Bold text');
    });

    it('should trim whitespace', () => {
      expect(sanitizeUntrustedText('  hello  ')).toBe('hello');
    });

    it('should handle empty input', () => {
      expect(sanitizeUntrustedText('')).toBe('');
      expect(sanitizeUntrustedText(null as any)).toBe('');
    });
  });

  describe('detectQueryLanguage', () => {
    it('should detect Hindi (Devanagari)', () => {
      expect(detectQueryLanguage('पंडित जी कैसे बुक करें?')).toBe('hi');
      expect(detectQueryLanguage('कीमत क्या है?')).toBe('hi');
    });

    it('should detect English', () => {
      expect(detectQueryLanguage('How to book a puja?')).toBe('en');
      expect(detectQueryLanguage('What is the price?')).toBe('en');
    });

    it('should detect Hinglish', () => {
      expect(detectQueryLanguage('Puja kaise book karein?')).toBe('hinglish');
      expect(detectQueryLanguage('Pandit ji available hain?')).toBe('hinglish');
    });

    it('should default to English for mixed/other', () => {
      expect(detectQueryLanguage('12345')).toBe('en');
      expect(detectQueryLanguage('!@#$%')).toBe('en');
    });
  });

  describe('tokenizeNormalized', () => {
    it('should tokenize English text', () => {
      const tokens = tokenizeNormalized('How to book puja');
      expect(tokens).toContain('how');
      expect(tokens).toContain('book');
      expect(tokens).toContain('puja');
    });

    it('should handle Hindi text', () => {
      const tokens = tokenizeNormalized('पंडित जी पूजा');
      expect(tokens.length).toBeGreaterThan(0);
    });

    it('should filter out stop words', () => {
      const tokens = tokenizeNormalized('the and or but');
      expect(tokens).not.toContain('the');
      expect(tokens).not.toContain('and');
    });
  });

  describe('formatInr', () => {
    it('should format Indian currency', () => {
      expect(formatInr(5000)).toBe('₹5,000');
      expect(formatInr(100000)).toBe('₹1,00,000');
      expect(formatInr(1234567)).toBe('₹12,34,567');
    });

    it('should round decimals', () => {
      expect(formatInr(5000.9)).toBe('₹5,001');
      expect(formatInr(5000.1)).toBe('₹5,000');
    });
  });

  describe('buildFallbackContact', () => {
    it('should build contact from chatbot settings', () => {
      const contact = buildFallbackContact(mockChatbotSettings, mockSettings);
      expect(contact.contactNumber).toBe('+91-9876543210');
      expect(contact.whatsappConfigured).toBe(true);
      expect(contact.supportEmail).toBe('support@ujjainpuja.com');
    });

    it('should fall back to platform settings', () => {
      const emptySettings = { ...mockChatbotSettings, contactNumber: '', whatsappNumber: '', supportEmail: '' };
      const contact = buildFallbackContact(emptySettings, mockSettings);
      expect(contact.contactNumber).toBe('+91-9876543210');
    });
  });

  describe('answerQueryWithPreviewRag', () => {
    it('should return fallback for empty query', () => {
      const result = answerQueryWithPreviewRag({
        query: '',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.isFallback).toBe(true);
      expect(result.confidence).toBe(0);
      expect(result.searchEngine).toBe('preview_rag');
    });

    it('should answer puja price query', () => {
      const result = answerQueryWithPreviewRag({
        query: 'What is the price of Mangal Dosh Puja?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.isFallback).toBe(false);
      expect(result.confidence).toBeGreaterThan(0.5);
      expect(result.reply).toContain('Mangal Dosh Puja');
      expect(result.reply).toContain('5,000');
    });

    it('should answer in Hindi for Hindi queries', () => {
      const result = answerQueryWithPreviewRag({
        query: 'मंगल दोष पूजा की कीमत क्या है?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.reply).toContain('मंगल दोष पूजा');
    });

    it('should answer pandit availability query', () => {
      const result = answerQueryWithPreviewRag({
        query: 'Which pandits are available?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.reply).toContain('Pandit Sharma');
      expect(result.sources[0].sourceType).toBe('PANDIT');
    });

    it('should answer contact query', () => {
      const result = answerQueryWithPreviewRag({
        query: 'What is your contact number?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.reply).toContain('9876543210');
    });

    it('should answer booking process query', () => {
      const result = answerQueryWithPreviewRag({
        query: 'How do I book a puja?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.reply).toContain('book');
      expect(result.sources[0].sourceType).toBe('SETTING');
    });

    it('should answer category query', () => {
      const result = answerQueryWithPreviewRag({
        query: 'What categories of pujas do you have?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.reply).toContain('Dosh Nivaran');
    });

    it('should handle unsupported domain queries', () => {
      const result = answerQueryWithPreviewRag({
        query: 'What is the weather today?',
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      expect(result.isFallback).toBe(true);
    });

    it('should resolve follow-up queries using history', () => {
      const history = [
        { sender: 'USER', content: 'Tell me about Mangal Dosh Puja' },
        { sender: 'ASSISTANT', content: 'Mangal Dosh Puja costs ₹5000' },
      ];
      const result = answerQueryWithPreviewRag({
        query: 'What about online booking?',
        history,
        pujas: mockPujas,
        categories: mockCategories,
        pandits: mockPandits,
        faqs: [],
        platformSettings: mockSettings,
        chatbotSettings: mockChatbotSettings,
      });
      // Should resolve to Mangal Dosh Puja context
      expect(result.confidence).toBeGreaterThan(0);
    });
  });
});