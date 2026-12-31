import type { FaqItem } from '../types';

/**
 * FAQs are stored in the backend Settings collection.
 * Previously sample FAQs served as demo content;
 * they are now managed by admin through the platform settings UI.
 */
export const ALL_FAQS: FaqItem[] = [];

/**
 * FAQ categories are configured in the backend.
 */
export const FAQ_CATEGORIES: FaqItem['category'][] = [];