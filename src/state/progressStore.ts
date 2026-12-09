import { DIFFICULTY_LEVELS } from '../data/continents';
import {
  AchievementDef,
  CategoryId,
  CategoryStats,
  ContinentName,
  DifficultyLevelInfo,
  DifficultyTier,
  GameModeId,
  PlayerProgress,
  RoundSummary,
} from '../types/game';
import { getTodayKey } from '../utils/geography';

const STORAGE_KEY = 'geo_master_world_explorer_v1';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first_voyage',
    title: 'Ilk Sayohat',
    description: 'Birinchi geografiya ekspeditsiyangizni yakunlang.',
    icon: 'Compass',
    tierColor: '#10B981',
  },
  {
    id: 'cartographer',
    title: 'Mohir Kartograf',
    description: 'Dunyo xaritasi sinovida 100% aniqlikka erishing.',
    icon: 'Map',
    tierColor: '#06B6D4',
  },
  {
    id: 'capital_scholar',
    title: 'Poytaxtlar Bilimdoni',
    description: 'Poytaxtni top o‘yinida ketma-ket 7+ to‘g‘ri javob bering.',
    icon: 'Landmark',
    tierColor: '#0EA5E9',
  },
  {
    id: 'vexillologist',
    title: 'Bayroqshunos',
    description: '25 ta davlat bayrog‘ini to‘g‘ri toping.',
    icon: 'Flag',
    tierColor: '#F59E0B',
  },
  {
    id: 'seven_continents',
    title: 'Yetti Materik',
    description: 'Materiklar sinovida barcha 7 materikni to‘g‘ri toping.',
    icon: 'Globe',
    tierColor: '#14B8A6',
  },
  {
    id: 'speed_explorer',
    title: 'Chaqmoq Sayyoh',
    description: '60 soniyalik Tezkor Sinovda 900+ ball to‘plang.',
    icon: 'Zap',
    tierColor: '#F97316',
  },
  {
    id: 'hot_streak',
    title: 'To‘xtovsiz Seriya',
    description: 'Ketma-ket 8 ta to‘g‘ri javobdan iborat seriya yarating.',
    icon: 'Flame',
    tierColor: '#EF4444',
  },
  {
    id: 'daily_navigator',
    title: 'Kunlik Navigator',
    description: 'Kunlik jahon sinovini muvaffaqiyatli yakunlang.',
    icon: 'CalendarCheck',
    tierColor: '#8B5CF6',
  },
  {
    id: 'hint_free',
    title: 'Haqiqiy Yo‘lboshchi',
    description: 'Yordam tugmasidan foydalanmasdan 80%+ natija bilan raundni tugating.',
    icon: 'Award',
    tierColor: '#EAB308',
  },
  {
    id: 'marathon_runner',
    title: 'Jahon Marafonchisi',
    description: 'Jahon Geografiyasi Marafonida 12+ savolni muvaffaqiyatli bajaring.',
    icon: 'Compass',
    tierColor: '#06B6D4',
  },
  {
    id: 'olympiad_medalist',
    title: 'Olimpiada Sovrindori',
    description: 'Geografiya Olimpiadasida 75%+ natijaga erishing.',
    icon: 'Trophy',
    tierColor: '#FBBF24',
  },
  {
    id: 'exam_graduate',
    title: 'Imtihon A’lochisi',
    description: 'Imtihon rejimida 80%+ aniqlik bilan muvaffaqiyatli topshiring.',
    icon: 'Award',
    tierColor: '#34D399',
  },
  {
    id: 'category_polymath',
    title: '20 Mavzu Bilimdoni',
    description: 'Kamida 10 ta turli geografiya mavzusidan savollarga to‘g‘ri javob bering.',
    icon: 'Globe',
    tierColor: '#A855F7',
  },
  {
    id: 'geo_master',
    title: 'Geografiya Ustasi',
    description: 'Barcha darajalarni ochish uchun jami 2 500 ball jamg‘aring.',
    icon: 'Crown',
    tierColor: '#F59E0B',
  },
];

export const DEFAULT_PROGRESS: PlayerProgress = {
  totalPoints: 0,
  totalQuestionsAnswered: 0,
  totalCorrect: 0,
  bestStreak: 0,
  discoveredCountryIds: [],
  masteredContinents: [],
  flagsIdentifiedCount: 0,
  unlockedAchievements: [],
  modeRecords: {},
  categoryStats: {},
  dailyChallengeCompletedDates: [],
  dailyStreak: 0,
  selectedDifficulty: 1,
  soundEnabled: true,
};

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      discoveredCountryIds: Array.isArray(parsed.discoveredCountryIds)
        ? parsed.discoveredCountryIds
        : [],
      masteredContinents: Array.isArray(parsed.masteredContinents)
        ? parsed.masteredContinents
        : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
      dailyChallengeCompletedDates: Array.isArray(parsed.dailyChallengeCompletedDates)
        ? parsed.dailyChallengeCompletedDates
        : [],
      modeRecords:
        parsed.modeRecords && typeof parsed.modeRecords === 'object' ? parsed.modeRecords : {},
      categoryStats:
        parsed.categoryStats && typeof parsed.categoryStats === 'object' ? parsed.categoryStats : {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function getUnlockedTier(totalPoints: number): DifficultyTier {
  let highest: DifficultyTier = 1;
  for (const lvl of DIFFICULTY_LEVELS) {
    if (totalPoints >= lvl.unlockPoints) {
      highest = lvl.tier;
    }
  }
  return highest;
}

export function computeStarsAndMedal(
  correctCount: number,
  totalQuestions: number,
  score: number
): { stars: number; medal: RoundSummary['medal'] } {
  const ratio = totalQuestions > 0 ? correctCount / totalQuestions : 0;
  if (ratio >= 0.9 && score >= 800) return { stars: 3, medal: 'Geo Master' };
  if (ratio >= 0.78) return { stars: 3, medal: 'Gold' };
  if (ratio >= 0.55) return { stars: 2, medal: 'Silver' };
  if (ratio > 0) return { stars: 1, medal: 'Bronze' };
  return { stars: 0, medal: 'Bronze' };
}

export interface RecordRoundInput {
  mode: GameModeId;
  score: number;
  correctCount: number;
  totalQuestions: number;
  maxCombo: number;
  hintsUsed: number;
  discoveredIds: string[];
  masteredContinents?: ContinentName[];
  flagsCorrectInRound?: number;
  categoryResults?: Partial<Record<CategoryId, CategoryStats>>;
}

export function applyRoundResults(
  prev: PlayerProgress,
  input: RecordRoundInput
): { updated: PlayerProgress; summary: RoundSummary } {
  const prevUnlockedTier = getUnlockedTier(prev.totalPoints);
  const newTotalPoints = prev.totalPoints + input.score;
  const newUnlockedTier = getUnlockedTier(newTotalPoints);

  const newlyUnlockedTier: DifficultyLevelInfo | null =
    newUnlockedTier > prevUnlockedTier
      ? DIFFICULTY_LEVELS.find((d) => d.tier === newUnlockedTier) || null
      : null;

  const discoveredSet = new Set([...prev.discoveredCountryIds, ...input.discoveredIds]);
  const continentSet = new Set<ContinentName>([
    ...prev.masteredContinents,
    ...(input.masteredContinents || []),
  ]);

  const accuracy =
    input.totalQuestions > 0 ? Math.round((input.correctCount / input.totalQuestions) * 100) : 0;

  const { stars, medal } = computeStarsAndMedal(
    input.correctCount,
    input.totalQuestions,
    input.score
  );

  const existingRecord = prev.modeRecords[input.mode] || {
    highScore: 0,
    bestAccuracy: 0,
    gamesPlayed: 0,
    bestStars: 0,
  };

  const updatedModeRecords = {
    ...prev.modeRecords,
    [input.mode]: {
      highScore: Math.max(existingRecord.highScore, input.score),
      bestAccuracy: Math.max(existingRecord.bestAccuracy, accuracy),
      gamesPlayed: existingRecord.gamesPlayed + 1,
      bestStars: Math.max(existingRecord.bestStars, stars),
    },
  };

  const updatedCategoryStats: Partial<Record<CategoryId, CategoryStats>> = {
    ...prev.categoryStats,
  };
  if (input.categoryResults) {
    for (const [catKey, delta] of Object.entries(input.categoryResults)) {
      if (!delta) continue;
      const cid = catKey as CategoryId;
      const prevCat = updatedCategoryStats[cid] || { answered: 0, correct: 0 };
      updatedCategoryStats[cid] = {
        answered: prevCat.answered + delta.answered,
        correct: prevCat.correct + delta.correct,
      };
    }
  }

  const masteredCategoryCount = Object.values(updatedCategoryStats).filter(
    (st) => st && st.correct > 0
  ).length;

  const flagsIdentifiedCount = prev.flagsIdentifiedCount + (input.flagsCorrectInRound || 0);
  const bestStreak = Math.max(prev.bestStreak, input.maxCombo);

  const today = getTodayKey();
  const dailyDates = [...prev.dailyChallengeCompletedDates];
  let dailyStreak = prev.dailyStreak;
  if (input.mode === 'daily-challenge' && !dailyDates.includes(today)) {
    dailyDates.push(today);
    dailyStreak += 1;
  }

  const unlockChecks: Record<string, boolean> = {
    first_voyage: true,
    cartographer:
      input.mode === 'find-country' &&
      input.totalQuestions > 0 &&
      input.correctCount === input.totalQuestions,
    capital_scholar: input.mode === 'find-capital' && input.maxCombo >= 7,
    vexillologist: flagsIdentifiedCount >= 25,
    seven_continents: continentSet.size >= 7,
    speed_explorer: input.mode === 'time-attack' && input.score >= 900,
    hot_streak: bestStreak >= 8,
    daily_navigator: dailyDates.length >= 1,
    hint_free: input.hintsUsed === 0 && accuracy >= 80 && input.totalQuestions >= 5,
    marathon_runner: input.mode === 'marathon' && input.correctCount >= 12,
    olympiad_medalist: input.mode === 'olympiad' && accuracy >= 75,
    exam_graduate: input.mode === 'exam' && accuracy >= 80,
    category_polymath: masteredCategoryCount >= 10,
    geo_master: newTotalPoints >= 2500,
  };

  const unlockedSet = new Set(prev.unlockedAchievements);
  const newlyUnlockedAchievements: AchievementDef[] = [];
  for (const ach of ACHIEVEMENTS) {
    if (!unlockedSet.has(ach.id) && unlockChecks[ach.id]) {
      unlockedSet.add(ach.id);
      newlyUnlockedAchievements.push(ach);
    }
  }

  const updated: PlayerProgress = {
    ...prev,
    totalPoints: newTotalPoints,
    totalQuestionsAnswered: prev.totalQuestionsAnswered + input.totalQuestions,
    totalCorrect: prev.totalCorrect + input.correctCount,
    bestStreak,
    discoveredCountryIds: Array.from(discoveredSet),
    masteredContinents: Array.from(continentSet),
    flagsIdentifiedCount,
    unlockedAchievements: Array.from(unlockedSet),
    modeRecords: updatedModeRecords,
    categoryStats: updatedCategoryStats,
    dailyChallengeCompletedDates: dailyDates,
    dailyStreak,
  };

  saveProgress(updated);

  return {
    updated,
    summary: {
      mode: input.mode,
      score: input.score,
      correctCount: input.correctCount,
      totalQuestions: input.totalQuestions,
      maxCombo: input.maxCombo,
      hintsUsed: input.hintsUsed,
      stars,
      medal,
      newlyUnlockedAchievements,
      newlyUnlockedTier,
    },
  };
}
