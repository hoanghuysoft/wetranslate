import { getSettings, saveSettings } from '@/services/settings-storage';
import { AVAILABLE_MODELS, DEFAULT_MODEL } from '@/types/translation';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { Button, Input, Label, Surface, Switch, TextField, useToast } from 'heroui-native';
import { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL);
  const [showApiKey, setShowApiKey] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const settings = await getSettings();
    setApiKey(settings.apiKey);
    setSelectedModel(settings.model);
  };

  const handleSave = useCallback(async () => {
    if (!selectedModel.trim()) {
      toast.show({
        variant: 'danger',
        label: 'Model không hợp lệ',
        description: 'Vui lòng chọn hoặc nhập tên model hợp lệ.',
      });
      return;
    }

    setIsSaving(true);
    try {
      await saveSettings({ apiKey, model: selectedModel });
      toast.show({
        variant: 'success',
        label: 'Đã lưu cài đặt',
        description: 'Đã lưu API key và cài đặt model.',
      });
    } catch (err) {
      toast.show({
        variant: 'danger',
        label: 'Lưu thất bại',
        description: 'Vui lòng thử lại.',
      });
    } finally {
      setIsSaving(false);
    }
  }, [apiKey, selectedModel, toast]);

  return (
    <View className="bg-background flex-1">
      <ScrollView
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 80,
          paddingHorizontal: 12,
          gap: 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View className='justify-center items-center'>
          <Text className="text-3xl font-bold text-foreground">
            Cài đặt
          </Text>
          <Text className="text-sm text-muted">
            Cấu hình dịch thuật của bạn
          </Text>
        </View>

        {/* API Key Section */}
        <Surface className="gap-4">
          <View className="justify-center items-center">
            <Image
              source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Google_Gemini_icon_2025.svg/960px-Google_Gemini_icon_2025.svg.png?_=20250728014952" }}
              style={{ width: 50, height: 50 }}
            />
          </View>
          <View className="gap-1">
            <Text className="text-lg font-semibold text-foreground">
              Cấu hình Google Gemini AI
            </Text>
            <Text className="text-sm text-muted">
              Lấy API key từ Google AI Studio. <Link href="https://ai.google.dev/gemini-api/docs/api-key" className="text-blue-500">Xem chi tiết</Link>
              . Khi đã lấy key vui lòng không chia sẻ cho bất kỳ ai với bất kỳ lý do nào.
            </Text>
          </View>

          <TextField>
            <Label>API Key</Label>
            <Input
              placeholder="Nhập API key của bạn"
              value={apiKey}
              onChangeText={setApiKey}
              secureTextEntry={!showApiKey}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </TextField>

          <View className="flex-row items-center justify-between">
            <Text className="text-foreground text-sm">Hiện API Key</Text>
            <Switch
              isSelected={showApiKey}
              onSelectedChange={setShowApiKey}
            />
          </View>
          <View className="flex-row items-center gap-1 justify-end">
            <Text className="text-sm text-muted text-right">
              Được cung cấp bởi Google Gemini
            </Text>
            <Image
              source={{ uri: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/1d/Google_Gemini_icon_2025.svg/960px-Google_Gemini_icon_2025.svg.png?_=20250728014952" }}
              style={{ width: 20, height: 20 }}
            />
          </View>
        </Surface>

        {/* Model Selection */}
        <Surface variant="default" className="gap-4">
          <View className="gap-1">
            <Text className="text-lg font-semibold text-foreground">
              Mô hình ngôn ngữ
            </Text>
            <Text className="text-sm text-muted">
              Chọn mô hình ngôn ngữ cho dịch thuật
            </Text>
          </View>

          {AVAILABLE_MODELS.map((model) => (
            <ModelOption
              key={model.value}
              label={model.label}
              value={model.value}
              isSelected={selectedModel === model.value}
              onSelect={() => setSelectedModel(model.value)}
            />
          ))}

          <ModelOption
            label="Cấu hình riêng"
            value="Nhập tên mô hình trên AI Studio"
            isSelected={!AVAILABLE_MODELS.some(m => m.value === selectedModel)}
            onSelect={() => {
              if (AVAILABLE_MODELS.some(m => m.value === selectedModel)) {
                setSelectedModel('');
              }
            }}
          />

          {!AVAILABLE_MODELS.some(m => m.value === selectedModel) && (
            <View className="mt-2">
              <TextField>
                <Label>Tên mô hình</Label>
                <Input
                  placeholder="ví dụ: gemini-2.5-pro"
                  value={selectedModel}
                  onChangeText={setSelectedModel}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </TextField>
            </View>
          )}
        </Surface>

        {/* About Section */}
        <Surface variant="default" className="gap-2">
          <Text className="text-lg font-semibold text-foreground">
            Giới thiệu
          </Text>
          <View>
            <Text className="text-muted text-sm">
              Ứng dụng dịch thuật với hỗ trợ dịch Tiếng Trung↔Tiếng Việt và Tiếng Anh↔Tiếng Việt.
              Được cung cấp bởi Google Gemini AI.
            </Text>
          </View>
        </Surface>

        {/* Save Button */}
        <Button
          variant="primary"
          size="lg"
          onPress={handleSave}
          isDisabled={isSaving}
        >
          <Button.Label>{isSaving ? 'Đang lưu...' : 'Lưu cài đặt'}</Button.Label>
        </Button>
      </ScrollView>
    </View>
  );
}

function ModelOption({
  label,
  value,
  isSelected,
  onSelect,
}: {
  label: string;
  value: string;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <Button
      variant={isSelected ? 'secondary' : 'outline'}
      onPress={onSelect}
      className={isSelected ? 'border-2 border-accent' : ''}
    >
      <View className="flex-row items-center gap-3 flex-1">
        <View
          style={{
            width: 20,
            height: 20,
            borderRadius: 10,
            borderWidth: 2,
            borderColor: isSelected ? '#208AEF' : '#8E8E93',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isSelected && (
            <View
              style={{
                width: 10,
                height: 10,
                borderRadius: 5,
                backgroundColor: '#208AEF',
              }}
            />
          )}
        </View>
        <View>
          <Text className="text-foreground font-medium">{label}</Text>
          <Text className="text-muted text-xs">{value}</Text>
        </View>
      </View>
    </Button>
  );
}
