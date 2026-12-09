import React, { useMemo, useState } from 'react';
import { CalendarCheck } from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { queryQuestions } from '../../data/questionBank/buildQuestionBank';
import { RecordRoundInput } from '../../state/progressStore';
import { CategoryId, CategoryStats, QuestionItem } from '../../types/game';
import { createSeededRng, getTodayKey } from '../../utils/geography';
import {
  InteractiveQuestionCard,
  QuestionAnswerMeta,
} from '../questions/InteractiveQuestionCard';

interface DailyChallengeModeProps {
  onComplete: (result: RecordRoundInput) => void;
}

const TOTAL_DAILY = 10;

export const DailyChallengeMode: React.FC<DailyChallengeModeProps> = ({
  onComplete,
}) => {
  const today = getTodayKey();

  const questions = useMemo<QuestionItem[]>(() => {
    const rng = createSeededRng(`geo-master-daily-v2-${today}`);
    const pool = queryQuestions({ categoryId: 'all', rng });
    // Pick 10 diverse categories per day deterministically
    const picked: QuestionItem[] = [];
    const usedCats = new Set<CategoryId>();
    for (const q of pool) {
      if (!usedCats.has(q.categoryId)) {
        picked.push(q);
        usedCats.add(q.categoryId);
      }
      if (picked.length === TOTAL_DAILY) break;
    }
    return picked;
  }, [today]);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [flagsCorrect, setFlagsCorrect] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [catResults, setCatResults] = useState<
    Partial<Record<CategoryId, CategoryStats>>
  >({});

  const current = questions[index];

  const handleAnswered = (meta: QuestionAnswerMeta) => {
    if (!current) return;
    const nextCombo = meta.isCorrect ? combo + 1 : 0;
    const bonus = meta.isCorrect ? (nextCombo - 1) * 15 : 0;
    setScore((s) => s + meta.pointsEarned + bonus);
    if (meta.isCorrect) setCorrectCount((c) => c + 1);
    setCombo(nextCombo);
    setMaxCombo((m) => Math.max(m, nextCombo));
    if (meta.usedHint) setHintsUsed((h) => h + 1);
    if (meta.isCorrect && current.format === 'flag-identify') {
      setFlagsCorrect((f) => f + 1);
    }
    if (meta.isCorrect && current.countryIso2) {
      setDiscoveredIds((prev) =>
        prev.includes(current.id) ? prev : [...prev, current.id]
      );
    }

    setCatResults((prev) => {
      const old = prev[current.categoryId] || { answered: 0, correct: 0 };
      return {
        ...prev,
        [current.categoryId]: {
          answered: old.answered + 1,
          correct: old.correct + (meta.isCorrect ? 1 : 0),
        },
      };
    });
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= questions.length) {
      onComplete({
        mode: 'daily-challenge',
        score: score + 100,
        correctCount,
        totalQuestions: questions.length,
        maxCombo,
        hintsUsed,
        discoveredIds,
        flagsCorrectInRound: flagsCorrect,
        categoryResults: catResults,
      });
      return;
    }
    setIndex((i) => i + 1);
  };

  if (!current) return null;

  return (
    <div className="mx-auto max-w-4xl w-full flex flex-col gap-4 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B223E]/95 border border-amber-400/35 px-5 py-3.5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-amber-300">
              Kunlik Jahon Sinovi · {today}
            </div>
            <div className="text-xs text-slate-300">
              {index + 1} / {questions.length}-savol · Yakunda +100 bonus ball
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm bg-[#07182E] border border-cyan-400/20 rounded-xl px-4 py-2">
          <div>
            <span className="text-slate-400 mr-1.5">Ball</span>
            <span className="font-mono-num font-bold text-amber-300">{score}</span>
          </div>
          <span className="text-slate-600">·</span>
          <div>
            <span className="text-slate-400 mr-1.5">Seriya</span>
            <span className="font-mono-num font-bold text-emerald-300">{combo}x</span>
          </div>
        </div>
      </div>

      <InteractiveQuestionCard
        question={current}
        questionNumber={index + 1}
        totalQuestions={questions.length}
        nextLabel={
          index + 1 >= questions.length ? 'Kunlik mukofotni olish' : 'Keyingi savol'
        }
        onAnswered={handleAnswered}
        onNext={handleNext}
      />
    </div>
  );
};
