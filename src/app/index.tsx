import { Avatar, Button, Label, Surface, Tabs, TextArea, TextField } from 'heroui-native';
import { useState } from 'react';
import { Text, View } from "react-native";
import { useSafeAreaInsets } from 'react-native-safe-area-context';


export default function Index() {
  const insects = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState('tab1');
  return (
    <View className="bg-background flex-1 p-4 gap-4">
      <View style={{ paddingTop: 8 }}></View>
      <View style={{
        flexDirection: 'row',
        alignItems: 'center',
      }}>
        <View style={{ width: 40 }} />
        <Text className="text-2xl font-bold text-foreground text-center flex-1">
          WeTranslate
        </Text>
        <Avatar alt={''}>
          <Avatar.Fallback>AB</Avatar.Fallback>
        </Avatar>
      </View>
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <Tabs.List>
          <Tabs.Indicator />
          <Tabs.Trigger value="tab1">
            <Tabs.Label>Chinese Translator</Tabs.Label>
          </Tabs.Trigger>
          <Tabs.Trigger value="tab2">
            <Tabs.Label>English Translator</Tabs.Label>
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="tab1" className="gap-4">
          <TextField>
            <Label>Translate content</Label>
            <TextArea placeholder="Enter chinese text here..." />
          </TextField>
          <Button>
            <Button.Label>Translate</Button.Label>
          </Button>
          <Label>
            <Label.Text>Result</Label.Text>
          </Label>
          <Surface variant="default">
            <Text className="text-foreground">Content</Text>
          </Surface>
        </Tabs.Content>
        <Tabs.Content value="tab2" className='gap-4'>
          <TextField>
            <Label>Translate content</Label>
            <TextArea placeholder="Enter english text here..." />
          </TextField>
          <Button>
            <Button.Label>Translate</Button.Label>
          </Button>
          <Label>
            <Label.Text>Result</Label.Text>
          </Label>
          <Surface variant="default">
            <Text className="text-foreground">Content</Text>
          </Surface>
        </Tabs.Content>
      </Tabs>
    </View>
  );
}
