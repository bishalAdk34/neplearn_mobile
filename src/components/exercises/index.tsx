import React from 'react';
import type { Exercise } from '../../data/course/types';
import IntroCard from './IntroCard';
import MultipleChoice from './MultipleChoice';
import MatchPairs from './MatchPairs';
import ListenType from './ListenType';
import BuildSentence from './BuildSentence';
import FillBlank from './FillBlank';

export { IntroCard, MultipleChoice, MatchPairs, ListenType, BuildSentence, FillBlank };

/** Renders the right widget for any exercise. */
export function ExerciseView({
  exercise, checked, onReady,
}: { exercise: Exercise; checked: boolean; onReady: (correct: boolean | null) => void }) {
  const common = { checked, onReady };
  switch (exercise.type) {
    case 'intro': return <IntroCard exercise={exercise} {...common} />;
    case 'mcq': return <MultipleChoice exercise={exercise} {...common} />;
    case 'match': return <MatchPairs exercise={exercise} {...common} />;
    case 'listenType': return <ListenType exercise={exercise} {...common} />;
    case 'build': return <BuildSentence exercise={exercise} {...common} />;
    case 'fillBlank': return <FillBlank exercise={exercise} {...common} />;
  }
}
