import React, { useEffect, useState } from 'react';
import { Keyboard, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import BottomNav, { type TabName } from '../../src/components/BottomNav';
import { QuickActionsModal } from '../../src/components/QuickActionsModal';
import { colors } from '../../src/theme';

type BottomTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

// Route file name -> BottomNav tab name.
const ROUTE_TO_TAB: Record<string, TabName> = {
  index: 'home',
  learn: 'learn',
  'ai-tutor': 'ai-tutor',
  profile: 'profile',
};
const TAB_TO_ROUTE: Record<TabName, string> = {
  home: 'index',
  learn: 'learn',
  'ai-tutor': 'ai-tutor',
  profile: 'profile',
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const [quickActionsVisible, setQuickActionsVisible] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Hide the bar while typing (AI tutor chat) so the input sits on the keyboard.
  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const show = Keyboard.addListener(showEvt, () => setKeyboardOpen(true));
    const hide = Keyboard.addListener(hideEvt, () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const activeTab = ROUTE_TO_TAB[state.routes[state.index]?.name];

  return (
    <>
      {!keyboardOpen && (
        <BottomNav
          activeTab={activeTab}
          onTabPress={(tab) => navigation.navigate(TAB_TO_ROUTE[tab])}
          onCenterPress={() => setQuickActionsVisible(true)}
        />
      )}
      <QuickActionsModal visible={quickActionsVisible} onClose={() => setQuickActionsVisible(false)} />
    </>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      backBehavior="history"
      screenOptions={{
        headerShown: false,
        // Hidden tabs stay mounted but stop re-rendering on store updates.
        freezeOnBlur: true,
        animation: 'none',
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="learn" />
      <Tabs.Screen name="ai-tutor" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
