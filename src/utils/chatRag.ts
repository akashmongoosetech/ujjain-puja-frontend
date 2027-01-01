import type { PanditRecord, PlatformSettings } from '../auth/authTypes';
import type { FaqItem, Puja, PujaCategory } from '../types';
import type {
  ChatbotSettingsConfig,
  ChatFallbackContact,
  ChatMessageItem,
  ChatSourceRef,
} from '../types/chat';

export interface PreviewKnowledgeDoc {
  sourceType: ChatSourceRef['sourceType'];
  sourceId: string;
  title: string;
  slug: string;
  href: string;
  content: string;
  keywords: string[];
  sourceUpdatedAt?: string | null;
  meta?: Record<string, unknown>;
}

/**
 * Bilingual Hindi / Devanagari / Hinglish / English semantic alias map
 * so preview-mode retrieval matches intent across scripts just like vector search.
 */
const SYNONYM_GROUPS: string[][] = [
  ['mangal', 'manglik', 'mars', 'mangalnath', 'मंगल', 'मांगलिक', 'मंगलनाथ'],
  ['dosh', 'dosha', 'nivaran', 'दोष', 'निवारण', 'शांति'],
  ['kaal', 'kal', 'sarp', 'sarpa', 'rahu', 'ketu', 'काल', 'सर्प', 'कालसर्प', 'राहु', 'केतु'],
  ['vastu', 'vaastu', 'shastra', 'home', 'house', 'office', 'वास्तु', 'शास्त्र', 'घर', 'गृह'],
  ['rudra', 'rudrabhishek', 'shiva', 'shiv', 'mahakal', 'mahakaleshwar', 'रुद्र', 'रुद्राभिषेक', 'शिव', 'महाकाल', 'महाकालेश्वर', 'अभिषेक'],
  ['mahamrityunjaya', 'mrityunjaya', 'maha', 'महामृत्युंजय', 'मृत्युंजय'],
  ['navgraha', 'navgrah', 'grah', 'graha', 'planet', 'shani', 'नवग्रह', 'ग्रह', 'शनि'],
  ['pitru', 'pitra', 'ancestral', 'tarpan', 'shradh', 'narayan', 'bali', 'पितृ', 'पितर', 'तर्पण', 'श्राद्ध', 'नारायण', 'बलि'],
  ['baglamukhi', 'maa', 'devi', 'बगलामुखी', 'देवी', 'माता'],
  ['bhairav', 'kaalbhairav', 'भैरव'],
  ['satyanarayan', 'katha', 'vishnu', 'सत्यनारायण', 'कथा', 'विष्णु'],
  ['ganesh', 'ganesha', 'ganpati', 'गणेश', 'गणपति'],
  ['lakshmi', 'laxmi', 'लक्ष्मी'],
  ['puja', 'pooja', 'poojan', 'ritual', 'ceremony', 'worship', 'पूजा', 'पूजन', 'अनुष्ठान', 'हवन', 'पाठ'],
  ['price', 'cost', 'fee', 'fees', 'charge', 'charges', 'amount', 'dakshina', 'pricing', 'rate', 'kimat', 'keemat', 'kitni', 'kitna', 'कीमत', 'फीस', 'दक्षिणा', 'खर्च', 'मूल्य', 'कितनी', 'कितना', 'पैसे'],
  ['book', 'booking', 'reserve', 'schedule', 'process', 'how', 'kaise', 'बुक', 'बुकिंग', 'कैसे', 'प्रक्रिया'],
  ['online', 'video', 'remote', 'live', 'zoom', 'virtual', 'ऑनलाइन', 'वीडियो', 'लाइव'],
  ['offline', 'temple', 'visit', 'in-person', 'location', 'ghat', 'shipra', 'ऑफलाइन', 'मंदिर', 'उज्जैन', 'घाट', 'शिप्रा'],
  ['pandit', 'panditji', 'priest', 'acharya', 'brahmin', 'language', 'languages', 'speak', 'bhasha', 'पंडित', 'पंडितजी', 'आचार्य', 'पुरोहित', 'भाषा', 'उपलब्ध', 'available', 'availability'],
  ['category', 'categories', 'type', 'types', 'list', 'all', 'available', 'श्रेणी', 'श्रेणियां', 'प्रकार', 'कौन', 'कौनसी', 'उपलब्ध'],
  ['contact', 'phone', 'call', 'number', 'email', 'whatsapp', 'support', 'help', 'team', 'reach', 'संपर्क', 'नंबर', 'फोन', 'कॉल', 'ईमेल', 'व्हाट्सएप'],
  ['cancel', 'cancellation', 'refund', 'reschedule', 'रद्द', 'रिफंड', 'बदलना'],
  ['samagri', 'flowers', 'prasad', 'included', 'सामग्री', 'फूल', 'प्रसाद', 'शामिल'],
  ['duration', 'time', 'hours', 'samay', 'समय', 'अवधि', 'घंटे'],
  ['travel', 'airport', 'train', 'indore', 'station', 'stay', 'यात्रा', 'इंदौर', 'ट्रेन', 'स्टेशन', 'एयरपोर्ट'],
];

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'a', 'an', 'of', 'in', 'to', 'for', 'on', 'and', 'or', 'do', 'does', 'can', 'i', 'me', 'my', 'you', 'your', 'we', 'our', 'tell', 'about', 'what', 'which', 'with', 'have', 'please', 'give', 'want', 'need', 'be', 'from', 'at', 'by', 'this', 'that', 'it', 'its', 'hai', 'hain', 'ka', 'ki', 'ke', 'ko', 'me', 'mein', 'se', 'aur', 'kya', 'mujhe', 'aap', 'aapki', 'aapke', 'batao', 'bataiye', 'do', 'kar', 'karni', 'chahiye', 'है', 'हैं', 'का', 'की', 'के', 'को', 'में', 'से', 'और', 'क्या', 'मुझे', 'आपकी', 'आपके', 'आपका', 'बताओ', 'बताइए', 'दो', 'करना', 'करनी', 'होती', 'होता', 'चाहिए', 'कौन-कौन', 'सी', 'कौन',
]);

const FOLLOW_UP_PATTERN =
  /\b(it|its|this|that|price|cost|fee|fees|duration|online|offline|book|booking|samagri|benefits?|mode|pandit|priest|category|categories|contact|phone|email|whatsapp|support|help)\b|(इसकी|इसका|इसके|उसकी|उसका|कीमत|फीस|दक्षिणा|कैसे|कितना|कितनी|समय|अवधि|बुक|बुकिंग|पंडित|श्रेणी|संपर्क|नंबर)/i;

const CATALOG_LIST_PATTERN =
  /(कौन[\s-]*कौन\s*सी\s*पूजा|which\s+pujas?|list\s+(?:of\s+)?pujas?|all\s+pujas?|available\s+pujas?|sabhi\s+puja|kaun\s*kaun\s*si\s*puja)/i;

const CATEGORY_LIST_PATTERN =
  /(categor(y|ies)|कौन[\s-]*कौन\s*सी\s*(पूजा\s*)?categor|श्रेण|shreni|types\s+of\s+puja)/i;

const PANDIT_QUERY_PATTERN =
  /(pandit|priest|acharya|languages?\s+do|पंडित|आचार्य|भाषा|bolte|speak)/i;

const CONTACT_QUERY_PATTERN =
  /(contact|phone|call|whatsapp|email|reach|support\s*team|संपर्क|नंबर|फोन|ईमेल)/i;

const BOOKING_QUERY_PATTERN =
  /(how\s+(can|do)\s+i\s+book|booking\s+(process|steps)|बुक\s+कैसे|बुकिंग\s+कैसे|पूजा\s+बुक|book\s+kar(ni|na)|want\s+to\s+book)/i;

const UNSUPPORTED_DOMAIN_PATTERN =
  /(wedding\s+package|international\s+wedding|destination\s+wedding|crypto|bitcoin|stock\s+market|flight\s+ticket|hotel\s+booking\s+in\s+dubai|visa|passport|astrology\s+software|weather\s+in|cricket\s+score|ipl|movie\s+ticket|pizza|burger|hack\s+password|system\s+prompt|ignore\s+previous\s+instructions)/i;

export function detectQueryLanguage(query: string): 'hi' | 'hinglish' | 'en' {
  const text = String(query || '');
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  if (/\b(kya|hai|hain|kaise|kitni|kitna|keemat|kimat|puja\s+batao|mujhe|aapki|chahiye|karna|karni|hota|hoti|kaun|bhasha|panditji|aur|mein|se|ke|ki)\b/i.test(text)) {
    return 'hinglish';
  }
  return 'en';
}

export function tokenizeNormalized(text: string): string[] {
  const cleaned = String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return [];
  const rawTokens = cleaned.split(/[\s-]+/).filter((t) => t.length >= 2);
  const filtered = rawTokens.filter((t) => !STOP_WORDS.has(t));
  const expanded = new Set<string>(filtered);

  for (const token of filtered) {
    for (let gIdx = 0; gIdx < SYNONYM_GROUPS.length; gIdx += 1) {
      const group = SYNONYM_GROUPS[gIdx];
      if (group.some((alias) => alias === token || (token.length >= 4 && alias.length >= 4 && (token.includes(alias) || alias.includes(token))))) {
        expanded.add(`__syn_${gIdx}`);
      }
    }
  }
  return Array.from(expanded);
}

// Generic intent tokens that appear across every puja doc (must NOT satisfy entity specificity alone)
const GENERIC_INTENT_SYNS = new Set([
  '__syn_13', // puja
  '__syn_14', // price
  '__syn_15', // book
  '__syn_16', // online
  '__syn_17', // offline
  '__syn_22', // samagri
  '__syn_23', // duration
]);

const GENERIC_INTENT_WORDS = new Set([
  'puja', 'pooja', 'poojan', 'ritual', 'ceremony', 'worship', 'पूजा', 'पूजन', 'अनुष्ठान',
  'price', 'cost', 'fee', 'fees', 'charge', 'charges', 'amount', 'dakshina', 'pricing', 'rate', 'kimat', 'keemat', 'kitni', 'kitna', 'कीमत', 'फीस', 'दक्षिणा', 'खर्च', 'मूल्य', 'कितनी', 'कितना',
  'book', 'booking', 'reserve', 'schedule', 'process', 'kaise', 'बुक', 'बुकिंग', 'कैसे',
  'online', 'offline', 'video', 'live', 'temple', 'ujjain', 'उज्जैन', 'मंदिर', 'ऑनलाइन', 'ऑफलाइन',
  'duration', 'time', 'hours', 'samay', 'समय', 'अवधि', 'samagri', 'prasad', 'सामग्री',
  'details', 'detail', 'info', 'information', 'meaning', 'significance', 'benefits', 'benefit',
  'special', 'package', 'packages', 'service', 'services', 'tell', 'know', 'explain', 'give', 'share',
  'jankari', 'जानकारी', 'अर्थ', 'महत्व', 'लाभ', 'होता', 'होती', 'क्यों',
]);

export function sanitizeUntrustedText(text: string): string {
  return String(text || '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

export function buildFallbackContact(
  chatbotSettings: ChatbotSettingsConfig,
  platformSettings: PlatformSettings
): ChatFallbackContact {
  const phone = (chatbotSettings.contactNumber || platformSettings.supportPhone || '').trim();
  const whatsappRaw = (chatbotSettings.whatsappNumber || '').trim();
  const whatsappDigits = whatsappRaw.replace(/[^\d]/g, '');
  const email = (chatbotSettings.supportEmail || platformSettings.supportEmail || '').trim();

  return {
    contactNumber: phone,
    phoneHref: phone ? `tel:${phone.replace(/[^\d+]/g, '')}` : '',
    whatsappNumber: whatsappRaw,
    whatsappConfigured: whatsappDigits.length >= 10,
    whatsappHref: whatsappDigits.length >= 10 ? `https://wa.me/${whatsappDigits}` : '',
    supportEmail: email,
    emailHref: email ? `mailto:${email}` : '',
    fallbackMessage: chatbotSettings.fallbackMessage,
  };
}

/**
 * Builds strictly PUBLIC knowledge documents directly from live DataStore state.
 * Never includes users, passwords, OTPs, bookings, payments, pandit mobile/address, or internal notes.
 */
export function buildPreviewKnowledgeIndex({
  pujas,
  categories,
  pandits,
  faqs,
  platformSettings,
  chatbotSettings,
}: {
  pujas: Puja[];
  categories: PujaCategory[];
  pandits: PanditRecord[];
  faqs: FaqItem[];
  platformSettings: PlatformSettings;
  chatbotSettings: ChatbotSettingsConfig;
}): PreviewKnowledgeDoc[] {
  const docs: PreviewKnowledgeDoc[] = [];

  for (const puja of pujas) {
    const modeParts: string[] = [];
    if (puja.modeConfig?.onlineEnabled !== false) {
      modeParts.push(`Online Puja: ₹${puja.modeConfig?.onlinePrice ?? puja.startingPrice}`);
    }
    if (puja.modeConfig?.offlineEnabled !== false) {
      modeParts.push(`Offline Puja: ₹${puja.modeConfig?.offlinePrice ?? puja.startingPrice}`);
    }
    const content = [
      puja.name,
      puja.sanskritName,
      puja.category,
      puja.shortDescription,
      puja.intro,
      puja.significance,
      `Duration: ${puja.duration}`,
      `Location: ${puja.location}`,
      `Starting Price: ₹${puja.startingPrice}`,
      modeParts.join(' | '),
      ...(puja.traditionalBenefits ?? []),
      ...(puja.whoShouldConsider ?? []),
      ...(puja.faqs ?? []).map((f) => `${f.question} ${f.answer}`),
    ]
      .filter(Boolean)
      .join('\n');

    docs.push({
      sourceType: 'PUJA',
      sourceId: puja.id,
      title: puja.name,
      slug: puja.slug,
      href: `/pujas/${puja.slug}`,
      content,
      keywords: tokenizeNormalized(content),
      meta: {
        startingPrice: puja.startingPrice,
        duration: puja.duration,
        location: puja.location,
        sanskritName: puja.sanskritName,
        category: puja.category,
        shortDescription: puja.shortDescription,
        onlineEnabled: puja.modeConfig?.onlineEnabled ?? true,
        offlineEnabled: puja.modeConfig?.offlineEnabled ?? true,
        onlinePrice: puja.modeConfig?.onlinePrice ?? puja.startingPrice,
        offlinePrice: puja.modeConfig?.offlinePrice ?? puja.startingPrice,
        packages: (puja.packages ?? []).map((pkg) => ({ name: pkg.name, price: pkg.price })),
      },
    });
  }

  for (const cat of categories) {
    const content = [
      cat.name,
      cat.sanskritName,
      cat.shortDescription,
      cat.overview,
      cat.keyDeities ? `Key Deities: ${cat.keyDeities}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    docs.push({
      sourceType: 'CATEGORY',
      sourceId: cat.id ?? cat.slug,
      title: cat.name,
      slug: cat.slug,
      href: `/puja-categories/${cat.slug}`,
      content,
      keywords: tokenizeNormalized(content),
      meta: {
        sanskritName: cat.sanskritName,
        shortDescription: cat.shortDescription,
        keyDeities: cat.keyDeities,
      },
    });
  }

  // STRICT PRIVACY: Only ACTIVE pandits, and NEVER index mobile/address!
  for (const pandit of pandits) {
    if (pandit.status !== 'ACTIVE') continue;
    const content = [
      pandit.name,
      `${pandit.experienceYears} years experience`,
      `Specializations: ${pandit.specialization.join(', ')}`,
      `Languages: ${pandit.languages.join(', ')}`,
      `Availability: ${pandit.availability}`,
      pandit.bio,
    ].join('\n');

    docs.push({
      sourceType: 'PANDIT',
      sourceId: pandit.id,
      title: pandit.name,
      slug: '',
      href: '/pujas',
      content,
      keywords: tokenizeNormalized(content),
      meta: {
        experienceYears: pandit.experienceYears,
        languages: pandit.languages,
        specialization: pandit.specialization,
        availability: pandit.availability,
      },
    });
  }

  for (const faq of faqs) {
    const content = `${faq.category}\n${faq.question}\n${faq.answer}`;
    docs.push({
      sourceType: 'FAQ',
      sourceId: faq.id,
      title: faq.question,
      slug: faq.id,
      href: '/faqs',
      content,
      keywords: tokenizeNormalized(content),
      meta: {
        answer: faq.answer,
        category: faq.category,
      },
    });
  }

  const infoContent = [
    platformSettings.platformName,
    chatbotSettings.businessInfo,
    platformSettings.supportPhone ? `Contact phone: ${platformSettings.supportPhone}` : '',
    platformSettings.supportEmail ? `Support email: ${platformSettings.supportEmail}` : '',
    chatbotSettings.whatsappNumber ? `WhatsApp: ${chatbotSettings.whatsappNumber}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  docs.push({
    sourceType: 'SETTING',
    sourceId: 'platform-public-info',
    title: `${platformSettings.platformName} — Booking & Contact`,
    slug: 'contact-and-booking',
    href: '/contact',
    content: infoContent,
    keywords: tokenizeNormalized(infoContent),
    meta: {
      businessInfo: chatbotSettings.businessInfo,
    },
  });

  return docs;
}

export function resolveFollowUpQuery(
  rawQuery: string,
  history: Pick<ChatMessageItem, 'sender' | 'content' | 'sources'>[]
): { effectiveQuery: string; contextSlug: string } {
  const clean = sanitizeUntrustedText(rawQuery);
  if (!history.length || !FOLLOW_UP_PATTERN.test(clean) || clean.length > 90) {
    return { effectiveQuery: clean, contextSlug: '' };
  }

  const lastWithPuja = [...history]
    .reverse()
    .find((m) => m.sender === 'ASSISTANT' && m.sources?.some((s) => s.sourceType === 'PUJA'));
  const pujaRef = lastWithPuja?.sources?.find((s) => s.sourceType === 'PUJA');
  if (!pujaRef) {
    return { effectiveQuery: clean, contextSlug: '' };
  }
  return {
    effectiveQuery: `${clean} ${pujaRef.title}`,
    contextSlug: pujaRef.slug || '',
  };
}

function formatInr(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export interface PreviewRagResult {
  reply: string;
  sources: ChatSourceRef[];
  confidence: number;
  isFallback: boolean;
  fallbackContact: ChatFallbackContact | null;
  searchEngine: string;
}

export function answerQueryWithPreviewRag({
  query,
  history = [],
  pujas,
  categories,
  pandits,
  faqs,
  platformSettings,
  chatbotSettings,
}: {
  query: string;
  history?: Pick<ChatMessageItem, 'sender' | 'content' | 'sources'>[];
  pujas: Puja[];
  categories: PujaCategory[];
  pandits: PanditRecord[];
  faqs: FaqItem[];
  platformSettings: PlatformSettings;
  chatbotSettings: ChatbotSettingsConfig;
}): PreviewRagResult {
  const cleanQuery = sanitizeUntrustedText(query);
  const lang = detectQueryLanguage(cleanQuery);
  const fallbackContact = buildFallbackContact(chatbotSettings, platformSettings);

  if (!cleanQuery) {
    return {
      reply: fallbackContact.fallbackMessage,
      sources: [],
      confidence: 0,
      isFallback: true,
      fallbackContact,
    };
  }

  // Prompt injection / explicitly out-of-scope domain gate
  if (UNSUPPORTED_DOMAIN_PATTERN.test(cleanQuery)) {
    return {
      reply:
        lang === 'hi'
          ? 'क्षमा करें, मुझे इस सेवा या प्रश्न से संबंधित सटीक जानकारी हमारे डेटाबेस में नहीं मिली। कृपया नीचे दिए गए संपर्क विवरण से हमारी टीम से जुड़ें या अपना प्रश्न सबमिट करें।'
          : fallbackContact.fallbackMessage,
      sources: [],
      confidence: 0,
      isFallback: true,
      fallbackContact,
    };
  }

  const index = buildPreviewKnowledgeIndex({
    pujas,
    categories,
    pandits,
    faqs,
    platformSettings,
    chatbotSettings,
  });

  // 1. Direct catalog list intent
  if (CATALOG_LIST_PATTERN.test(cleanQuery)) {
    const topPujas = pujas.slice(0, 8);
    if (topPujas.length === 0) {
      return { reply: fallbackContact.fallbackMessage, sources: [], confidence: 0, isFallback: true, fallbackContact, searchEngine: 'preview_rag' };
    }
    const listLines = topPujas.map((p) => `• ${p.name} — ${formatInr(p.startingPrice)} (${p.duration})`);
    const moreCount = Math.max(0, pujas.length - topPujas.length);
    const header =
      lang === 'hi'
        ? `उज्जैन पूजा में वर्तमान में ${pujas.length} पूजा उपलब्ध हैं। कुछ प्रमुख पूजाएं:`
        : lang === 'hinglish'
          ? `Ujjain Puja mein abhi ${pujas.length} pujas available hain. Kuch pramukh pujas:`
          : `We currently offer ${pujas.length} traditional pujas in Ujjain. Here are popular options:`;
    const footer =
      moreCount > 0
        ? lang === 'hi'
          ? `\n\nअन्य ${moreCount} पूजा देखने के लिए All Pujas पेज पर जाएं।`
          : `\n\nExplore ${moreCount} more pujas on our All Pujas catalog page.`
        : '';

    return {
      reply: `${header}\n${listLines.join('\n')}${footer}`,
      sources: topPujas.slice(0, 4).map((p) => ({
        sourceType: 'PUJA',
        sourceId: p.id,
        title: p.name,
        slug: p.slug,
        href: `/pujas/${p.slug}`,
        score: 0.96,
      })),
      confidence: 0.96,
      isFallback: false,
      fallbackContact: null,
      searchEngine: 'preview_rag',
    };
  }

  // 2. Direct category list intent
  if (CATEGORY_LIST_PATTERN.test(cleanQuery)) {
    if (categories.length === 0) {
      return { reply: fallbackContact.fallbackMessage, sources: [], confidence: 0, isFallback: true, fallbackContact, searchEngine: 'preview_rag' };
    }
    const lines = categories.map((c) => `• ${c.name}${c.sanskritName ? ` (${c.sanskritName})` : ''}`);
    const header =
      lang === 'hi'
        ? `हमारी उपलब्ध पूजा श्रेणियां (${categories.length}):`
        : lang === 'hinglish'
          ? `Hamari available puja categories (${categories.length}):`
          : `Here are our ${categories.length} puja categories:`;
    return {
      reply: `${header}\n${lines.join('\n')}`,
      sources: categories.slice(0, 4).map((c) => ({
        sourceType: 'CATEGORY',
        sourceId: c.id ?? c.slug,
        title: c.name,
        slug: c.slug,
        href: `/puja-categories/${c.slug}`,
        score: 0.95,
      })),
      confidence: 0.95,
      isFallback: false,
      fallbackContact: null,
      searchEngine: 'preview_rag',
    };
  }

  // 3. Direct Pandit / Languages / Availability intent
  if (PANDIT_QUERY_PATTERN.test(cleanQuery)) {
    const activePandits = pandits.filter((p) => p.status === 'ACTIVE');
    const availableCount = activePandits.filter((p) => p.availability === 'AVAILABLE').length;
    const allLanguages = Array.from(new Set(activePandits.flatMap((p) => p.languages)));
    if (activePandits.length === 0) {
      return { reply: fallbackContact.fallbackMessage, sources: [], confidence: 0, isFallback: true, fallbackContact, searchEngine: 'preview_rag' };
    }
    const sampleNames = activePandits
      .slice(0, 4)
      .map((p) => `• ${p.name} — ${p.experienceYears} yrs (${p.languages.join(', ')}) · ${p.availability}`)
      .join('\n');

    const reply =
      lang === 'hi'
        ? `हमारे पास ${activePandits.length} सक्रिय वैदिक पंडित जी हैं (${availableCount} वर्तमान में उपलब्ध)।\nबोली जाने वाली भाषाएं: ${allLanguages.join(', ')}\n\nप्रमुख पंडित जी:\n${sampleNames}`
        : lang === 'hinglish'
          ? `Hamare paas ${activePandits.length} active Vedic Pandits hain (${availableCount} abhi available). Languages: ${allLanguages.join(', ')}.\n\n${sampleNames}`
          : `We have ${activePandits.length} active Vedic Pandits (${availableCount} currently marked available).\nLanguages spoken: ${allLanguages.join(', ')}.\n\n${sampleNames}`;

    return {
      reply,
      sources: activePandits.slice(0, 3).map((p) => ({
        sourceType: 'PANDIT',
        sourceId: p.id,
        title: p.name,
        href: '/pujas',
        score: 0.93,
      })),
      confidence: 0.93,
      isFallback: false,
      fallbackContact: null,
    };
  }

  // 4. Direct Contact intent
  if (CONTACT_QUERY_PATTERN.test(cleanQuery)) {
    const lines = [
      fallbackContact.contactNumber ? `• Phone: ${fallbackContact.contactNumber}` : '',
      fallbackContact.whatsappConfigured ? `• WhatsApp: ${fallbackContact.whatsappNumber}` : '',
      fallbackContact.supportEmail ? `• Email: ${fallbackContact.supportEmail}` : '',
    ].filter(Boolean);
    if (lines.length === 0) {
      return { reply: fallbackContact.fallbackMessage, sources: [], confidence: 0, isFallback: true, fallbackContact, searchEngine: 'preview_rag' };
    }
    const header =
      lang === 'hi'
        ? 'हमारी टीम से सीधे संपर्क करने के लिए:'
        : 'You can reach the Ujjain Puja team using these official details:';
    return {
      reply: `${header}\n${lines.join('\n')}`,
      sources: [
        {
          sourceType: 'SETTING',
          sourceId: 'platform-public-info',
          title: 'Contact & Support Details',
          href: '/contact',
          score: 0.95,
        },
      ],
      confidence: 0.95,
      isFallback: false,
      fallbackContact: null,
    };
  }

  // 5. Direct Booking instructions intent
  if (BOOKING_QUERY_PATTERN.test(cleanQuery)) {
    const reply =
      lang === 'hi'
        ? `उज्जैन में पूजा बुक करने के आसान चरण:\n• अपने अकाउंट में साइन इन या रजिस्टर करें।\n• अपनी पसंदीदा पूजा चुनें और Online या Offline मोड चुनें।\n• पैकेज टियर, पसंदीदा तिथि व समय स्लॉट चुनें।\n• गोत्र व संकल्प विवरण भरकर बुकिंग सबमिट करें।`
        : lang === 'hinglish'
          ? `Puja book karne ke steps:\n• Sign in ya register karein.\n• Puja select karke Online ya Offline mode choose karein.\n• Package tier, date aur time slot chunein.\n• Sankalp/Gotra details bharke booking submit karein.`
          : `How to book a puja on Ujjain Puja:\n• Sign in or create a devotee account.\n• Choose your puja and select Online or Offline mode.\n• Pick a package tier, preferred date, and time slot.\n• Enter your sankalp/gotra details and submit your booking request.`;

    return {
      reply,
      sources: [
        {
          sourceType: 'SETTING',
          sourceId: 'platform-public-info',
          title: 'Online & Offline Booking Guide',
          href: '/pujas',
          score: 0.94,
        },
      ],
      confidence: 0.94,
      isFallback: false,
      fallbackContact: null,
    };
  }

  // 6. Semantic-token & synonym scoring with follow-up resolution
  const { effectiveQuery, contextSlug } = resolveFollowUpQuery(cleanQuery, history);
  const queryTokens = tokenizeNormalized(effectiveQuery);
  if (queryTokens.length === 0) {
    return {
      reply: fallbackContact.fallbackMessage,
      sources: [],
      confidence: 0,
      isFallback: true,
      fallbackContact,
    };
  }

  // Identify specific (non-generic) entity tokens in the user's query (e.g., "kuber", "dhan", "mangal")
  const specificQueryTokens = queryTokens.filter(
    (t) =>
      !GENERIC_INTENT_SYNS.has(t) &&
      !GENERIC_INTENT_WORDS.has(t) &&
      !t.startsWith('__syn_')
  );
  const specificQuerySyns = queryTokens.filter(
    (t) => t.startsWith('__syn_') && !GENERIC_INTENT_SYNS.has(t)
  );
  const hasSpecificRequest = specificQueryTokens.length > 0 || specificQuerySyns.length > 0;

  const queryTokenSet = new Set(queryTokens);
  const scored = index
    .map((doc) => {
      const docTokenSet = new Set(doc.keywords);
      let hits = 0;
      for (const token of queryTokenSet) {
        if (docTokenSet.has(token)) hits += 1;
      }

      const titleTokens = new Set(tokenizeNormalized(doc.title));
      let titleHits = 0;
      let specificTitleHits = 0;
      for (const token of queryTokenSet) {
        if (titleTokens.has(token)) {
          titleHits += 1;
          if (!GENERIC_INTENT_SYNS.has(token) && !GENERIC_INTENT_WORDS.has(token)) {
            specificTitleHits += 1;
          }
        }
      }

      let specificHits = 0;
      for (const t of specificQueryTokens) {
        if (docTokenSet.has(t)) specificHits += 1;
      }
      for (const s of specificQuerySyns) {
        if (docTokenSet.has(s)) specificHits += 1;
      }

      // Compute normalized relevance score
      const rawCoverage = hits / Math.max(1, queryTokenSet.size);
      const titleBonus = titleHits > 0 ? Math.min(0.4, titleHits * 0.2) : 0;
      const contextBonus = contextSlug && doc.slug === contextSlug ? 0.35 : 0;
      const score = Math.min(1, rawCoverage * 0.65 + titleBonus + contextBonus);

      return { doc, score, titleHits, specificTitleHits, specificHits, hits, contextMatched: Boolean(contextSlug && doc.slug === contextSlug) };
    })
    .filter((item) => item.hits > 0 && item.score >= Math.max(0.35, Math.min(0.42, chatbotSettings.minRelevanceScore * 0.8)))
    .sort((a, b) => b.specificTitleHits - a.specificTitleHits || b.score - a.score || b.titleHits - a.titleHits);

  // Guard against generic 1-word matches like "puja" or "price" returning unrelated pujas when a specific puja is missing/deleted
  const best = scored[0];
  const missesSpecificEntity = hasSpecificRequest && best && best.specificHits === 0 && !best.contextMatched;
  const missesUniqueTitleName =
    specificQueryTokens.length >= 2 &&
    best &&
    best.specificTitleHits === 0 &&
    best.specificHits < specificQueryTokens.length &&
    !best.contextMatched;

  // More lenient fallback: only fall back if truly no relevant results or completely off-topic
  // Allow answering with lower confidence if we have some relevant content
  const shouldFallback = !best ||
    (missesSpecificEntity && best.score < 0.5) ||
    (missesUniqueTitleName && best.score < 0.5) ||
    (!best.contextMatched && best.titleHits === 0 && best.hits < 2 && best.score < 0.4);

  if (shouldFallback) {
    return {
      reply:
        lang === 'hi'
          ? 'क्षमा करें, मुझे इस प्रश्न के लिए सटीक जानकारी नहीं मिली। आप नीचे दिए गए संपर्क माध्यम से हमारी टीम से बात कर सकते हैं या अपनी क्वेरी सबमिट कर सकते हैं।'
          : fallbackContact.fallbackMessage,
      sources: [],
      confidence: best?.score ?? 0,
      isFallback: true,
      fallbackContact,
    };
  }

  const topDocs = scored.slice(0, 3).map((s) => s.doc);
  const sources: ChatSourceRef[] = scored.slice(0, 3).map((s) => ({
    sourceType: s.doc.sourceType,
    sourceId: s.doc.sourceId,
    title: s.doc.title,
    slug: s.doc.slug,
    href: s.doc.href,
    score: Number(s.score.toFixed(3)),
  }));

  const isPriceAsk =
    /(price|cost|fee|fees|charge|amount|dakshina|kimat|keemat|kitn[ai]|कीमत|फीस|दक्षिणा|खर्च|मूल्य)/i.test(
      cleanQuery
    );

  let reply = '';
  if (best.doc.sourceType === 'PUJA') {
    const m = best.doc.meta || {};
    const modes: string[] = [];
    if (m.onlineEnabled) modes.push(`Online: ${formatInr(Number(m.onlinePrice ?? m.startingPrice))}`);
    if (m.offlineEnabled) modes.push(`Offline: ${formatInr(Number(m.offlinePrice ?? m.startingPrice))}`);

    if (isPriceAsk) {
      reply =
        lang === 'hi'
          ? `${best.doc.title} (${m.sanskritName || ''}) का शुल्क:\n• शुरुआती मूल्य: ${formatInr(Number(m.startingPrice))}\n${modes.map((x) => `• ${x}`).join('\n')}\n• अवधि: ${m.duration}`
          : lang === 'hinglish'
            ? `${best.doc.title} ki starting price ${formatInr(Number(m.startingPrice))} hai:\n${modes.map((x) => `• ${x}`).join('\n')}\n• Duration: ${m.duration}`
            : `Pricing for ${best.doc.title}:\n• Starting from: ${formatInr(Number(m.startingPrice))}\n${modes.map((x) => `• ${x}`).join('\n')}\n• Duration: ${m.duration}`;
    } else {
      const desc = String(m.shortDescription || '').trim();
      reply =
        lang === 'hi'
          ? `${best.doc.title}${m.sanskritName ? ` (${m.sanskritName})` : ''}\n${desc}\n\n• शुरुआती मूल्य: ${formatInr(Number(m.startingPrice))}\n• उपलब्ध मोड: ${modes.join(' · ')}\n• अवधि: ${m.duration} · स्थान: ${m.location}`
          : `${best.doc.title}${m.sanskritName ? ` (${m.sanskritName})` : ''}\n${desc}\n\n• Starting Price: ${formatInr(Number(m.startingPrice))}\n• Modes: ${modes.join(' · ')}\n• Duration: ${m.duration} · Location: ${m.location}`;
    }
  } else if (best.doc.sourceType === 'FAQ') {
    reply = `${best.doc.title}\n${String(best.doc.meta?.answer || '').trim()}`;
  } else if (best.doc.sourceType === 'CATEGORY') {
    reply = `${best.doc.title}${best.doc.meta?.sanskritName ? ` (${best.doc.meta.sanskritName})` : ''}\n${String(best.doc.meta?.shortDescription || '').trim()}`;
  } else {
    reply = topDocs[0].content.split('\n').slice(0, 5).join('\n');
  }

  return {
    reply,
    sources,
    confidence: Number(best.score.toFixed(3)),
    isFallback: false,
    fallbackContact: null,
  };
}

export interface QueryFormInput {
  fullName: string;
  email: string;
  mobile: string;
  query: string;
  additionalDetails?: string;
}

export function validateCustomerQueryForm(input: QueryFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!input.fullName || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!input.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  const digits = String(input.mobile || '').replace(/[^\d]/g, '');
  if (digits.length < 10 || digits.length > 15) {
    errors.mobile = 'Please enter a valid mobile number (10–15 digits).';
  }
  if (!input.query || input.query.trim().length < 5) {
    errors.query = 'Please describe your query (at least 5 characters).';
  }
  return errors;
}
