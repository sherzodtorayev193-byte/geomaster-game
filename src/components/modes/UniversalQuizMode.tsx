import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Compass,
  Flame,
  GraduationCap,
  Heart,
  Shuffle,
  Timer,
  Trophy,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { CATEGORY_MAP } from '../../data/categories';
import { DIFFICULTY_LEVELS } from '../../data/continents';
import {
  getQuestionsByCategoryMap,
  queryQuestions,
} from '../../data/questionBank/buildQuestionBank';
import { RecordRoundInput } from '../../state/progressStore';
import {
  CategoryId,
  CategoryStats,
  DifficultyTier,
  QuestionFormat,
  QuestionItem,
} from '../../types/game';
import { shuffleArray } from '../../utils/geography';
import {
  InteractiveQuestionCard,
  QuestionAnswerMeta,
} from '../questions/InteractiveQuestionCard';

export type UniversalVariant =
  | 'practice-category'
  | 'random-mode'
  | 'marathon'
  | 'olympiad'
  | 'exam';

interface UniversalQuizModeProps {
  variant: UniversalVariant;
  difficulty: DifficultyTier;
  categoryId?: CategoryId;
  exactDifficulty?: DifficultyTier;
  formatFilter?: QuestionFormat | 'all';
  onComplete: (result: RecordRoundInput) => void;
}

interface ExamReviewEntry {
  question: QuestionItem;
  meta: QuestionAnswerMeta;
}

const EXAM_DURATION_SEC = 600; // 10 minutes
const MARATHON_MAX_QUESTIONS = 25;

export const UniversalQuizMode: React.FC<UniversalQuizModeProps> = ({
  variant,
  difficulty,
  categoryId,
  exactDifficulty,
  formatFilter = 'all',
  onComplete,
}) => {
  const questions = useMemo<QuestionItem[]>(() => {
    if (variant === 'practice-category' && categoryId) {
      return queryQuestions({
        categoryId,
        exactDifficulty,
        format: formatFilter,
        count: 12,
      });
    }

    if (variant === 'olympiad') {
      const hardPool = shuffleArray(
        queryQuestions({ categoryId: 'all' }).filter((q) => q.difficulty >= 4)
      );
      // Ensure broad category & format diversity across 12 Olympiad questions
      const picked: QuestionItem[] = [];
      const seenCats = new Set<CategoryId>();
      for (const q of hardPool) {
        if (!seenCats.has(q.categoryId)) {
          picked.push(q);
          seenCats.add(q.categoryId);
        }
        if (picked.length === 12) break;
      }
      if (picked.length < 12) {
        for (const q of hardPool) {
          if (!picked.includes(q)) picked.push(q);
          if (picked.length === 12) break;
        }
      }
      return picked;
    }

    if (variant === 'marathon') {
      // Escalate smoothly from Level 1 to Level 5 across 25 diverse questions
      const byTier = (t: DifficultyTier) =>
        queryQuestions({ categoryId: 'all', exactDifficulty: t, count: 5 });
      return [
        ...byTier(1),
        ...byTier(2),
        ...byTier(3),
        ...byTier(4),
        ...byTier(5),
      ];
    }

    if (variant === 'exam') {
      // 1 question from each of the 20 categories at or below player's unlocked/selected tier (at least tier 3 depth)
      const byCat = getQuestionsByCategoryMap();
      const maxT = Math.max(3, difficulty) as DifficultyTier;
      const list: QuestionItem[] = [];
      for (const catId of Object.keys(byCat) as CategoryId[]) {
        const pool = byCat[catId].filter((q) => q.difficulty <= maxT);
        const pick = shuffleArray(pool.length > 0 ? pool : byCat[catId])[0];
        if (pick) list.push(pick);
      }
      return shuffleArray(list).slice(0, 20);
    }

    // random-mode: 12 mixed questions from all 20 categories
    return queryQuestions({
      categoryId: 'all',
      maxDifficulty: Math.max(2, difficulty) as DifficultyTier,
      count: 12,
    });
  }, [variant, difficulty, categoryId, exactDifficulty, formatFilter]);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [lives, setLives] = useState(3);
  const [flagsCorrect, setFlagsCorrect] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);
  const [catResults, setCatResults] = useState<
    Partial<Record<CategoryId, CategoryStats>>
  >({});

  // Exam timer & deferred review screen
  const [examTimeLeft, setExamTimeLeft] = useState(EXAM_DURATION_SEC);
  const [examReviewList, setExamReviewList] = useState<ExamReviewEntry[]>([]);
  const [examReviewOpen, setExamReviewOpen] = useState(false);

  const examTimerRef = useRef<number | null>(null);
  const examStatsRef = useRef({
    score: 0,
    correctCount: 0,
    answeredCount: 0,
    maxCombo: 0,
    flagsCorrect: 0,
    discoveredIds: [] as string[],
    catResults: {} as Partial<Record<CategoryId, CategoryStats>>,
  });
  examStatsRef.current = {
    score,
    correctCount,
    answeredCount,
    maxCombo,
    flagsCorrect,
    discoveredIds,
    catResults,
  };

  useEffect(() => {
    if (variant !== 'exam' || examReviewOpen) return;
    examTimerRef.current = window.setInterval(() => {
      setExamTimeLeft((prev) => {
        if (prev <= 1) {
          if (examTimerRef.current) window.clearInterval(examTimerRef.current);
          setExamReviewOpen(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (examTimerRef.current) window.clearInterval(examTimerRef.current);
    };
  }, [variant, examReviewOpen]);

  const current = questions[index];

  const finishRound = (overrides?: Partial<RecordRoundInput>) => {
    const finalTotal =
      overrides?.totalQuestions ??
      (variant === 'marathon'
        ? Math.max(1, answeredCount)
        : questions.length);
    onComplete({
      mode: variant,
      score: overrides?.score ?? score,
      correctCount: overrides?.correctCount ?? correctCount,
      totalQuestions: finalTotal,
      maxCombo: overrides?.maxCombo ?? maxCombo,
      hintsUsed,
      discoveredIds: overrides?.discoveredIds ?? discoveredIds,
      flagsCorrectInRound: overrides?.flagsCorrectInRound ?? flagsCorrect,
      categoryResults: overrides?.categoryResults ?? catResults,
    });
  };

  const handleAnswered = (meta: QuestionAnswerMeta) => {
    if (!current) return;

    const nextAnswered = answeredCount + 1;
    const nextCombo = meta.isCorrect ? combo + 1 : 0;
    const nextMaxCombo = Math.max(maxCombo, nextCombo);
    const comboBonus = meta.isCorrect ? Math.min(80, (nextCombo - 1) * 15) : 0;
    const nextScore = score + meta.pointsEarned + comboBonus;
    const nextCorrect = correctCount + (meta.isCorrect ? 1 : 0);
    const nextFlags =
      flagsCorrect + (meta.isCorrect && current.format === 'flag-identify' ? 1 : 0);

    const nextDiscovered =
      meta.isCorrect && current.countryIso2
        ? Array.from(new Set([...discoveredIds, current.id]))
        : discoveredIds;

    const prevCat = catResults[current.categoryId] || { answered: 0, correct: 0 };
    const nextCatResults: Partial<Record<CategoryId, CategoryStats>> = {
      ...catResults,
      [current.categoryId]: {
        answered: prevCat.answered + 1,
        correct: prevCat.correct + (meta.isCorrect ? 1 : 0),
      },
    };

    setAnsweredCount(nextAnswered);
    setScore(nextScore);
    setCorrectCount(nextCorrect);
    setCombo(nextCombo);
    setMaxCombo(nextMaxCombo);
    if (meta.usedHint) setHintsUsed((h) => h + 1);
    setFlagsCorrect(nextFlags);
    setDiscoveredIds(nextDiscovered);
    setCatResults(nextCatResults);

    if (variant === 'marathon' && !meta.isCorrect) {
      setLives((l) => Math.max(0, l - 1));
    }

    if (variant === 'exam') {
      setExamReviewList((prev) => [...prev, { question: current, meta }]);
    }
  };

  const handleNext = (meta?: QuestionAnswerMeta) => {
    // Marathon ends immediately when out of lives after feedback is dismissed
    if (variant === 'marathon' && lives <= 0) {
      finishRound({
        totalQuestions: Math.max(1, answeredCount),
      });
      return;
    }

    if (index + 1 >= questions.length) {
      if (variant === 'exam') {
        if (examTimerRef.current) window.clearInterval(examTimerRef.current);
        setExamReviewOpen(true);
        return;
      }
      finishRound({
        totalQuestions:
          variant === 'marathon'
            ? Math.max(1, answeredCount)
            : questions.length,
        score: score + (meta && variant === 'olympiad' && correctCount >= 9 ? 200 : 0),
      });
      return;
    }

    setIndex((i) => i + 1);
  };

  // ==================== EXAM REVIEW STAGE ====================
  if (variant === 'exam' && examReviewOpen) {
    const pct =
      questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
    return (
      <div className="mx-auto max-w-4xl w-full space-y-5 py-2">
        <div className="rounded-2xl bg-[#0B223E]/95 border border-emerald-400/40 p-6 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Imtihon natijalari tahlili
              </div>
              <h2 className="font-display text-2xl font-extrabold text-white">
                {correctCount} / {questions.length} to‘g‘ri ({pct}%)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              finishRound({ totalQuestions: questions.length });
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
          >
            <Award className="w-4 h-4" />
            Yakuniy sertifikatni olish
          </button>
        </div>

        <div className="space-y-3">
          {examReviewList.map((entry, idx) => (
            <div
              key={entry.question.id}
              className={`rounded-2xl border p-4 space-y-2 ${
                entry.meta.isCorrect
                  ? 'bg-emerald-950/35 border-emerald-400/35'
                  : 'bg-rose-950/35 border-rose-400/35'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  {entry.meta.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-300 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-300 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="text-xs text-cyan-300 font-semibold">
                      #{idx + 1} · {CATEGORY_MAP[entry.question.categoryId].name}
                    </div>
                    <div className="font-semibold text-sm sm:text-base text-white mt-0.5">
                      {entry.question.prompt}
                    </div>
                  </div>
                </div>
                <span className="font-mono-num text-xs font-bold text-amber-300 shrink-0">
                  +{entry.meta.pointsEarned}
                </span>
              </div>

              <div className="text-xs sm:text-sm text-slate-200 pl-7 space-y-1">
                <div>
                  Sizning javobingiz:{' '}
                  <span
                    className={
                      entry.meta.isCorrect ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'
                    }
                  >
                    {entry.meta.userAnswerSummary}
                  </span>
                </div>
                {!entry.meta.isCorrect && (
                  <div>
                    To‘g‘ri javob:{' '}
                    <span className="text-emerald-300 font-semibold">
                      {entry.meta.correctAnswerSummary}
                    </span>
                  </div>
                )}
                <div className="text-slate-300">{entry.question.explanation}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!current) {
    return null;
  }

  const variantHeader = (() => {
    switch (variant) {
      case 'practice-category':
        return {
          title: categoryId ? CATEGORY_MAP[categoryId].name : 'Mavzu bo‘yicha mashq',
          subtitle: 'Barcha savol formatlari va darajalar',
          icon: <Compass className="w-5 h-5 text-cyan-300" />,
        };
      case 'olympiad':
        return {
          title: 'Geografiya Olimpiadasi',
          subtitle: '4–5-daraja: mantiqiy tahlil va hisob-kitoblar',
          icon: <Trophy className="w-5 h-5 text-amber-300" />,
        };
      case 'marathon':
        return {
          title: 'Jahon Geografiyasi Marafoni',
          subtitle: `Bosqichma-bosqich qiyinlashuv · ${DIFFICULTY_LEVELS[current.difficulty - 1]?.name}`,
          icon: <Flame className="w-5 h-5 text-orange-400" />,
        };
      case 'exam':
        return {
          title: 'Xalqaro Geografiya Imtihoni',
          subtitle: '20 mavzudan 20 savol · Yordamsiz baholash',
          icon: <GraduationCap className="w-5 h-5 text-emerald-300" />,
        };
      default:
        return {
          title: 'Tasodifiy Savollar Rejimi',
          subtitle: '20 mavzudan tasodifiy aralash sinov',
          icon: <Shuffle className="w-5 h-5 text-sky-300" />,
        };
    }
  })();

  const mins = Math.floor(examTimeLeft / 60);
  const secs = examTimeLeft % 60;

  return (
    <div className="mx-auto max-w-4xl w-full space-y-4 py-2">
      {/* Top Mode Status HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 px-5 py-3.5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#07182E] border border-cyan-400/30 shrink-0">
            {variantHeader.icon}
          </div>
          <div>
            <div className="font-display text-base sm:text-lg font-extrabold text-white">
              {variantHeader.title}
            </div>
            <div className="text-xs text-cyan-200/85">{variantHeader.subtitle}</div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {variant === 'marathon' && (
            <div className="flex items-center gap-1 bg-[#07182E] border border-rose-400/30 rounded-xl px-3 py-1.5">
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  className={`w-4 h-4 ${
                    i < lives ? 'text-rose-400 fill-rose-400' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          )}

          {variant === 'exam' && (
            <div
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono-num text-sm font-bold ${
                examTimeLeft <= 60
                  ? 'bg-rose-500/20 border-rose-400 text-rose-200'
                  : 'bg-[#07182E] border-cyan-400/25 text-cyan-100'
              }`}
            >
              <Timer className="w-4 h-4" />
              {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
            </div>
          )}

          <div className="flex items-center gap-3.5 text-sm bg-[#07182E] border border-cyan-400/20 rounded-xl px-3.5 py-1.5">
            {variant !== 'exam' ? (
              <>
                <div>
                  <span className="text-slate-400 mr-1">Ball</span>
                  <span className="font-mono-num font-bold text-amber-300">
                    {score}
                  </span>
                </div>
                <span className="text-slate-600">·</span>
                <div>
                  <span className="text-slate-400 mr-1">Seriya</span>
                  <span className="font-mono-num font-bold text-emerald-300">
                    {combo}x
                  </span>
                </div>
              </>
            ) : (
              <div className="font-mono-num text-cyan-200 font-semibold">
                {index + 1} / {questions.length}
              </div>
            )}
          </div>

          {variant === 'marathon' && answeredCount >= 5 && (
            <button
              type="button"
              onClick={() =>
                finishRound({ totalQuestions: Math.max(1, answeredCount) })
              }
              className="rounded-xl bg-amber-400/20 border border-amber-400/40 hover:bg-amber-400/30 px-3 py-1.5 text-xs font-bold text-amber-200 cursor-pointer"
            >
              Marafonni yakunlash
            </button>
          )}
        </div>
      </div>

      {/* Unified Question Card */}
      <InteractiveQuestionCard
        question={current}
        questionNumber={index + 1}
        totalQuestions={
          variant === 'marathon' ? MARATHON_MAX_QUESTIONS : questions.length
        }
        examMode={variant === 'exam'}
        deferFeedback={variant === 'exam'}
        nextLabel={
          variant === 'marathon' && lives <= 0
            ? 'Marafon natijasini ko‘rish'
            : index + 1 >= questions.length
              ? variant === 'exam'
                ? 'Imtihon tahlilini ko‘rish'
                : 'Natijani ko‘rish'
              : 'Keyingi savol'
        }
        onAnswered={handleAnswered}
        onNext={handleNext}
      />
    </div>
  );
};
