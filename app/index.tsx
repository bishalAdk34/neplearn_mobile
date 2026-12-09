import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, Modal, Alert } from 'react-native';
import { Link, useRouter } from 'expo-router';
import BottomNav from '../src/components/BottomNav';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GUEST_ID, useVocabStore } from '../src/data/vocab';
import { getUnitForLesson } from '../src/data/course/units';
import { useCourseStore } from '../src/stores/course';
import CoursePath from '../src/components/CoursePath';
import { useAuthStore } from '../src/stores/auth';
import { useSrsStore } from '../src/stores/srs';
import { useMistakesStore } from '../src/stores/mistakes';
import { useSettingsStore } from '../src/stores/settings';
import { useDailyXpStore } from '../src/services/xp';
import { getPrefs } from '../src/services/notifications';
import { getTotalXp, getStreak } from '../src/services/db';
import { colors } from '../src/theme';
import { QuickActionsModal } from '../src/components/QuickActionsModal';
import Svg, { Circle } from 'react-native-svg';

/** Small circular daily-goal meter, sized to sit where the emoji icons do. */
function GoalRing({ progress, met }: { progress: number; met: boolean }) {
  const size = 28;
  const stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = met ? colors.success : colors.primary;
  return (
    <View style={{ width: size, height: size, marginRight: 8, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.border} strokeWidth={stroke} fill="none" />
        {progress > 0 && <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={color} strokeWidth={stroke} fill="none"
          strokeDasharray={`${c} ${c}`}
          strokeDashoffset={c * (1 - progress)}
          strokeLinecap="round"
        />}
      </Svg>
      {met && <Ionicons name="checkmark" size={14} color={colors.success} />}
    </View>
  );
}

const Home = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore(s => s.user);
  const clearUser = useAuthStore(s => s.clearUser);
  const onboardingName = useVocabStore(s => s.userName);
  const uid = user?.id || GUEST_ID;
  const [menuVisible, setMenuVisible] = useState(false);
  const [notificationsOn, setNotificationsOn] = useState(false);
  const [quickActionsVisible, setQuickActionsVisible] = useState(false);
  const [cloudXp, setCloudXp] = useState<number | null>(null);
  const [cloudStreak, setCloudStreak] = useState<{ current_streak: number; longest_streak: number } | null>(null);

  useEffect(() => {
    getPrefs().then(p => setNotificationsOn(p.enabled));
  }, []);

  const isGuest = !user;

  useEffect(() => {
    if (!isGuest && uid) {
      getTotalXp(uid).then(setCloudXp).catch(() => setCloudXp(null));
      getStreak(uid).then(setCloudStreak).catch(() => setCloudStreak(null));
    }
  }, [isGuest, uid]);

  const localXp = useVocabStore.getState().getLocalXp(uid);
  const localStreak = useVocabStore.getState().getLocalStreak(uid);
  const xp = isGuest ? localXp : (cloudXp ?? 0);
  const level = Math.floor((xp) / 500) + 1;
  const streak = isGuest ? localStreak.current : (cloudStreak?.current_streak ?? 0);

  const userName = user?.name || onboardingName || 'Guest';
  const firstName = userName.split(' ')[0];

  // Daily goal progress (subscribe to daily map so the bar live-updates)
  useDailyXpStore(s => s.daily);
  const todayXp = useDailyXpStore.getState().getTodayXp(uid);
  const dailyGoalXp = useSettingsStore(s => s.dailyGoalXp);
  const goalMet = todayXp >= dailyGoalXp;

  // Review + mistakes counters
  const srsByUser = useSrsStore(s => s.srsByUser);
  const dueCount = useMemo(() => {
    const now = new Date().toISOString();
    return Object.values(srsByUser[uid] || {}).filter(e => e.dueAt <= now).length;
  }, [srsByUser, uid]);
  const mistakesByUser = useMistakesStore(s => s.mistakesByUser);
  const mistakeCount = Object.values(mistakesByUser[uid] || {}).filter(m => !m.resolved).length;

  // Guided path: subscribe to this user's completions so "Up next" updates.
  useCourseStore(s => s.completedByUser[uid]);
  const currentLesson = useCourseStore.getState().getCurrentLesson(uid);
  const currentUnit = currentLesson ? getUnitForLesson(currentLesson.id) : undefined;

  return (
    <View className="flex-1 bg-cream">
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={{ paddingTop: insets.top  }} className="px-5 pb-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View style={{ backgroundColor: '#E5E7EB' }} className="w-10 h-10 rounded-full items-center justify-center mr-3">
                <Text className="text-base">👤</Text>
              </View>
              <View>
                <Text className="text-ink text-sm">Namaste,</Text>
                <Text className="text-brand text-base font-bold">{userName}</Text>
              </View>
            </View>
            <View className="flex-row">
              <TouchableOpacity
                style={{ backgroundColor: '#F3F4F6' }}
                className="w-10 h-10 rounded-full items-center justify-center mr-3 relative"
                onPress={() => router.push('/notifications')}
              >
                <Ionicons name="notifications-outline" size={20} color={colors.ink} />
                {notificationsOn && (
                  <View className="absolute top-1 right-1 w-2.5 h-2.5 rounded-full" style={{ backgroundColor: colors.danger }} />
                )}
              </TouchableOpacity>
              <TouchableOpacity style={{ backgroundColor: '#F3F4F6' }} className="w-10 h-10 rounded-full items-center justify-center" onPress={() => setMenuVisible(true)}>
                <Text className="text-lg">☰</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Menu Modal */}
        <Modal visible={menuVisible} transparent animationType="fade" onRequestClose={() => setMenuVisible(false)}>
          <TouchableOpacity className="flex-1" activeOpacity={1} onPress={() => setMenuVisible(false)}>
            <View className="absolute top-12 right-5 " style={{ backgroundColor: colors.surface, borderRadius: 6, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8, elevation: 5, width: 220 }}>
              <TouchableOpacity className="px-4 py-3 border-b" style={{ borderColor: '#E5E7EB' }} onPress={() => { setMenuVisible(false); router.push('/settings'); }}>
                <Text className="text-ink text-base font-semibold">⚙️ Settings</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-3 border-b" style={{ borderColor: '#E5E7EB' }} onPress={() => { setMenuVisible(false); router.push('/help'); }}>
                <Text className="text-ink text-base font-semibold">❓ Help</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-3 border-b" style={{ borderColor: '#E5E7EB' }} onPress={() => { setMenuVisible(false); router.push('/support'); }}>
                <Text className="text-ink text-base font-semibold">📧 Support</Text>
              </TouchableOpacity>
              <TouchableOpacity className="px-4 py-3 " style={{ borderColor: '#E5E7EB' }} onPress={() => { setMenuVisible(false); router.push('/about'); }}>
                <Text className="text-ink text-base font-semibold">ℹ️ About</Text>
              </TouchableOpacity>
              {user && (
                <TouchableOpacity className="px-4 py-3" onPress={() => { setMenuVisible(false); clearUser(); }}>
                  <Text style={{ color: colors.danger }} className="text-base font-semibold">🚪 Sign Out</Text>
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Stats row */}
        <View className="px-5 mb-4 flex-row gap-3">
          <Link href="/achievements" asChild>
            <TouchableOpacity className="flex-1 bg-white border border-line px-3 py-3 flex-row items-center" style={{ borderRadius: 16 }}>
              <Text className="text-xl mr-2">🔥</Text>
              <View>
                <Text className="text-ink text-base font-bold">{streak}</Text>
                <Text style={{ color: colors.textSecondary }} className="text-xs">day streak</Text>
              </View>
            </TouchableOpacity>
          </Link>
          <Link href="/progress" asChild>
            <TouchableOpacity className="flex-1 bg-white border border-line px-3 py-3 flex-row items-center" style={{ borderRadius: 16 }}>
              <Text className="text-xl mr-2">⭐</Text>
              <View>
                <Text className="text-ink text-base font-bold">{xp}</Text>
                <Text style={{ color: colors.textSecondary }} className="text-xs">Level {level}</Text>
              </View>
            </TouchableOpacity>
          </Link>
          <View className="flex-1 bg-white border border-line px-3 py-3 flex-row items-center" style={{ borderRadius: 16 }}>
            <GoalRing progress={Math.min(todayXp / dailyGoalXp, 1)} met={goalMet} />
            <View className="flex-1">
              <Text className="text-ink text-base font-bold" numberOfLines={1}>
                {todayXp}<Text style={{ color: colors.textSecondary }} className="text-xs font-normal">/{dailyGoalXp}</Text>
              </Text>
              <Text style={{ color: goalMet ? colors.success : colors.textSecondary }} className="text-xs" numberOfLines={1}>
                {goalMet ? 'Goal met!' : 'XP today'}
              </Text>
            </View>
          </View>
        </View>

        {/* Up next */}
        <View className="px-5 mb-4">
          {currentLesson && currentUnit ? (
            <TouchableOpacity
              onPress={() => router.push({ pathname: '/path-lesson', params: { id: currentLesson.id } })}
              style={{ backgroundColor: currentUnit.color, borderRadius: 20 }}
              className="p-4 flex-row items-center"
            >
              <View className="flex-1">
                <Text className="text-white/80 text-xs font-bold tracking-widest">UP NEXT · {currentUnit.title.toUpperCase()}</Text>
                <Text className="text-white text-lg font-bold">{currentLesson.title}</Text>
              </View>
              <View style={{ backgroundColor: colors.surface, borderRadius: 12 }} className="px-4 py-2">
                <Text style={{ color: currentUnit.color }} className="font-bold">START</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View className="bg-white border border-line p-4" style={{ borderRadius: 20 }}>
              <Text className="text-ink text-base font-bold">🎉 You finished the course so far!</Text>
              <Text style={{ color: colors.textSecondary }} className="text-sm">Keep your words fresh with Review below.</Text>
            </View>
          )}
        </View>

        {/* Practice strip */}
        <View className="px-5 mb-6 flex-row gap-3">
          <Link href="/review" asChild>
            <TouchableOpacity className="bg-white border border-line px-3 py-3 flex-1 flex-row items-center" style={{ borderRadius: 16 }}>
              <Text className="text-xl mr-2">🧠</Text>
              <View className="flex-1">
                <Text className="text-ink text-sm font-semibold">Review</Text>
                <Text style={{ color: dueCount > 0 ? colors.primary : colors.textSecondary }} className="text-xs font-semibold">
                  {dueCount > 0 ? `${dueCount} due` : 'All caught up'}
                </Text>
              </View>
            </TouchableOpacity>
          </Link>
          <Link href="/practice-mistakes" asChild>
            <TouchableOpacity className="bg-white border border-line px-3 py-3 flex-1 flex-row items-center" style={{ borderRadius: 16 }}>
              <Text className="text-xl mr-2">🎯</Text>
              <View className="flex-1">
                <Text className="text-ink text-sm font-semibold">Mistakes</Text>
                <Text style={{ color: mistakeCount > 0 ? colors.primary : colors.textSecondary }} className="text-xs font-semibold">
                  {mistakeCount > 0 ? `${mistakeCount} to fix` : 'None'}
                </Text>
              </View>
            </TouchableOpacity>
          </Link>
        </View>

        {/* Guided path */}
        <CoursePath uid={uid} />
      </ScrollView>

      {/* Bottom Navigation */}
      <BottomNav activeTab="home" onCenterPress={() => setQuickActionsVisible(true)} />

      <QuickActionsModal visible={quickActionsVisible} onClose={() => setQuickActionsVisible(false)} />
    </View>
  );
};

export default Home;
