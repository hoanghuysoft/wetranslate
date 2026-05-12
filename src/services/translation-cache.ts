import { storage } from './mmkv';
import { TranslationResult } from '@/types/translation';

const CACHE_KEY_PREFIX = '@wetranslate/cache_';

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return (hash >>> 0).toString(36);
}

function getCacheKey(text: string, language: string): string {
  const hash = hashString(text.trim().toLowerCase());
  return `${CACHE_KEY_PREFIX}${language}_${hash}`;
}

export function getCachedTranslation(text: string, language: string): TranslationResult | null {
  try {
    const key = getCacheKey(text, language);
    const raw = storage.getString(key);
    if (raw) {
      return JSON.parse(raw) as TranslationResult;
    }
  } catch (e) {
    console.error('Failed to load cached translation:', e);
  }
  return null;
}

export function saveCachedTranslation(text: string, language: string, result: TranslationResult): void {
  try {
    const key = getCacheKey(text, language);
    storage.set(key, JSON.stringify(result));
  } catch (e) {
    console.error('Failed to save cached translation:', e);
  }
}
