import { storage } from './mmkv';
import { HistoryEntry, WordExplanation } from '@/types/translation';

const HISTORY_KEY = '@wetranslate/history';

export async function getHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = storage.getString(HISTORY_KEY);
    if (raw) {
      return JSON.parse(raw) as HistoryEntry[];
    }
  } catch (e) {
    console.error('Failed to load history:', e);
  }
  return [];
}

export async function saveWordToHistory(
  explanation: WordExplanation,
  sourceLanguage: 'chinese' | 'english',
): Promise<void> {
  try {
    const history = await getHistory();

    // Check if word already exists — if so, keep existing entry
    const exists = history.some(
      (entry) =>
        entry.word.toLowerCase() === explanation.word.toLowerCase() &&
        entry.sourceLanguage === sourceLanguage,
    );

    if (exists) {
      return; // Word already in history, don't duplicate
    }

    const newEntry: HistoryEntry = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      word: explanation.word,
      phonetic: explanation.phonetic,
      partOfSpeech: explanation.partOfSpeech,
      meaning: explanation.meaning,
      example: explanation.example,
      exampleTranslation: explanation.exampleTranslation,
      sourceLanguage,
      savedAt: Date.now(),
    };

    const updated = [newEntry, ...history];
    storage.set(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to save to history:', e);
  }
}

export async function saveMultipleWordsToHistory(
  explanations: WordExplanation[],
  sourceLanguage: 'chinese' | 'english',
): Promise<void> {
  for (const explanation of explanations) {
    await saveWordToHistory(explanation, sourceLanguage);
  }
}

export async function deleteHistoryEntry(id: string): Promise<void> {
  try {
    const history = await getHistory();
    const updated = history.filter((entry) => entry.id !== id);
    storage.set(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Failed to delete history entry:', e);
  }
}

export async function clearHistory(): Promise<void> {
  try {
    storage.remove(HISTORY_KEY);
  } catch (e) {
    console.error('Failed to clear history:', e);
  }
}
