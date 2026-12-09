import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Flame, Timer, XCircle, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../../audio/soundEngine';
import { CATEGORY_MAP } from '../../data/categories';
import { queryQuestions } from '../../data/questionBank/buildQuestionBank';
import { RecordRoundInput } from '../../state/progressStore';
import {
  CategoryId,
  CategoryStats,
  DifficultyTier,
  QuestionItem,
} from '../../types/game';
import { FlagGraphic } from '../FlagGraphic';

interface TimeAttackModeProps {
  difficulty: DifficultyTier;
  onComplete: (result: RecordRoundInput) => void;
}

const DURATION_SECONDS = 60;
const LETTERS = ['A', 'B', 'C', 'D'];

export const TimeAttackMode: React.FC<TimeAttackModeProps> = ({
  difficulty,
  onComplete,
}) => {
  // Fast-tap formats only (choice, flag, true-false, reasoning) so 60-second sprint feels snappy
  const questionBank = useMemo<QuestionItem[]>(() => {
    const all = queryQuestions({
      categoryId: 'all',
      maxDifficulty: Math.max(2, difficulty) as DifficultyTier,
    });
    return all.filter(
      (q) => q.payload.kind === 'choice' || q.payload.kind === 'true-false'
    );
  }, [difficulty]);

  const [timeLeft, setTimeLeft] = useState(DURATION_SECONDS);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [flagsCorrect, setFlagsCorrect] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [catResults, setCatResults] = useState<
    Partial<Record<CategoryId, CategoryStats>>
  >({});
  const [flash, setFlash] = useState<{
    type: 'correct' | 'incorrect';
    text: string;
  } | null>(null);
  const [locked, setLocked] = useState(false);

  const statsRef = useRef({
    score: 0,
    correctCount: 0,
    answeredCount: 0,
    maxCombo: 0,
    flagsCorrect: 0,
    discoveredIds: [] as string[],
    catResults: {} as Partial<Record<CategoryId, CategoryStats>>,
  });
  statsRef.current = {
    score,
    correctCount,
    answeredCount,
    maxCombo,
    flagsCorrect,
    discoveredIds,
    catResults,
  };

  const finishedRef = useRef(false);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          if (!finishedRef.current) {
            finishedRef.current = true;
            const s = statsRef.current;
            onComplete({
              mode: 'time-attack',
              score: s.score,
              correctCount: s.correctCount,
              totalQuestions: Math.max(1, s.answeredCount),
              maxCombo: s.maxCombo,
              hintsUsed: 0,
              discoveredIds: s.discoveredIds,
              flagsCorrectInRound: s.flagsCorrect,
              categoryResults: s.catResults,
            });
          }
          return 0;
        }
        if (prev <= 11) {
          soundEngine.playTick();
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [onComplete]);

  const current = questionBank[qIdx % questionBank.length];
  const multiplier = combo >= 9 ? 4 : combo >= 6 ? 3 : combo >= 3 ? 2 : 1;
  const progressPct = (timeLeft / DURATION_SECONDS) * 100;

  const submitAnswer = (isRight: boolean, correctLabel: string) => {
    if (locked || timeLeft <= 0 || !current) return;
    setLocked(true);
    setAnsweredCount((a) => a + 1);

    setCatResults((prev) => {
      const old = prev[current.categoryId] || { answered: 0, correct: 0 };
      return {
        ...prev,
        [current.categoryId]: {
          answered: old.answered + 1,
          correct: old.correct + (isRight ? 1 : 0),
        },
      };
    });

    if (isRight) {
      soundEngine.playCorrect();
      const nextCombo = combo + 1;
      const nextMult =
        nextCombo >= 9 ? 4 : nextCombo >= 6 ? 3 : nextCombo >= 3 ? 2 : 1;
      const pts = 50 * nextMult;
      setScore((s) => s + pts);
      setCorrectCount((c) => c + 1);
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      if (current.format === 'flag-identify') {
        setFlagsCorrect((f) => f + 1);
      }
      if (current.countryIso2) {
        setDiscoveredIds((prev) =>
          prev.includes(current.id) ? prev : [...prev, current.id]
        );
      }
      setFlash({ type: 'correct', text: `+${pts} ball (${nextMult}x)` });
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
      setFlash({ type: 'incorrect', text: `To‘g‘ri javob: ${correctLabel}` });
    }

    window.setTimeout(() => {
      setFlash(null);
      setLocked(false);
      setQIdx((i) => i + 1);
    }, 420);
  };

  if (!current) return null;

  return (
    <div className="mx-auto max-w-3xl w-full flex flex-col gap-5 py-2">
      {/* Top Countdown & Multiplier HUD */}
      <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-4 sm:p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                timeLeft <= 10
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                  : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
              }`}
            >
              <Timer className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-medium text-cyan-300">
                60 soniyalik Tezkor Sinov
              </div>
              <div
                className={`font-mono-num text-2xl sm:text-3xl font-bold ${
                  timeLeft <= 10 ? 'text-rose-300' : 'text-white'
                }`}
              >
                {timeLeft}s
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <div className="text-right">
              <div className="text-xs text-slate-400">Ko‘paytirgich</div>
              <div className="flex items-center gap-1 font-mono-num text-xl font-bold text-amber-300">
                <Zap className="w-4 h-4 fill-amber-300" />
                {multiplier}x
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Kombo</div>
              <div className="flex items-center gap-1 font-mono-num text-xl font-bold text-emerald-300">
                <Flame className="w-4 h-4 text-orange-400" />
                {combo}
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Ball</div>
              <div className="font-mono-num text-2xl font-bold text-white">
                {score}
              </div>
            </div>
          </div>
        </div>

        {/* Animated Countdown Progress Bar */}
        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#07182E] border border-white/10">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              timeLeft <= 10
                ? 'bg-gradient-to-r from-rose-500 to-orange-400'
                : 'bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-400'
            }`}
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Rapid-Fire Question Card */}
      <motion.div
        key={qIdx}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.14 }}
        className="relative rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-6 sm:p-8 shadow-2xl"
      >
        {flash && (
          <div
            className={`mb-4 rounded-xl px-4 py-2 text-center text-sm font-bold ${
              flash.type === 'correct'
                ? 'bg-emerald-500/25 border border-emerald-400 text-emerald-200'
                : 'bg-rose-500/25 border border-rose-400 text-rose-200'
            }`}
          >
            {flash.text}
          </div>
        )}

        <div className="text-xs font-semibold text-cyan-300 mb-2">
          {CATEGORY_MAP[current.categoryId].shortName}
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-bold text-white leading-snug">
          {current.prompt}
        </h2>

        {current.payload.kind === 'choice' && current.payload.flagIso2 && (
          <div className="mt-4 flex justify-center p-2.5 rounded-2xl bg-[#07182E] border border-cyan-400/30">
            <FlagGraphic
              iso2={current.payload.flagIso2}
              countryName="Tezkor bayroq"
              size="lg"
            />
          </div>
        )}

        {current.payload.kind === 'choice' && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.payload.options.map((opt, idx) => {
              const correctLabel =
                current.payload.kind === 'choice'
                  ? current.payload.options[current.payload.correctIndex]
                  : '';
              const isRight =
                current.payload.kind === 'choice' &&
                idx === current.payload.correctIndex;
              return (
                <button
                  key={`${current.id}-${idx}`}
                  type="button"
                  disabled={locked}
                  onClick={() => submitAnswer(isRight, correctLabel)}
                  className="flex items-center gap-3 rounded-xl bg-[#07182E] border border-cyan-400/25 hover:border-cyan-300 hover:bg-[#0D2B4E] px-4 py-3.5 text-left text-white transition cursor-pointer"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 font-mono-num text-sm font-bold shrink-0">
                    {LETTERS[idx]}
                  </span>
                  <span className="font-semibold text-sm sm:text-base">{opt}</span>
                </button>
              );
            })}
          </div>
        )}

        {current.payload.kind === 'true-false' && (
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[true, false].map((val) => {
              const correctVal =
                current.payload.kind === 'true-false' && current.payload.correct;
              return (
                <button
                  key={String(val)}
                  type="button"
                  disabled={locked}
                  onClick={() =>
                    submitAnswer(
                      val === correctVal,
                      correctVal ? 'To‘g‘ri' : 'Noto‘g‘ri'
                    )
                  }
                  className="flex items-center justify-center gap-2.5 rounded-xl bg-[#07182E] border border-cyan-400/25 hover:border-cyan-300 hover:bg-[#0D2B4E] p-4 font-display text-lg font-bold text-white transition cursor-pointer"
                >
                  {val ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-300" />
                  )}
                  <span>{val ? 'To‘g‘ri' : 'Noto‘g‘ri'}</span>
                </button>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
};
