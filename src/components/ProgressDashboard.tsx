import React, { useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarCheck,
  Compass,
  Crown,
  Flag,
  Flame,
  Globe,
  Landmark,
  Lock,
  Map as MapIcon,
  RotateCcw,
  Star,
  Trophy,
  Unlock,
  Zap,
} from 'lucide-react';
import { CATEGORIES } from '../data/categories';
import { CONTINENTS, DIFFICULTY_LEVELS } from '../data/continents';
import { COUNTRIES } from '../data/countries';
import { ACHIEVEMENTS, getUnlockedTier } from '../state/progressStore';
import {
  CategoryId,
  DifficultyTier,
  GameModeId,
  PlayerProgress,
} from '../types/game';
import { getTodayKey } from '../utils/geography';

interface ProgressDashboardProps {
  progress: PlayerProgress;
  onSelectDifficulty: (tier: DifficultyTier) => void;
  onLaunchMode: (mode: GameModeId, categoryId?: CategoryId) => void;
  onResetProgress: () => void;
}

const MODE_LABELS: { id: GameModeId; label: string }[] = [
  { id: 'find-country', label: 'Dunyo xaritasi sinovi' },
  { id: 'find-capital', label: 'Poytaxtni top' },
  { id: 'flag-quiz', label: 'Davlat bayroqlari' },
  { id: 'continent-challenge', label: 'Materiklar sinovi' },
  { id: 'time-attack', label: 'Tezkor vaqt (60s)' },
  { id: 'daily-challenge', label: 'Kunlik sinov' },
  { id: 'practice-category', label: 'Mavzu bo‘yicha mashq' },
  { id: 'random-mode', label: 'Tasodifiy savollar' },
  { id: 'marathon', label: 'Jahon Geografiyasi Marafoni' },
  { id: 'olympiad', label: 'Geografiya Olimpiadasi' },
  { id: 'exam', label: 'Imtihon rejimi' },
];

function renderAchievementIcon(iconName: string, className: string) {
  switch (iconName) {
    case 'Compass':
      return <Compass className={className} />;
    case 'Map':
      return <MapIcon className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Flag':
      return <Flag className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Zap':
      return <Zap className={className} />;
    case 'Flame':
      return <Flame className={className} />;
    case 'CalendarCheck':
      return <CalendarCheck className={className} />;
    case 'Crown':
      return <Crown className={className} />;
    default:
      return <Award className={className} />;
  }
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  progress,
  onSelectDifficulty,
  onLaunchMode,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const unlockedTier = getUnlockedTier(progress.totalPoints);
  const accuracy =
    progress.totalQuestionsAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalQuestionsAnswered) * 100)
      : 0;
  const incorrectTotal = Math.max(
    0,
    progress.totalQuestionsAnswered - progress.totalCorrect
  );
  const today = getTodayKey();
  const dailyDone = progress.dailyChallengeCompletedDates.includes(today);

  const nextLevel = DIFFICULTY_LEVELS.find((l) => l.tier === unlockedTier + 1);
  const currentLevel = DIFFICULTY_LEVELS.find((l) => l.tier === unlockedTier)!;
  const rankPct = nextLevel
    ? Math.min(
        100,
        Math.round(
          ((progress.totalPoints - currentLevel.unlockPoints) /
            (nextLevel.unlockPoints - currentLevel.unlockPoints)) *
            100
        )
      )
    : 100;

  const practicedCategoriesCount = CATEGORIES.filter(
    (c) => (progress.categoryStats?.[c.id]?.answered || 0) > 0
  ).length;

  return (
    <div className="mx-auto max-w-6xl w-full space-y-6 pb-8">
      {/* Top KPI Summary Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-5 shadow-lg">
          <div className="text-xs font-medium text-cyan-300">Jami Sayyoh ballari</div>
          <div className="mt-1 font-mono-num text-3xl font-bold text-amber-300">
            {progress.totalPoints.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-400">Daraja: {currentLevel.name}</div>
        </div>

        <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-5 shadow-lg">
          <div className="text-xs font-medium text-cyan-300">Umumiy aniqlik</div>
          <div className="mt-1 font-mono-num text-3xl font-bold text-emerald-300">
            {accuracy}%
          </div>
          <div className="mt-1 text-xs text-slate-400">
            <span className="text-emerald-300 font-semibold">{progress.totalCorrect} to‘g‘ri</span>
            {' · '}
            <span className="text-rose-300 font-semibold">{incorrectTotal} xato</span>
            {' · '}
            {progress.totalQuestionsAnswered} jami
          </div>
        </div>

        <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-5 shadow-lg">
          <div className="text-xs font-medium text-cyan-300">Kashf etilgan davlatlar</div>
          <div className="mt-1 font-mono-num text-3xl font-bold text-sky-300">
            {progress.discoveredCountryIds.length}
            <span className="text-base text-slate-400"> / {COUNTRIES.length}</span>
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {progress.masteredContinents.length} / {CONTINENTS.length} materik ·{' '}
            {practicedCategoriesCount}/20 mavzu
          </div>
        </div>

        <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-5 shadow-lg">
          <div className="text-xs font-medium text-cyan-300">
            Eng yaxshi seriya va nishonlar
          </div>
          <div className="mt-1 font-mono-num text-3xl font-bold text-white">
            {progress.bestStreak}x
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {progress.unlockedAchievements.length} / {ACHIEVEMENTS.length} ta yutuq ochildi
          </div>
        </div>
      </div>

      {/* Progression Levels + Daily Challenge Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 5 Difficulty Progression Tiers */}
        <div className="lg:col-span-8 rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-6 shadow-xl">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Sayyohlik rivoji va qiyinlik darajalari
              </h2>
              <p className="text-xs text-slate-300">
                Yangi mintaqalar va murakkabroq geografiya bosqichlarini ochish uchun ball to‘plang.
              </p>
            </div>
            {nextLevel && (
              <div className="text-xs font-mono-num text-amber-300">
                {nextLevel.name} darajasigacha{' '}
                {nextLevel.unlockPoints - progress.totalPoints} ball
              </div>
            )}
          </div>

          {/* Rank Progress Bar */}
          <div className="mb-5 h-2.5 w-full rounded-full bg-[#07182E] border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 transition-all duration-300"
              style={{ width: `${rankPct}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            {DIFFICULTY_LEVELS.map((lvl) => {
              const isUnlocked = lvl.tier <= unlockedTier;
              const isSelected = progress.selectedDifficulty === lvl.tier;
              return (
                <button
                  key={lvl.tier}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onSelectDifficulty(lvl.tier)}
                  className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'bg-cyan-500/20 border-cyan-300 shadow-md cursor-pointer'
                      : isUnlocked
                        ? 'bg-[#07182E] border-cyan-400/25 hover:border-cyan-300 cursor-pointer'
                        : 'bg-[#061527]/70 border-slate-800 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-xs font-bold text-slate-400">
                        {lvl.tier}-daraja
                      </span>
                      {isUnlocked ? (
                        <Unlock className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </div>
                    <div className="mt-1.5 font-display text-sm font-bold text-white">
                      {lvl.name}
                    </div>
                    <div className="text-[11px] text-slate-300 mt-0.5">{lvl.subtitle}</div>
                  </div>
                  <div className="mt-2.5 text-[11px] font-mono-num text-amber-300">
                    {lvl.unlockPoints === 0 ? 'Ochiq' : `${lvl.unlockPoints} ball`}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Daily Challenge Card */}
        <div className="lg:col-span-4 rounded-2xl bg-[#0B223E]/95 border border-amber-400/35 p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
              <CalendarCheck className="w-4 h-4" />
              <span>Kunlik Jahon Ekspeditsiyasi</span>
            </div>
            <h3 className="mt-1.5 font-display text-xl font-bold text-white">
              {dailyDone ? 'Bugungi sinov yakunlandi' : 'Bugungi sinovga tayyormisiz?'}
            </h3>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              {today} sanasi uchun 10 ta turli mavzudagi savollarga javob bering va +100
              qo‘shimcha bonus ball oling.
            </p>
            <div className="mt-4 flex items-center justify-between rounded-xl bg-[#07182E] border border-white/10 px-4 py-2.5 text-sm">
              <span className="text-slate-300">Kunlik seriya</span>
              <span className="font-mono-num font-bold text-amber-300">
                {progress.dailyStreak} kun
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onLaunchMode('daily-challenge')}
            className="mt-5 w-full rounded-xl bg-gradient-to-r from-amber-400 to-emerald-400 px-4 py-3 text-sm font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
          >
            {dailyDone ? 'Kunlik sinovni qayta o‘ynash' : 'Kunlik sinovni boshlash'}
          </button>
        </div>
      </div>

      {/* 20 Categories Mastery Tracker */}
      <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-300" />
            <h2 className="font-display text-xl font-bold text-white">
              20 ta Geografiya Mavzusi Bo‘yicha Natijalar
            </h2>
          </div>
          <span className="text-xs font-mono-num text-cyan-200">
            {practicedCategoriesCount} / 20 mavzu sinovdan o‘tkazilgan
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CATEGORIES.map((cat) => {
            const st = progress.categoryStats?.[cat.id] || {
              answered: 0,
              correct: 0,
            };
            const catAcc =
              st.answered > 0 ? Math.round((st.correct / st.answered) * 100) : 0;
            return (
              <div
                key={cat.id}
                className="rounded-xl bg-[#07182E] border border-cyan-400/20 p-3.5 flex flex-col justify-between gap-2.5"
              >
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className="font-mono-num font-bold"
                      style={{ color: cat.accentColor }}
                    >
                      #{cat.order}
                    </span>
                    <span className="font-mono-num text-slate-300">
                      {st.answered > 0 ? `${catAcc}%` : '—'}
                    </span>
                  </div>
                  <div className="mt-1 font-semibold text-xs sm:text-sm text-white leading-snug">
                    {cat.name}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="h-1.5 w-full rounded-full bg-[#041122] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${catAcc}%`,
                        backgroundColor: cat.accentColor,
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>
                      {st.correct}/{st.answered} to‘g‘ri
                    </span>
                    <button
                      type="button"
                      onClick={() => onLaunchMode('practice-category', cat.id)}
                      className="font-semibold text-cyan-300 hover:text-white cursor-pointer"
                    >
                      Mashq →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mode High Scores Table */}
      <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-6 shadow-xl">
        <h2 className="font-display text-xl font-bold text-white mb-4">
          O‘yin rejimlari bo‘yicha rekordlar
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-xs text-slate-400">
                <th className="py-2.5 pr-4 font-medium">O‘yin rejimi</th>
                <th className="py-2.5 px-4 font-medium">Rekord ball</th>
                <th className="py-2.5 px-4 font-medium">Eng yaxshi aniqlik</th>
                <th className="py-2.5 px-4 font-medium">O‘yinlar soni</th>
                <th className="py-2.5 px-4 font-medium">Yulduzlar</th>
                <th className="py-2.5 pl-4 text-right font-medium">Harakat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {MODE_LABELS.map((m) => {
                const rec = progress.modeRecords[m.id];
                return (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-4 font-semibold text-white">{m.label}</td>
                    <td className="py-3 px-4 font-mono-num font-bold text-amber-300">
                      {rec ? rec.highScore.toLocaleString() : '0'}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-emerald-300">
                      {rec ? `${rec.bestAccuracy}%` : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-slate-300">
                      {rec ? rec.gamesPlayed : 0}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-4 h-4 ${
                              rec && s <= rec.bestStars
                                ? 'fill-amber-400 text-amber-400'
                                : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </td>
                    <td className="py-3 pl-4 text-right">
                      <button
                        type="button"
                        onClick={() => onLaunchMode(m.id)}
                        className="rounded-lg bg-cyan-500/20 border border-cyan-400/35 hover:bg-cyan-500/35 px-3 py-1.5 text-xs font-semibold text-cyan-200 transition cursor-pointer whitespace-nowrap"
                      >
                        O‘ynash
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-300" />
            <h2 className="font-display text-xl font-bold text-white">Yutuq nishonlari</h2>
          </div>
          <span className="font-mono-num text-xs text-slate-300">
            {progress.unlockedAchievements.length} / {ACHIEVEMENTS.length} ochildi
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = progress.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`rounded-xl border p-4 transition ${
                  unlocked
                    ? 'bg-[#07182E] border-amber-400/45 shadow-md'
                    : 'bg-[#061527]/60 border-slate-800/90 opacity-60'
                }`}
              >
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-xl border mb-3"
                  style={{
                    backgroundColor: unlocked ? `${ach.tierColor}22` : 'rgba(15,23,42,0.5)',
                    borderColor: unlocked ? `${ach.tierColor}66` : 'rgba(51,65,85,0.5)',
                    color: unlocked ? ach.tierColor : '#64748B',
                  }}
                >
                  {renderAchievementIcon(ach.icon, 'w-5 h-5')}
                </div>
                <div className="font-display text-sm font-bold text-white">{ach.title}</div>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Local Progress Reset Control */}
      <div className="flex items-center justify-end">
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-rose-300 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Natijalarni tozalash
          </button>
        ) : (
          <div className="flex items-center gap-3 rounded-xl bg-rose-950/60 border border-rose-400/40 px-4 py-2 text-xs">
            <span className="text-rose-200">
              Barcha saqlangan ballar va nishonlar o‘chirilsinmi?
            </span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-rose-500 px-3 py-1 font-bold text-white hover:bg-rose-400 cursor-pointer"
            >
              Tasdiqlash
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg bg-slate-800 px-3 py-1 font-semibold text-slate-200 hover:bg-slate-700 cursor-pointer"
            >
              Bekor qilish
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
