import React, { useMemo } from 'react';
import { Compass, TrendingUp, AlertTriangle, ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { CategoryId, DifficultyTier, PlayerProgress } from '../../types/game';
import { AppLanguage } from '../../i18n/translations';

interface LearningPathViewProps {
  lang: AppLanguage;
  progress: PlayerProgress;
  onStartCategoryPractice: (categoryId: CategoryId, suggestedTier: DifficultyTier) => void;
}

export const LearningPathView: React.FC<LearningPathViewProps> = ({
  progress,
  onStartCategoryPractice,
}) => {
  const analysis = useMemo(() => {
    const rows = CATEGORIES.map((cat) => {
      const stat = progress.categoryStats[cat.id];
      const answered = stat?.answered || 0;
      const correct = stat?.correct || 0;
      const accuracy = answered > 0 ? Math.round((correct / answered) * 100) : null;
      return { cat, answered, correct, accuracy };
    });

    const priority = [...rows].sort((a, b) => {
      if (a.answered === 0 && b.answered > 0) return -1;
      if (b.answered === 0 && a.answered > 0) return 1;
      return (a.accuracy ?? 0) - (b.accuracy ?? 0);
    });

    return { rows, recommended: priority.slice(0, 4) };
  }, [progress.categoryStats]);

  return (
    <div className="space-y-4">
      <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2">
          <Compass className="w-5 h-5 text-cyan-500" />
          <h2 className="font-display text-lg sm:text-xl font-bold">
            Geo Master Shaxsiy O‘quv Yo‘li
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          Sizning 20 ta geografiya yo‘nalishidagi javoblaringiz asosida keyingi tavsiya etilgan mashqlar:
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {analysis.recommended.map(({ cat, answered, accuracy }) => {
            const suggestedTier: DifficultyTier =
              accuracy === null ? 1 : accuracy < 55 ? 1 : accuracy < 75 ? 2 : 3;
            return (
              <div
                key={cat.id}
                className="p-4 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/25 flex flex-col justify-between gap-3"
              >
                <div>
                  <span
                    className="inline-block px-2 py-0.5 rounded text-[10px] font-bold text-white mb-1.5"
                    style={{ backgroundColor: cat.accentColor }}
                  >
                    #{cat.order} · {answered === 0 ? 'Yangi mavzu' : `${accuracy}% aniqlik`}
                  </span>
                  <h3 className="font-display text-sm font-bold">{cat.shortName}</h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onStartCategoryPractice(cat.id, suggestedTier)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
                >
                  <span>Mashqni boshlash</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Full 20-Category Mastery Matrix */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2 mb-3">
          <TrendingUp className="w-4 h-4 text-emerald-500" />
          <h3 className="font-display text-base font-bold">20 ta yo‘nalish bo‘yicha o‘zlashtirish xaritasi</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {analysis.rows.map(({ cat, answered, correct, accuracy }) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onStartCategoryPractice(cat.id, progress.selectedDifficulty)}
              className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A2546] hover:border-cyan-500 border border-slate-200 dark:border-cyan-400/20 text-left transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="truncate">{cat.order}. {cat.shortName}</span>
                {accuracy !== null && accuracy < 60 && (
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                )}
              </div>
              <div className="mt-1.5 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-300">
                <span>{correct}/{answered} to‘g‘ri</span>
                <span>{accuracy !== null ? `${accuracy}%` : '—'}</span>
              </div>
              <div className="mt-1.5 w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${accuracy ?? 0}%`,
                    backgroundColor: cat.accentColor,
                  }}
                />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
