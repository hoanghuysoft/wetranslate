import { saveMultipleWordsToHistory } from '@/services/history-storage';
import { getCachedTranslation, saveCachedTranslation } from '@/services/translation-cache';
import { translateText } from '@/services/translation-service';
import { TranslationResult } from '@/types/translation';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Button, Label, Spinner, Surface, Tabs, TextArea, TextField } from 'heroui-native';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function TranslateScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('chinese');
  const [inputText, setInputText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Check cache when inputText or activeTab changes
  useEffect(() => {
    if (!inputText.trim()) {
      return;
    }
    const cached = getCachedTranslation(inputText, activeTab);
    if (cached) {
      setResult(cached);
      setTranslatedText(inputText);
      setError(null);
    }
  }, [inputText, activeTab]);

  const handleTranslate = useCallback(async () => {
    if (!inputText.trim()) {
      setError('Please enter text to translate.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const sourceLanguage = activeTab === 'chinese' ? 'chinese' : 'english';
      const translationResult = await translateText(inputText, sourceLanguage as 'chinese' | 'english');

      saveCachedTranslation(inputText, sourceLanguage, translationResult);
      setResult(translationResult);
      setTranslatedText(inputText);

      // Save word explanations to history
      if (translationResult.wordExplanations.length > 0) {
        await saveMultipleWordsToHistory(
          translationResult.wordExplanations,
          sourceLanguage as 'chinese' | 'english',
        );
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Translation failed. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [inputText, activeTab]);

  const handleClear = useCallback(() => {
    setInputText('');
    setTranslatedText('');
    setResult(null);
    setError(null);
  }, []);

  const isCurrentTextTranslated = inputText.trim() && inputText.trim() === translatedText.trim();

  return (
    <View className="bg-background flex-1">
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 80,
          paddingHorizontal: 16,
          gap: 16,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={{ alignItems: 'center', gap: 4 }}>
          <Image source={require('../../../assets/images/splash-icon.png')} style={{ width: 80, height: 80 }} contentFit='contain' />
          <Text className="text-3xl font-bold text-foreground">
            WeTranslate
          </Text>
          <Text className="text-sm text-muted text-center">
            Trình dịch kết hợp Gemini AI trong hệ sinh thái WeLove bởi Tech Fox
          </Text>
        </View>

        {/* Language Tabs */}
        <Tabs value={activeTab} onValueChange={(val) => { setActiveTab(val); setResult(null); setError(null); setTranslatedText(''); }}>
          <Tabs.List>
            <Tabs.ScrollView>
              <Tabs.Indicator />
              <Tabs.Trigger value="chinese">
                <Tabs.Label>Trung → Việt</Tabs.Label>
              </Tabs.Trigger>
              <Tabs.Trigger value="english">
                <Tabs.Label>Anh → Việt</Tabs.Label>
              </Tabs.Trigger>
            </Tabs.ScrollView>
          </Tabs.List>

          {/* Chinese Tab */}
          <Tabs.Content value="chinese" className="gap-4">
            <TranslateInput
              placeholder="Nhập văn bản tiếng Trung..."
              value={inputText}
              onChangeText={setInputText}
            />
          </Tabs.Content>

          {/* English Tab */}
          <Tabs.Content value="english" className="gap-4">
            <TranslateInput
              placeholder="Nhập văn bản tiếng Anh..."
              value={inputText}
              onChangeText={setInputText}
            />
          </Tabs.Content>
        </Tabs>

        {/* Action Buttons */}
        <View className="flex-row gap-3">
          <View className="flex-1">
            <Button
              variant="primary"
              onPress={handleTranslate}
              isDisabled={isLoading || !inputText.trim()}
            >
              {isLoading ? (
                <Spinner size="sm" color="#fff" />
              ) : (
                <Button.Label>{isCurrentTextTranslated ? 'Dịch lại' : 'Dịch'}</Button.Label>
              )}
            </Button>
          </View>
          {(inputText || result) && (
            <Button variant="outline" onPress={handleClear}>
              <Button.Label>Xóa</Button.Label>
            </Button>
          )}
        </View>

        {/* Test Routing Button */}
        {/* <Button
          variant="outline"
          onPress={() => router.push(`/processtext?text=${encodeURIComponent('Technology. Front-end developed using a reactive UI framework with the integration if ReactJS, SCSS; Database using a API of themoviedb ; Preequisites.')}`)}
        >
          <Button.Label>🧪 Test Modal Routing</Button.Label>
        </Button> */}

        {/* Error Display */}
        {error && (
          <Surface variant="default" className="border border-danger p-4 rounded-xl">
            <Text className="text-danger" selectable>{error}</Text>
          </Surface>
        )}

        {/* Translation Result */}
        {result && (
          <View className="gap-4">
            {/* Translation */}
            <View className="gap-2">
              <Label>
                <Label.Text className="text-base font-semibold">Kết quả dịch</Label.Text>
              </Label>
              <Surface variant="default">
                <Text className="text-foreground text-base leading-6" selectable>
                  {result.translation}
                </Text>
              </Surface>
            </View>

            {/* Word Explanations */}
            {result.wordExplanations.length > 0 && (
              <View className="gap-2">
                <Label>
                  <Label.Text className="text-base font-semibold">Từ vựng</Label.Text>
                </Label>
                {result.wordExplanations.map((word, index) => (
                  <Surface key={index}>
                    <View className="flex-row items-center gap-2 flex-wrap">
                      <Text className="text-foreground text-lg font-bold" selectable>
                        {word.word}
                      </Text>
                      {word.phonetic && (
                        <Text className="text-muted text-sm" selectable>
                          [{word.phonetic}]
                        </Text>
                      )}
                      {word.partOfSpeech && (
                        <View className="bg-accent/10 px-2 py-0.5 rounded-full">
                          <Text className="text-accent text-xs">
                            {word.partOfSpeech}
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text className="text-foreground" selectable>
                      {word.meaning}
                    </Text>
                    {word.example && (
                      <View className="bg-default-100 p-3 rounded-lg gap-1 mt-1">
                        <Text className="text-foreground text-sm italic" selectable>
                          "{word.example}"
                        </Text>
                        {word.exampleTranslation && (
                          <Text className="text-muted text-sm" selectable>
                            → {word.exampleTranslation}
                          </Text>
                        )}
                      </View>
                    )}
                  </Surface>
                ))}
              </View>
            )}

            {/* Translation Notes */}
            {result.notes && (
              <Surface className="gap-2">
                <Label>
                  <Label.Text className="text-base font-semibold">Ghi chú</Label.Text>
                </Label>
                <View>
                  <Text className="text-muted text-sm" selectable>
                    {result.notes}
                  </Text>
                </View>
              </Surface>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function TranslateInput({
  placeholder,
  value,
  onChangeText,
}: {
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
}) {
  return (
    <TextField>
      <Label>Văn bản cần dịch</Label>
      <TextArea
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        numberOfLines={5}
        className="min-h-[120px]"
      />
    </TextField>
  );
}
