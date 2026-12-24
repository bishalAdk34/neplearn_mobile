import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Modal, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSignOutPromptStore } from '../stores/signOutPrompt';
import { useAuthStore } from '../stores/auth';
import { colors } from '../theme';

export default function SignOutModal() {
  const visible = useSignOutPromptStore(s => s.visible);
  const hide = useSignOutPromptStore(s => s.hide);
  const [busy, setBusy] = useState(false);

  const close = () => {
    if (!busy) hide();
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await useAuthStore.getState().clearUser();
    } finally {
      setBusy(false);
      hide();
    }
    router.dismissTo('/');
    router.push('/signin');
  };

  return (
    <Modal visible={visible} transparent statusBarTranslucent animationType="fade" onRequestClose={close}>
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
        <View style={{ backgroundColor: colors.background, borderRadius: 24, maxWidth: 400 }} className="w-full p-6 items-center">
          <View style={{ backgroundColor: '#F5E6E8' }} className="w-16 h-16 rounded-full items-center justify-center mb-4">
            <Ionicons name="log-out-outline" size={30} color={colors.primary} />
          </View>
          <Text style={{ color: colors.ink }} className="text-xl font-bold mb-2 text-center">Sign out?</Text>
          <Text style={{ color: colors.textSecondary }} className="text-base mb-6 text-center">
            You can sign back in any time to pick up where you left off.
          </Text>
          <TouchableOpacity
            style={{ backgroundColor: colors.primary, borderRadius: 16, minHeight: 54 }}
            className="w-full items-center justify-center mb-3"
            onPress={handleSignOut}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel="Sign Out"
          >
            {busy
              ? <ActivityIndicator size="small" color={colors.surface} />
              : <Text className="text-white font-bold text-base">Sign Out</Text>}
          </TouchableOpacity>
          <TouchableOpacity
            style={{ borderColor: colors.border, borderWidth: 1, borderRadius: 16, minHeight: 54 }}
            className="w-full items-center justify-center"
            onPress={close}
            disabled={busy}
            accessibilityRole="button"
          >
            <Text style={{ color: colors.ink }} className="text-base font-semibold">Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}
