export interface WordExplanation {
  /** The original word/phrase */
  word: string;
  /** Pinyin or phonetic transcription */
  phonetic: string;
  /** Part of speech (noun, verb, adj, etc.) */
  partOfSpeech: string;
  /** Meaning/definition in Vietnamese */
  meaning: string;
  /** Example usage sentence */
  example?: string;
  /** Example sentence translation */
  exampleTranslation?: string;
}

export interface TranslationResult {
  /** The translated text */
  translation: string;
  /** Word-by-word explanations */
  wordExplanations: WordExplanation[];
  /** Translation notes, if any */
  notes?: string;
}

export interface HistoryEntry {
  /** Unique ID */
  id: string;
  /** The original word/phrase */
  word: string;
  /** Phonetic transcription */
  phonetic: string;
  /** Part of speech */
  partOfSpeech: string;
  /** Meaning/definition */
  meaning: string;
  /** Example sentence */
  example?: string;
  /** Example translation */
  exampleTranslation?: string;
  /** Source language */
  sourceLanguage: 'chinese' | 'english';
  /** Timestamp when saved */
  savedAt: number;
}

export interface AppSettings {
  /** Gemini API key */
  apiKey: string;
  /** Model to use for translation */
  model: string;
}

export const AVAILABLE_MODELS = [
  { label: 'Gemma 4 26b', value: 'gemma-4-26b-a4b-it' },
  { label: 'Gemini 3.1 Flash Lite', value: 'gemini-3.1-flash-lite' },
  { label: 'Gemini 3.1 Pro Preview', value: 'gemini-3.1-pro-preview' },
] as const;

export const DEFAULT_MODEL = 'gemini-3.1-flash-lite';
