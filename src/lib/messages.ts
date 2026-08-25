import en from '@/i18n/en.json';
import zh from '@/i18n/zh.json';
import type { Locale } from './i18n';

const messages: Record<Locale, typeof en> = { en, zh };

export function getMessages(locale: Locale) {
  return messages[locale] || messages.en;
}

export type MessageKey = keyof typeof en;
