import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '../theme';
import { units } from '../data/course/units';
import type { Lesson, Unit } from '../data/course/types';
import { useCourseStore } from '../stores/course';
import { hapticLight } from '../utils/haptics';

const NODE = 72;
/** Horizontal offsets for the winding path, repeated per unit. */
const OFFSETS = [0, 48, 72, 48, 0, -48, -72, -48];

type NodeState = 'done' | 'current' | 'locked';

function lessonIcon(lesson: Lesson, state: NodeState): React.ReactNode {
  if (state === 'locked') return <Ionicons name="lock-closed" size={28} color={colors.textTertiary} />;
  if (state === 'done') return <Ionicons name="checkmark" size={36} color="#FFFFFF" />;
  if (lesson.kind === 'script') return <Text style={{ fontSize: 30, color: '#FFFFFF', fontWeight: '700' }}>{lesson.letters?.[0] ?? 'अ'}</Text>;
  if (lesson.kind === 'review') return <Ionicons name="trophy" size={30} color="#FFFFFF" />;
  return <Ionicons name="star" size={32} color="#FFFFFF" />;
}

function PulseRing({ color }: { color: string }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(anim, { toValue: 1, duration: 1400, easing: Easing.out(Easing.ease), useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        width: NODE + 16, height: NODE + 16, borderRadius: (NODE + 16) / 2,
        borderWidth: 4, borderColor: color,
        opacity: anim.interpolate({ inputRange: [0, 1], outputRange: [0.7, 0] }),
        transform: [{ scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.25] }) }],
      }}
    />
  );
}

function UnitBanner({ unit, index, done, total }: { unit: Unit; index: number; done: number; total: number }) {
  return (
    <View style={{ backgroundColor: unit.color, borderRadius: 20, ...shadows.card }} className="p-4 mb-6 flex-row items-center">
      <View className="flex-1">
        <Text className="text-white/80 text-xs font-bold tracking-widest">UNIT {index + 1} · {done}/{total}</Text>
        <Text className="text-white text-xl font-bold">{unit.title} <Text className="text-white/80 text-base">{unit.titleNe}</Text></Text>
        <Text className="text-white/90 text-sm mt-1">{unit.description}</Text>
      </View>
      <Text style={{ fontSize: 36, lineHeight: 44 }} className="ml-3">{unit.emoji}</Text>
    </View>
  );
}

export default function CoursePath({ uid }: { uid: string }) {
  const router = useRouter();
  const completed = useCourseStore(s => s.completedByUser[uid]) || {};
  const [selected, setSelected] = useState<string | null>(null);

  // The current lesson is the first not-yet-completed one.
  let foundCurrent = false;
  const stateOf = (l: Lesson): NodeState => {
    if (completed[l.id]) return 'done';
    if (!foundCurrent) { foundCurrent = true; return 'current'; }
    return 'locked';
  };

  return (
    <View className="px-5">
      {units.map((unit, ui) => {
        const done = unit.lessons.filter(l => completed[l.id]).length;
        return (
          <View key={unit.id} className="mb-8">
            <UnitBanner unit={unit} index={ui} done={done} total={unit.lessons.length} />
            {unit.lessons.map((lesson, li) => {
              const state = stateOf(lesson);
              const offset = OFFSETS[li % OFFSETS.length];
              const isSel = selected === lesson.id;
              const fill = state === 'locked' ? colors.disabled : unit.color;
              return (
                <View key={lesson.id} style={{ alignItems: 'center', marginBottom: 18 }}>
                  <View style={{ transform: [{ translateX: offset }], alignItems: 'center' }}>
                    {state === 'current' && !isSel && (
                      <View style={{ backgroundColor: colors.surface, borderColor: unit.color, borderWidth: 2, borderRadius: 10 }} className="px-3 py-1 mb-2">
                        <Text style={{ color: unit.color }} className="text-xs font-bold tracking-wider">START</Text>
                      </View>
                    )}
                    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                      {state === 'current' && <PulseRing color={unit.color} />}
                      <TouchableOpacity
                        accessibilityLabel={`${lesson.title}, ${state}`}
                        onPress={() => { hapticLight(); setSelected(isSel ? null : lesson.id); }}
                        activeOpacity={0.8}
                        style={{
                          width: NODE, height: NODE, borderRadius: NODE / 2,
                          backgroundColor: fill,
                          borderBottomWidth: 6, borderColor: 'rgba(0,0,0,0.18)',
                          alignItems: 'center', justifyContent: 'center',
                        }}
                      >
                        {lessonIcon(lesson, state)}
                      </TouchableOpacity>
                    </View>
                  </View>

                  {isSel && (
                    <View
                      style={{ backgroundColor: state === 'locked' ? colors.surface : unit.color, borderRadius: 16, borderWidth: state === 'locked' ? 2 : 0, borderColor: colors.border, width: '85%', ...shadows.card }}
                      className="p-4 mt-3"
                    >
                      <Text style={{ color: state === 'locked' ? colors.ink : '#FFFFFF' }} className="text-base font-bold">{lesson.title}</Text>
                      <Text style={{ color: state === 'locked' ? colors.textSecondary : 'rgba(255,255,255,0.85)' }} className="text-sm mb-3">
                        {state === 'locked'
                          ? 'Complete the lessons before this to unlock it.'
                          : state === 'done'
                            ? `Best: ${Math.round((completed[lesson.id]?.bestAccuracy ?? 0) * 100)}% · practise again for more XP`
                            : `Lesson ${li + 1} of ${unit.lessons.length}`}
                      </Text>
                      {state !== 'locked' && (
                        <TouchableOpacity
                          onPress={() => { setSelected(null); router.push({ pathname: '/path-lesson', params: { id: lesson.id } }); }}
                          style={{ backgroundColor: colors.surface, borderRadius: 12 }}
                          className="py-3 items-center"
                        >
                          <Text style={{ color: unit.color }} className="font-bold">
                            {state === 'done' ? 'PRACTISE AGAIN' : 'START'}
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        );
      })}
      <View className="items-center mb-10">
        <Text style={{ fontSize: 40 }}>🏔️</Text>
        <Text style={{ color: colors.textSecondary }} className="text-sm mt-2 text-center">More units are on the way.</Text>
      </View>
    </View>
  );
}
