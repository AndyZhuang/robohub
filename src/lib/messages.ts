import en from '@/i18n/en.json';
import zh from '@/i18n/zh.json';
import ja from '@/i18n/ja.json';
import ko from '@/i18n/ko.json';
import type { Locale } from './i18n';

const messages: Record<Locale, any> = { en, zh, ja, ko };

export function getMessages(locale: Locale) {
  return messages[locale] || messages.en;
}

export type MessageKey = keyof typeof en;
