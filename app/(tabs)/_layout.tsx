import { Tabs } from 'expo-router';
import { Activity, BookOpen, LayoutDashboard, Music, User } from 'lucide-react-native';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import { PlayerBar } from '@/components/player-bar';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const theme = Colors[colorScheme ?? 'light'];

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: theme.tint,
          tabBarInactiveTintColor: theme.tabIconDefault,
          headerShown: true,
          headerStyle: {
            backgroundColor: theme.background,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: theme.border,
          },
          headerTitleStyle: {
            color: theme.text,
            fontWeight: 'bold',
          },
          tabBarButton: HapticTab,
          tabBarStyle: {
            height: 60,
            paddingBottom: 10,
            backgroundColor: theme.background,
            borderTopColor: theme.border,
          }
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Dashboard',
            headerShown: false,
            tabBarIcon: ({ color }) => <LayoutDashboard size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="stress-tracker"
          options={{
            title: 'Stress',
            tabBarIcon: ({ color }) => <Activity size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="meditation"
          options={{
            title: 'Meditate',
            tabBarIcon: ({ color }) => <Music size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="resources"
          options={{
            title: 'Resources',
            tabBarIcon: ({ color }) => <BookOpen size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: 'Profile',
            tabBarIcon: ({ color }) => <User size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="explore"
          options={{
            href: null, // Hide explore tab from default template
          }}
        />
      </Tabs>
      <PlayerBar />
    </>
  );
}
