import { Tabs } from "expo-router";
import { CustomTabBar } from "../../components/navigation/CustomTabBar";

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Translate', animation: 'none' as any }} />
      <Tabs.Screen name="history" options={{ title: 'History', animation: 'none' as any }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', animation: 'none' as any }} />
    </Tabs>
  );
}
