import { clearHistory, deleteHistoryEntry, getHistory } from '@/services/history-storage';
import { HistoryEntry } from '@/types/translation';
import { useFocusEffect } from 'expo-router';
import { Button, Dialog, Surface, Tabs } from 'heroui-native';
import { useCallback, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [activeTab, setActiveTab] = useState('chinese');

  const loadHistory = useCallback(async () => {
    const data = await getHistory();
    setHistory(data);
  }, []);

  // Reload history every time the tab is focused
  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory]),
  );

  const handleDelete = useCallback(async (id: string) => {
    await deleteHistoryEntry(id);
    await loadHistory();
  }, [loadHistory]);

  const handleClearAll = useCallback(async () => {
    await clearHistory();
    setHistory([]);
    setShowClearDialog(false);
  }, []);

  const renderItem = useCallback(({ item }: { item: HistoryEntry }) => (
    <WordCard entry={item} onDelete={handleDelete} />
  ), [handleDelete]);

  const keyExtractor = useCallback((item: HistoryEntry) => item.id, []);

  const filteredHistory = history.filter(item => item.sourceLanguage === activeTab);

  return (
    <View className="bg-background flex-1">
      {/* Header */}
      <View style={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 12,
      }}>
        <View className="flex-row items-center justify-between ">
          <View>
            <Text className="text-3xl font-bold text-foreground">
              Lịch sử từ vựng
            </Text>
            <Text className="text-sm text-muted">
              {filteredHistory.length} từ đã lưu
            </Text>
          </View>
          {filteredHistory.length > 0 && (
            <Button
              variant="danger-soft"
              size="sm"
              onPress={() => setShowClearDialog(true)}
            >
              <Button.Label>Xóa hết</Button.Label>
            </Button>
          )}
        </View>

        {/* Language Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <Tabs.List>
            <Tabs.Indicator />
            <Tabs.Trigger value="chinese">
              <Tabs.Label>🇨🇳 Tiếng Trung</Tabs.Label>
            </Tabs.Trigger>
            <Tabs.Trigger value="english">
              <Tabs.Label>🇬🇧 Tiếng Anh</Tabs.Label>
            </Tabs.Trigger>
          </Tabs.List>
        </Tabs>
      </View>

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <View className="flex-1 items-center justify-center gap-4 px-8">
          <Text className="text-muted text-center text-base">
            Chưa có từ vựng nào được lưu. Hãy dịch một đoạn văn bản và từ vựng sẽ xuất hiện tại đây.
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHistory}
          renderItem={renderItem}
          keyExtractor={keyExtractor}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: insets.bottom + 80,
            gap: 12,
          }}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Clear Confirmation Dialog */}
      <Dialog isOpen={showClearDialog} onOpenChange={setShowClearDialog}>
        <Dialog.Portal>
          <Dialog.Overlay />
          <Dialog.Content>
            <Dialog.Title>Xóa hết lịch sử</Dialog.Title>
            <Dialog.Description>
              Bạn có chắc chắn muốn xóa tất cả các từ đã lưu? Hành động này không thể hoàn tác.
            </Dialog.Description>
            <View className="flex-row gap-3 mt-4 justify-end">
              <Button variant="outline" onPress={() => setShowClearDialog(false)}>
                <Button.Label>Hủy</Button.Label>
              </Button>
              <Button variant="danger" onPress={handleClearAll}>
                <Button.Label>Xóa hết</Button.Label>
              </Button>
            </View>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog>
    </View>
  );
}

function WordCard({ entry, onDelete }: { entry: HistoryEntry; onDelete: (id: string) => void }) {
  const languageEmoji = entry.sourceLanguage === 'chinese' ? '🇨🇳' : '🇬🇧';
  const date = new Date(entry.savedAt);
  const dateStr = `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;

  return (
    <Surface variant="default">
      {/* Header */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-2 flex-1 flex-wrap">
          <Text className="text-foreground text-lg font-bold" selectable>
            {entry.word}
          </Text>
          {entry.phonetic && (
            <Text className="text-muted text-sm" selectable>
              [{entry.phonetic}]
            </Text>
          )}
          {entry.partOfSpeech && (
            <View className="bg-accent/10 px-2 py-0.5 rounded-full">
              <Text className="text-accent text-xs">
                {entry.partOfSpeech}
              </Text>
            </View>
          )}
        </View>
        <View className="flex-row items-center gap-2">
          <Text style={{ fontSize: 14 }}>{languageEmoji}</Text>
          <Button
            variant="ghost"
            size="sm"
            isIconOnly
            onPress={() => onDelete(entry.id)}
          >
            <Text className="text-danger">✕</Text>
          </Button>
        </View>
      </View>

      {/* Meaning */}
      <Text className="text-foreground" selectable>
        {entry.meaning}
      </Text>

      {/* Example */}
      {entry.example && (
        <View className="bg-default-100 p-3 rounded-lg gap-1">
          <Text className="text-foreground text-sm italic" selectable>
            "{entry.example}"
          </Text>
          {entry.exampleTranslation && (
            <Text className="text-muted text-sm" selectable>
              → {entry.exampleTranslation}
            </Text>
          )}
        </View>
      )}

      {/* Date */}
      <Text className="text-muted text-xs mt-1">
        Đã lưu ngày {dateStr}
      </Text>
    </Surface>
  );
}
