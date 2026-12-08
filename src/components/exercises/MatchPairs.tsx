import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { colors } from '../../theme';
import { hapticError, hapticLight, hapticSuccess } from '../../utils/haptics';
import { speak } from '../../services/tts';
import { shuffle } from '../../data/vocab';
import type { MatchExercise } from '../../data/course/types';
import { ExerciseProps, Instruction, optionColors } from './common';

type Side = 'left' | 'right';

export default function MatchPairs({ exercise, checked, onReady }: ExerciseProps<MatchExercise>) {
  const left = useMemo(() => shuffle(exercise.pairs), [exercise.key]);
  const right = useMemo(() => shuffle(exercise.pairs), [exercise.key]);
  const [matched, setMatched] = useState<Set<string>>(new Set());
  const [sel, setSel] = useState<{ side: Side; id: string } | null>(null);
  const [wrong, setWrong] = useState<{ left: string; right: string } | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    setMatched(new Set());
    setSel(null);
    onReady(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exercise.key]);

  const tap = (side: Side, id: string) => {
    if (busy.current || checked || matched.has(id)) return;
    hapticLight();
    if (side === 'right') {
      const pair = exercise.pairs.find(p => p.id === id);
      if (pair) speak(pair.right, 'ne-NP');
    }
    if (!sel || sel.side === side) {
      setSel({ side, id });
      return;
    }
    const leftId = side === 'left' ? id : sel.id;
    const rightId = side === 'right' ? id : sel.id;
    if (leftId === rightId) {
      hapticSuccess();
      const next = new Set(matched).add(id);
      setMatched(next);
      setSel(null);
      // Matching is self-correcting, so finishing all pairs counts as correct.
      if (next.size === exercise.pairs.length) onReady(true);
    } else {
      hapticError();
      busy.current = true;
      setWrong({ left: leftId, right: rightId });
      setTimeout(() => {
        setWrong(null);
        setSel(null);
        busy.current = false;
      }, 500);
    }
  };

  const tile = (side: Side, id: string, label: string, sub?: string) => {
    let state: 'idle' | 'selected' | 'correct' | 'wrong' | 'dim' = 'idle';
    if (matched.has(id)) state = 'dim';
    else if (wrong && wrong[side] === id) state = 'wrong';
    else if (sel && sel.side === side && sel.id === id) state = 'selected';
    return (
      <TouchableOpacity
        key={`${side}-${id}`}
        disabled={matched.has(id) || checked}
        onPress={() => tap(side, id)}
        style={{ borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, minHeight: 64, ...optionColors(state) }}
        className="px-3 py-2 mb-3 items-center justify-center"
      >
        <Text className="text-ink text-base font-semibold text-center">{label}</Text>
        {sub ? <Text style={{ color: colors.textSecondary }} className="text-xs">{sub}</Text> : null}
      </TouchableOpacity>
    );
  };

  return (
    <View>
      <Instruction>Tap the matching pairs</Instruction>
      <View className="flex-row gap-3">
        <View className="flex-1">{left.map(p => tile('left', p.id, p.left))}</View>
        <View className="flex-1">{right.map(p => tile('right', p.id, p.right, p.rightSub))}</View>
      </View>
    </View>
  );
}
