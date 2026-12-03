import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useTheme } from 'styled-components/native';

export default function TabsLayout() {
  const theme = useTheme();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.colors.surface,
          borderTopColor: theme.colors.outline,
          borderTopWidth: 1,
          height: 68,
          paddingBottom: 10,
          paddingTop: 8,
        },
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
        tabBarLabelStyle: {
          fontFamily: theme.fonts.bodySemiBold,
          fontSize: 11,
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Arena',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'shield' : 'shield-outline'}
              size={size - 2}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="almanaque"
        options={{
          title: 'Jogadores',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'search' : 'search-outline'}
              size={size - 2}
              color={String(color)}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="duelos"
        options={{
          title: 'Duelos',
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons
              name={focused ? 'flash' : 'flash-outline'}
              size={size - 2}
              color={String(color)}
            />
          ),
        }}
      />
    </Tabs>
  );
}