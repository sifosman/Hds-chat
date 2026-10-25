import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../lib/theme';

const Tab = createBottomTabNavigator();

const ICONS: Record<string, string> = {
  Chat: 'chatbubble-ellipses-outline',
  Quotes: 'document-text-outline',
  Visualise: 'color-palette-outline',
  Account: 'person-outline',
};

export function SignedInTabs({ chat, quotes, visualiser, account }: { chat: React.ReactNode; quotes: React.ReactNode; visualiser: React.ReactNode; account: React.ReactNode }) {
  const theme = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: theme.red,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: { backgroundColor: theme.panel, borderTopColor: theme.line },
        tabBarIcon: ({ color, size }) => {
          return <Ionicons name={(ICONS[route.name] || 'ellipse-outline') as any} size={size} color={color} />;
        },
      })}>
      <Tab.Screen name="Chat">{() => chat}</Tab.Screen>
      <Tab.Screen name="Quotes">{() => quotes}</Tab.Screen>
      <Tab.Screen name="Visualise">{() => visualiser}</Tab.Screen>
      <Tab.Screen name="Account">{() => account}</Tab.Screen>
    </Tab.Navigator>
  );
}
