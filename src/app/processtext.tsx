import { saveMultipleWordsToHistory } from '@/services/history-storage';
import { translateText } from '@/services/translation-service';
import { TranslationResult } from '@/types/translation';
import { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Accordion, BottomSheet, Button, Spinner } from 'heroui-native';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * Process Text Modal Screen
 * This screen is launched when the user selects text in another app
 * and chooses "WeTranslate" from the text selection toolbar.
 * The selected text is passed via the `text` query parameter
 * (set by the root layout's intent handling).
 */
export default function ProcessTextScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ text?: string }>();
  const insets = useSafeAreaInsets();
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const selectedText = params.text || '';

  // Delay opening to prevent ghost taps from the launching button
  useEffect(() => {
    const timer = setTimeout(() => setIsOpen(true), 100);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (selectedText) {
      handleTranslate();
    }
  }, [selectedText]);

  // Handle Android back button
  useEffect(() => {
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      handleClose();
      return true;
    });
    return () => backHandler.remove();
  }, []);

  const handleTranslate = useCallback(async () => {
    if (!selectedText.trim()) return;

    setIsLoading(true);
    setError(null);

    try {
      // Auto-detect language: if it contains CJK characters, treat as Chinese
      const hasCJK = /[\u4e00-\u9fff\u3400-\u4dbf]/.test(selectedText);
      const sourceLanguage = hasCJK ? 'chinese' : 'english';

      const translationResult = await translateText(selectedText, sourceLanguage);
      setResult(translationResult);

      // Save word explanations to history
      if (translationResult.wordExplanations.length > 0) {
        await saveMultipleWordsToHistory(
          translationResult.wordExplanations,
          sourceLanguage,
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Translation failed.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [selectedText]);

  const handleClose = useCallback(() => {
    setIsOpen(false);

    // Wait for the BottomSheet close animation to finish
    setTimeout(() => {
      if (router.canGoBack()) {
        // If we are inside the app, just go back
        router.back();
      } else {
        // If we can't go back, we were launched externally as an overlay.
        // We need to finish the activity to return the user to their original app.
        if (Platform.OS === 'android') {
          try {
            const { finishActivity } = require('../../modules/process-text');
            finishActivity();
          } catch {
            // Fallback if module not available
          }
        }
      }
    }, 300);
  }, [router]);

  return (
    <View style={{ flex: 1 }}>
      <BottomSheet
        isOpen={isOpen}
        onOpenChange={(open) => {
          if (!open) handleClose();
        }}
      >
        <BottomSheet.Portal>
          <BottomSheet.Overlay />
          <BottomSheet.Content
            snapPoints={['50%', '85%']}
            enableDynamicSizing={false}
            enableOverDrag={false}
            contentContainerClassName="h-full"
          >
            <BottomSheetScrollView
              contentContainerStyle={{
                paddingBottom: insets.bottom + 16,
                gap: 24,
              }}
            >
              {/* Header */}
              <View className="flex-row items-center justify-between">
                <Text className="text-xl font-bold text-foreground">
                  Instant Translate
                </Text>
                <BottomSheet.Close />
              </View>

              {/* Loading State */}
              {isLoading && (
                <View className="items-center py-8 gap-3">
                  <Spinner size="md" />
                  <Text className="text-muted">Translating...</Text>
                </View>
              )}

              {/* Error */}
              {error && (
                <View className="gap-3">
                  <View className="py-2">
                    <Text className="text-foreground text-sm" selectable>{error}</Text>
                  </View>
                  <Button variant="secondary" onPress={handleTranslate}>
                    <Button.Label>Retry</Button.Label>
                  </Button>
                </View>
              )}

              {/* Result */}
              {result && (
                <View className="gap-6">
                  {/* Translation */}
                  <View className="gap-2">
                    <Text className="text-foreground text-2xl font-semibold leading-8" selectable>
                      {result.translation}
                    </Text>
                  </View>

                  <Accordion selectionMode="multiple" className="gap-2">
                    {/* Word Explanations */}
                    {result.wordExplanations.length > 0 && (
                      <Accordion.Item value="keywords">
                        <Accordion.Trigger>
                          <Text className="text-foreground text-base font-semibold flex-1">
                            Key Words ({result.wordExplanations.length})
                          </Text>
                          <Accordion.Indicator />
                        </Accordion.Trigger>
                        <Accordion.Content>
                          <View className="gap-4 pt-2">
                            {result.wordExplanations.map((word, index) => (
                              <View key={index} className="gap-1.5">
                                <View className="flex-row items-center gap-2 flex-wrap">
                                  <Text className="text-foreground font-bold" selectable>
                                    {word.word}
                                  </Text>
                                  {word.phonetic && (
                                    <Text className="text-muted text-xs" selectable>
                                      [{word.phonetic}]
                                    </Text>
                                  )}
                                  {word.partOfSpeech && (
                                    <Text className="text-muted text-xs">
                                      {word.partOfSpeech}
                                    </Text>
                                  )}
                                </View>
                                <Text className="text-foreground text-sm" selectable>
                                  {word.meaning}
                                </Text>
                                {word.example && (
                                  <View className="gap-0.5 mt-1">
                                    <Text className="text-foreground text-xs italic" selectable>
                                      "{word.example}"
                                    </Text>
                                    {word.exampleTranslation && (
                                      <Text className="text-muted text-xs" selectable>
                                        → {word.exampleTranslation}
                                      </Text>
                                    )}
                                  </View>
                                )}
                              </View>
                            ))}
                          </View>
                        </Accordion.Content>
                      </Accordion.Item>
                    )}

                    {/* Notes */}
                    {result.notes && (
                      <Accordion.Item value="notes">
                        <Accordion.Trigger>
                          <Text className="text-foreground text-base font-semibold flex-1">
                            Notes
                          </Text>
                          <Accordion.Indicator />
                        </Accordion.Trigger>
                        <Accordion.Content>
                          <Text className="text-muted text-sm pt-2" selectable>
                            {result.notes}
                          </Text>
                        </Accordion.Content>
                      </Accordion.Item>
                    )}
                  </Accordion>
                </View>
              )}
            </BottomSheetScrollView>
          </BottomSheet.Content>
        </BottomSheet.Portal>
      </BottomSheet>
    </View>
  );
}
