import { GoogleGenAI, HarmCategory, HarmBlockThreshold } from '@google/genai';
import { TranslationResult } from '@/types/translation';
import { getSettings } from './settings-storage';

import chinesePrompt from '@/systempromt/chinese-vietnamese';
import englishPrompt from '@/systempromt/english-vietnamese';

// Load system prompts from wrapped typescript files
const SYSTEM_PROMPTS: Record<string, string> = {
  chinese: chinesePrompt,
  english: englishPrompt,
};

export async function translateText(
  text: string,
  sourceLanguage: 'chinese' | 'english',
): Promise<TranslationResult> {
  const settings = await getSettings();

  if (!settings.apiKey) {
    throw new Error('API key not configured. Please set your Gemini API key in Settings.');
  }

  if (!text.trim()) {
    throw new Error('Please enter text to translate.');
  }

  const ai = new GoogleGenAI({ apiKey: settings.apiKey });
  const systemInstruction = SYSTEM_PROMPTS[sourceLanguage];

  const response = await ai.models.generateContent({
    model: settings.model,
    contents: `Translate the following text:\n\n${text}`,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
        {
          category: HarmCategory.HARM_CATEGORY_CIVIC_INTEGRITY,
          threshold: HarmBlockThreshold.BLOCK_NONE,
        },
      ],
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error('Empty response from Gemini API.');
  }

  try {
    let rawText = responseText.trim();
    
    // Strip markdown code blocks if present
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
    }

    // Attempt to extract JSON using regex if there's leading/trailing conversational text
    const jsonMatch = rawText.match(/({[\s\S]*}|\[[\s\S]*\])/);
    if (jsonMatch) {
      rawText = jsonMatch[0];
    }

    let parsed = JSON.parse(rawText);

    // If the model returned an array, take the first element
    if (Array.isArray(parsed) && parsed.length > 0) {
      parsed = parsed[0];
    }

    const result = parsed as TranslationResult;

    // Validate the response structure
    if (!result || !result.translation) {
      throw new Error('Invalid response: missing translation field.');
    }

    if (!Array.isArray(result.wordExplanations)) {
      result.wordExplanations = [];
    }

    return result;
  } catch (parseError) {
    // If JSON parsing fails, try to extract the translation from the text
    console.error('Failed to parse JSON response:', parseError);
    return {
      translation: responseText,
      wordExplanations: [],
      notes: 'Response could not be parsed as structured data.',
    };
  }
}
