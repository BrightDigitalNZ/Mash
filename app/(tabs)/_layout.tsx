import { Tabs } from 'expo-router';
import { Text } from 'react-native';

import { useTheme } from '@/components/ui';
import { copy } from '@/lib/copy';
import { fonts } from '@/theme';

const GLYPHS: Record<string, string> = { intros: '⌂', matchmaker: '+', chats: '◠', me: '◯' };

export default function TabsLayout() {
  const { c } = useTheme();
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        // The bar itself is drawn once for the whole app, in app/_layout.tsx, so it also
        // shows on screens outside these four.
        tabBarStyle: { display: 'none' },
        tabBarActiveTintColor: c.tabActive,
        tabBarInactiveTintColor: c.tabInactive,
        tabBarLabelStyle: { fontFamily: fonts.semibold, fontSize: 12.5, marginTop: 2 },
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20, lineHeight: 24 }}>{GLYPHS[route.name] ?? '·'}</Text>,
        sceneStyle: { backgroundColor: c.background },
      })}
    >
      <Tabs.Screen name="intros" options={{ title: copy.tabs.intros, tabBarAccessibilityLabel: copy.tabs.intros }} />
      <Tabs.Screen name="matchmaker" options={{ title: copy.tabs.friends, tabBarAccessibilityLabel: copy.tabs.friends }} />
      <Tabs.Screen name="chats" options={{ title: copy.tabs.chats, tabBarAccessibilityLabel: copy.tabs.chats }} />
      <Tabs.Screen name="me" options={{ title: copy.tabs.me, tabBarAccessibilityLabel: copy.tabs.me }} />
    </Tabs>
  );
}
