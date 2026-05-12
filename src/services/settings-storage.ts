import { storage } from './mmkv';
import { AppSettings, DEFAULT_MODEL } from '@/types/translation';

const SETTINGS_KEY = '@wetranslate/settings';

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = storage.getString(SETTINGS_KEY);
    if (raw) {
      return JSON.parse(raw) as AppSettings;
    }
  } catch (e) {
    console.error('Failed to load settings:', e);
  }
  return { apiKey: '', model: DEFAULT_MODEL };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    storage.set(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Failed to save settings:', e);
  }
}

export async function getApiKey(): Promise<string> {
  const settings = await getSettings();
  return settings.apiKey;
}

export async function getModel(): Promise<string> {
  const settings = await getSettings();
  return settings.model;
}
