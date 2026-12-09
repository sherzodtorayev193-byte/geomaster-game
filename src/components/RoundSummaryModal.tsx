import React from 'react';
import { Award, Home, RotateCcw, Star, Trophy, Unlock } from 'lucide-react';
import { motion } from 'motion/react';
import { RoundSummary } from '../types/game';

interface RoundSummaryModalProps {
  summary: RoundSummary;
  modeTitle: string;
  onPlayAgain: () => void;
  onBackToMenu: () => void;
}

const MEDAL_UZ: Record<RoundSummary['medal'], string> = {
  Bronze: 'Bronza',
  Silver: 'Kumush',
  Gold: 'Oltin',
  'Geo Master': 'Geo Usta',
};

export const RoundSummaryModal: React.FC<RoundSummaryModalProps> = ({
  summary,
  modeTitle,
  onPlayAgain,
  onBackToMenu,
}) => {
  const accuracy =
    summary.totalQuestions > 0
      ? Math.round((summary.correctCount / summary.totalQuestions) * 100)
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg rounded-2xl bg-[#0B223E] border border-cyan-400/30 p-6 sm:p-8 shadow-2xl text-slate-100"
      >
        {/* Header */}
        <div className="text-center">
          <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
            {modeTitle} · Ekspeditsiya yakunlandi
          </div>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
            {MEDAL_UZ[summary.medal]} darajasi olindi!
          </h2>

          {/* Stars row */}
          <div className="mt-4 flex items-center justify-center gap-3">
            {[1, 2, 3].map((starIdx) => {
              const earned = starIdx <= summary.stars;
              return (
                <motion.div
                  key={starIdx}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.1 + starIdx * 0.1, duration: 0.25 }}
                  className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
                    earned
                      ? 'bg-amber-400/20 border-amber-400/60 text-amber-300'
                      : 'bg-slate-800/60 border-slate-700 text-slate-600'
                  }`}
                >
                  <Star className={`w-7 h-7 ${earned ? 'fill-amber-400 text-amber-300' : ''}`} />
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Core metrics */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-xl bg-[#07182E] border border-cyan-400/20 p-3 text-center">
            <div className="text-xs text-slate-400">Ball</div>
            <div className="mt-0.5 font-mono-num text-xl font-bold text-amber-300">
              +{summary.score}
            </div>
          </div>
          <div className="rounded-xl bg-[#07182E] border border-cyan-400/20 p-3 text-center">
            <div className="text-xs text-slate-400">Aniqlik</div>
            <div className="mt-0.5 font-mono-num text-xl font-bold text-emerald-300">
              {accuracy}%
            </div>
          </div>
          <div className="rounded-xl bg-[#07182E] border border-cyan-400/20 p-3 text-center">
            <div className="text-xs text-slate-400">Eng yaxshi seriya</div>
            <div className="mt-0.5 font-mono-num text-xl font-bold text-cyan-300">
              {summary.maxCombo}x
            </div>
          </div>
        </div>

        {/* Correct breakdown */}
        <div className="mt-4 flex items-center justify-between text-sm text-slate-300 px-1">
          <span>To‘g‘ri topilgan savollar</span>
          <span className="font-mono-num font-semibold text-white">
            {summary.correctCount} / {summary.totalQuestions}
          </span>
        </div>

        {/* Newly unlocked difficulty rank */}
        {summary.newlyUnlockedTier && (
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 p-3.5">
            <Unlock className="w-5 h-5 text-emerald-300 shrink-0" />
            <div className="text-sm">
              <div className="font-semibold text-emerald-200">
                Yangi daraja ochildi: {summary.newlyUnlockedTier.name}
              </div>
              <div className="text-xs text-emerald-100/80">
                {summary.newlyUnlockedTier.description}
              </div>
            </div>
          </div>
        )}

        {/* Newly unlocked achievements */}
        {summary.newlyUnlockedAchievements.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
              <Trophy className="w-4 h-4" />
              <span>Yangi yutuqlar ochildi</span>
            </div>
            {summary.newlyUnlockedAchievements.map((ach) => (
              <div
                key={ach.id}
                className="flex items-center gap-3 rounded-xl bg-amber-500/10 border border-amber-400/35 p-3"
              >
                <Award className="w-5 h-5 text-amber-300 shrink-0" />
                <div>
                  <div className="text-sm font-semibold text-amber-200">{ach.title}</div>
                  <div className="text-xs text-slate-300">{ach.description}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Action buttons */}
        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:brightness-110 transition cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            Yana o‘ynash
          </button>
          <button
            type="button"
            onClick={onBackToMenu}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0F2D52] border border-cyan-400/30 px-5 py-3 text-sm font-semibold text-white hover:bg-[#153B6B] transition cursor-pointer whitespace-nowrap"
          >
            <Home className="w-4 h-4" />
            Bosh menyu
          </button>
        </div>
      </motion.div>
    </div>
  );
};
