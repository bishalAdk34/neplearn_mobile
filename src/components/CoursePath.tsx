import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, Animated, Easing } from 'react-native';
import Svg, { Path, Polygon, Line, Rect } from 'react-native-svg';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { colors, shadows } from '../theme';
import { units, allLessons } from '../data/course/units';
import type { Lesson, Unit } from '../data/course/types';
import { useCourseStore } from '../stores/course';
import { hapticLight } from '../utils/haptics';

/** Kite (changa) node size. */
const KW = 64;
const KH = 80;
/** Vertical gap between kites, filled by the string segment. */
const SEG = 34;
/** Horizontal offsets for the kite string, repeated per unit. */
const OFFSETS = [0, 40, 64, 40, 0, -40, -64, -40];
/** Traditional prayer-flag order: sky, air, fire, water, earth. */
const FLAG_COLORS = ['#2563EB', '#FFFFFF', '#DC2626', '#16A34A', '#EAB308'];

type NodeState = 'done' | 'current' | 'locked';

function lessonIcon(lesson: Lesson, state: NodeState, index: number): React.ReactNode {
  if (state === 'locked') return <Text style={{ fontSize: 16, color: colors.textTertiary, fontWeight: '700' }}>{index + 1}</Text>;
  if (state === 'done') return <Ionicons name="checkmark" size={26} color="#FFFFFF" />;
  if (lesson.kind === 'script') return <Text style={{ fontSize: 22, color: '#FFFFFF', fontWeight: '700' }}>{lesson.letters?.[0] ?? 'अ'}</Text>;
  if (lesson.kind === 'review') return <Ionicons name="trophy" size={22} color="#FFFFFF" />;
  return <Ionicons name="star" size={22} color="#FFFFFF" />;
}

/** A two-tone diamond kite with cross spars; dashed outline when locked. */
function Kite({ color, state, children }: { color: string; state: NodeState; children: React.ReactNode }) {
  const mid = 30;
  return (
    <View style={{ width: KW, height: KH }}>
      <Svg width={KW} height={KH}>
        {state === 'locked' ? (
          <Polygon
            points={`${KW / 2},2 ${KW - 2},${mid} ${KW / 2},${KH - 2} 2,${mid}`}
            fill={colors.surface}
            stroke={colors.border}
            strokeWidth={2}
            strokeDasharray="5 4"
          />
        ) : (
          <>
            <Polygon points={`${KW / 2},0 0,${mid} ${KW / 2},${KH}`} fill={color} />
            <Polygon points={`${KW / 2},0 ${KW},${mid} ${KW / 2},${KH}`} fill={color} />
            <Polygon points={`${KW / 2},0 ${KW},${mid} ${KW / 2},${KH}`} fill="#000000" opacity={0.18} />
            <Line x1={KW / 2} y1={0} x2={KW / 2} y2={KH} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} />
            <Line x1={0} y1={mid} x2={KW} y2={mid} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={1.5} />
          </>
        )}
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', top: 16, left: 0, right: 0, height: 32, alignItems: 'center', justifyContent: 'center' }}>
        {children}
      </View>
    </View>
  );
}

/** Short ribboned tail hanging from the current kite. */
function KiteTail({ color }: { color: string }) {
  return (
    <Svg width={40} height={30} style={{ position: 'absolute', top: KH - 2, left: KW / 2 - 20 }} pointerEvents="none">
      <Path d="M20 0 Q 12 8 20 14 T 20 28" stroke={color} strokeWidth={1.5} fill="none" />
      <Polygon points="13,7 19,10 13,13" fill={FLAG_COLORS[4]} />
      <Polygon points="27,17 21,20 27,23" fill={FLAG_COLORS[0]} />
    </Svg>
  );
}

/** Gentle sway so the current lesson looks like it is flying. */
function Flying({ children }: { children: React.ReactNode }) {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, { toValue: 1, duration: 1300, easing: ease, useNativeDriver: true }),
        Animated.timing(anim, { toValue: -1, duration: 1300, easing: ease, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim]);
  return (
    <Animated.View
      style={{
        transform: [
          { translateY: anim.interpolate({ inputRange: [-1, 1], outputRange: [2, -2] }) },
          { rotate: anim.interpolate({ inputRange: [-1, 1], outputRange: ['-6deg', '6deg'] }) },
        ],
      }}
    >
      {children}
    </Animated.View>
  );
}

/** A sagging line of prayer flags across the top of a unit card. */
function PrayerFlags({ width }: { width: number }) {
  if (width <= 0) return <View style={{ height: 20 }} />;
  const count = Math.max(5, Math.floor(width / 22));
  const yAt = (t: number) => 4 + 16 * t * (1 - t);
  return (
    <Svg width={width} height={20}>
      <Path d={`M0 4 Q ${width / 2} 12 ${width} 4`} stroke={colors.border} strokeWidth={1} fill="none" />
      {Array.from({ length: count }, (_, i) => {
        const t = (i + 0.5) / count;
        const x = t * width - 6;
        const color = FLAG_COLORS[i % FLAG_COLORS.length];
        return (
          <Rect
            key={i}
            x={x} y={yAt(t)} width={12} height={10}
            fill={color}
            stroke={color === '#FFFFFF' ? colors.border : 'none'}
            strokeWidth={1}
            opacity={0.85}
          />
        );
      })}
    </Svg>
  );
}

function UnitBanner({ unit, index, done, total, width }: { unit: Unit; index: number; done: number; total: number; width: number }) {
  return (
    <View
      style={{ backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadows.card }}
      className="mb-6"
    >
      <PrayerFlags width={width - 2} />
      <View className="px-4 pt-1 pb-4 flex-row items-center">
        <View className="flex-1">
          <Text style={{ color: unit.color }} className="text-xs font-bold tracking-widest">UNIT {index + 1} · {done}/{total} FLOWN</Text>
          <Text style={{ color: colors.ink }} className="text-xl font-bold">
            {unit.title} <Text style={{ color: unit.color }} className="text-base">{unit.titleNe}</Text>
          </Text>
          <Text style={{ color: colors.textSecondary }} className="text-sm mt-1">{unit.description}</Text>
        </View>
        <Text style={{ fontSize: 36, lineHeight: 44 }} className="ml-3">{unit.emoji}</Text>
      </View>
      <View style={{ height: 4, backgroundColor: colors.border }}>
        <View style={{ height: 4, width: `${total ? (done / total) * 100 : 0}%`, backgroundColor: unit.color }} />
      </View>
    </View>
  );
}

/** "सुरु · Start" tag placed beside the current kite, on the side away from the edge. */
function StartCue({ color, onLeft }: { color: string; onLeft: boolean }) {
  return (
    <View
      pointerEvents="none"
      style={{ position: 'absolute', top: 22, width: 96, ...(onLeft ? { right: KW + 8, alignItems: 'flex-end' } : { left: KW + 8, alignItems: 'flex-start' }) }}
    >
      <View style={{ backgroundColor: colors.surface, borderColor: color, borderWidth: 1.5, borderRadius: 8 }} className="px-2 py-1 items-center">
        <Text style={{ color, fontSize: 15, fontWeight: '700' }}>सुरु</Text>
        <Text style={{ color: colors.textSecondary, fontSize: 10, fontWeight: '600' }}>START</Text>
      </View>
    </View>
  );
}

export default function CoursePath({ uid }: { uid: string }) {
  const router = useRouter();
  const completed = useCourseStore(s => s.completedByUser[uid]) || {};
  const [selected, setSelected] = useState<string | null>(null);
  const [width, setWidth] = useState(0);

  const courseDone = allLessons.every(l => completed[l.id]);

  // The current lesson is the first not-yet-completed one.
  let foundCurrent = false;
  const stateOf = (l: Lesson): NodeState => {
    if (completed[l.id]) return 'done';
    if (!foundCurrent) { foundCurrent = true; return 'current'; }
    return 'locked';
  };

  return (
    <View className="px-5">
      <View onLayout={e => setWidth(e.nativeEvent.layout.width)}>
        {units.map((unit, ui) => {
          const done = unit.lessons.filter(l => completed[l.id]).length;
          return (
            <View key={unit.id} className="mb-8">
              <UnitBanner unit={unit} index={ui} done={done} total={unit.lessons.length} width={width} />
              {unit.lessons.map((lesson, li) => {
                const state = stateOf(lesson);
                const offset = OFFSETS[li % OFFSETS.length];
                const prevOffset = OFFSETS[(li - 1 + OFFSETS.length) % OFFSETS.length];
                const isSel = selected === lesson.id;
                const kite = (
                  <Kite color={unit.color} state={state}>{lessonIcon(lesson, state, li)}</Kite>
                );
                return (
                  <View key={lesson.id}>
                    {li > 0 && width > 0 ? (
                      <Svg width={width} height={SEG}>
                        <Path
                          d={`M ${width / 2 + prevOffset} 0 C ${width / 2 + prevOffset} ${SEG * 0.6}, ${width / 2 + offset} ${SEG * 0.4}, ${width / 2 + offset} ${SEG}`}
                          stroke={state === 'locked' ? colors.border : unit.color}
                          strokeOpacity={state === 'locked' ? 1 : 0.6}
                          strokeWidth={2}
                          strokeDasharray={state === 'locked' ? '4 5' : undefined}
                          fill="none"
                        />
                      </Svg>
                    ) : li > 0 ? (
                      <View style={{ height: SEG }} />
                    ) : null}

                    <View style={{ alignItems: 'center' }}>
                      <View style={{ transform: [{ translateX: offset }] }}>
                        <TouchableOpacity
                          accessibilityLabel={`${lesson.title}, ${state}`}
                          onPress={() => { hapticLight(); setSelected(isSel ? null : lesson.id); }}
                          activeOpacity={0.8}
                        >
                          {state === 'current' ? <Flying>{kite}</Flying> : kite}
                        </TouchableOpacity>
                        {state === 'current' && <KiteTail color={unit.color} />}
                        {state === 'current' && !isSel && <StartCue color={unit.color} onLeft={offset > 0} />}
                      </View>
                    </View>

                    {isSel && (
                      <View style={{ alignItems: 'center' }}>
                        <View
                          style={{
                            backgroundColor: colors.surface, borderRadius: 16, borderWidth: 1, borderColor: colors.border,
                            borderTopWidth: 4, borderTopColor: state === 'locked' ? colors.border : unit.color,
                            width: '85%', ...shadows.card,
                          }}
                          className="p-4 mt-5"
                        >
                          <Text style={{ color: colors.ink }} className="text-base font-bold">{lesson.title}</Text>
                          <Text style={{ color: colors.textSecondary }} className="text-sm mb-3">
                            {state === 'locked'
                              ? 'Fly the kites before this one to unlock it.'
                              : state === 'done'
                                ? `Best: ${Math.round((completed[lesson.id]?.bestAccuracy ?? 0) * 100)}% · practice again for more XP`
                                : `Lesson ${li + 1} of ${unit.lessons.length}`}
                          </Text>
                          {state !== 'locked' && (
                            <TouchableOpacity
                              onPress={() => { setSelected(null); router.push({ pathname: '/path-lesson', params: { id: lesson.id } }); }}
                              style={{ backgroundColor: unit.color, borderRadius: 12 }}
                              className="py-3 items-center"
                            >
                              <Text className="text-white font-bold">
                                {state === 'done' ? 'PRACTICE AGAIN' : 'सुरु गरौं · START'}
                              </Text>
                            </TouchableOpacity>
                          )}
                        </View>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          );
        })}
        <View className="items-center mb-10 px-4">
          <Text style={{ fontSize: 40 }}>🏔️</Text>
          {courseDone ? (
            <>
              <Text className="text-ink text-lg font-bold mt-2 text-center">You reached the summit!</Text>
              <Text style={{ color: colors.textSecondary }} className="text-sm mt-1 mb-4 text-center">
                You finished all {units.length} units. Keep your words fresh while new units are written.
              </Text>
              <TouchableOpacity
                onPress={() => router.push('/review')}
                style={{ backgroundColor: colors.primary, borderRadius: 12 }}
                className="px-6 py-3"
              >
                <Text className="text-white font-bold">Review your words</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Text style={{ color: colors.textSecondary }} className="text-sm mt-2 text-center">
              Finish every unit to reach the summit.
            </Text>
          )}
        </View>
      </View>
    </View>
  );
}
