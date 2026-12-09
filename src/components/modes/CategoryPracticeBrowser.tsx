import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Compass,
  Filter,
  Play,
  Sparkles,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import {
  CATEGORIES,
  CATEGORY_GROUPS,
  QUESTION_FORMAT_LABELS,
} from '../../data/categories';
import { DIFFICULTY_LEVELS } from '../../data/continents';
import { getQuestionsByCategoryMap } from '../../data/questionBank/buildQuestionBank';
import { RecordRoundInput } from '../../state/progressStore';
import {
  CategoryId,
  DifficultyTier,
  PlayerProgress,
  QuestionFormat,
} from '../../types/game';
import { UniversalQuizMode } from './UniversalQuizMode';

interface CategoryPracticeBrowserProps {
  progress: PlayerProgress;
  initialCategoryId?: CategoryId | null;
  onComplete: (result: RecordRoundInput) => void;
}

export const CategoryPracticeBrowser: React.FC<CategoryPracticeBrowserProps> = ({
  progress,
  initialCategoryId = null,
  onComplete,
}) => {
  const byCategory = useMemo(() => getQuestionsByCategoryMap(), []);
  const [activeGroup, setActiveGroup] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<CategoryId | null>(
    initialCategoryId
  );
  const [filterTier, setFilterTier] = useState<DifficultyTier | 'all'>('all');
  const [filterFormat, setFilterFormat] = useState<QuestionFormat | 'all'>('all');
  const [playingSession, setPlayingSession] = useState(false);

  const visibleCategories = useMemo(() => {
    if (activeGroup === 'all') return CATEGORIES;
    return CATEGORIES.filter((c) => c.group === activeGroup);
  }, [activeGroup]);

  if (playingSession && selectedCategory) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setPlayingSession(false);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B223E] border border-cyan-400/30 hover:border-cyan-300 px-3.5 py-2 text-xs font-semibold text-cyan-100 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Mavzular ro‘yxatiga qaytish
          </button>
        </div>

        <UniversalQuizMode
          variant="practice-category"
          difficulty={progress.selectedDifficulty}
          categoryId={selectedCategory}
          exactDifficulty={filterTier === 'all' ? undefined : filterTier}
          formatFilter={filterFormat}
          onComplete={onComplete}
        />
      </div>
    );
  }

  const chosenCatInfo = selectedCategory
    ? CATEGORIES.find((c) => c.id === selectedCategory) || null
    : null;
  const chosenQuestions = selectedCategory ? byCategory[selectedCategory] || [] : [];
  const filteredPreviewCount = chosenQuestions.filter((q) => {
    if (filterTier !== 'all' && q.difficulty !== filterTier) return false;
    if (filterFormat !== 'all' && q.format !== filterFormat) return false;
    return true;
  }).length;

  return (
    <div className="mx-auto max-w-6xl w-full space-y-5 py-2">
      {/* Header Banner */}
      <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-5 sm:p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
              20 ta Geografiya Mavzusi Bo‘yicha Mashq
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-300">
              Har bir mavzuda 100+ saralangan savol, 10 xil interaktiv format va 5 qiyinlik darajasi mavjud.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setActiveGroup('all');
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
              activeGroup === 'all'
                ? 'bg-cyan-500/25 border-cyan-300 text-white'
                : 'bg-[#07182E] border-cyan-400/20 text-slate-300 hover:border-cyan-300'
            }`}
          >
            Barchasi (20)
          </button>
          {Object.entries(CATEGORY_GROUPS).map(([groupId, groupLabel]) => (
            <button
              key={groupId}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setActiveGroup(groupId);
              }}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                activeGroup === groupId
                  ? 'bg-cyan-500/25 border-cyan-300 text-white'
                  : 'bg-[#07182E] border-cyan-400/20 text-slate-300 hover:border-cyan-300'
              }`}
            >
              {groupLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Category Configurator Drawer */}
      {chosenCatInfo && (
        <div className="rounded-2xl bg-gradient-to-r from-[#092442] to-[#0D2E54] border border-amber-400/45 p-5 shadow-2xl space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Tanlangan mavzu #{chosenCatInfo.order}
              </div>
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                {chosenCatInfo.name}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {chosenCatInfo.description} · Bazada {chosenQuestions.length} ta savol
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setPlayingSession(true);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-6 py-3 text-sm font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer shrink-0"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              Mashqni boshlash ({Math.min(12, Math.max(1, filteredPreviewCount || chosenQuestions.length))} savol)
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-white/10">
            <div>
              <label className="text-xs font-semibold text-cyan-200 flex items-center gap-1.5 mb-1.5">
                <Filter className="w-3.5 h-3.5" />
                Qiyinlik darajasi
              </label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterTier('all')}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                    filterTier === 'all'
                      ? 'bg-cyan-500/25 border-cyan-300 text-white'
                      : 'bg-[#07182E] border-cyan-400/20 text-slate-300'
                  }`}
                >
                  Aralash (1–5)
                </button>
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <button
                    key={lvl.tier}
                    type="button"
                    onClick={() => setFilterTier(lvl.tier)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                      filterTier === lvl.tier
                        ? 'bg-amber-400/25 border-amber-300 text-amber-100'
                        : 'bg-[#07182E] border-cyan-400/20 text-slate-300'
                    }`}
                  >
                    {lvl.tier}. {lvl.name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label
                htmlFor="formatFilterSelect"
                className="text-xs font-semibold text-cyan-200 flex items-center gap-1.5 mb-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Savol formati
              </label>
              <select
                id="formatFilterSelect"
                value={filterFormat}
                onChange={(e) => setFilterFormat(e.target.value as QuestionFormat | 'all')}
                className="w-full rounded-xl bg-[#07182E] border border-cyan-400/30 px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-cyan-300"
              >
                <option value="all">Barcha interaktiv formatlar (aralash)</option>
                {(Object.keys(QUESTION_FORMAT_LABELS) as QuestionFormat[]).map((fmt) => (
                  <option key={fmt} value={fmt}>
                    {QUESTION_FORMAT_LABELS[fmt]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* 20 Categories Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {visibleCategories.map((cat) => {
          const stats = progress.categoryStats?.[cat.id];
          const acc =
            stats && stats.answered > 0
              ? Math.round((stats.correct / stats.answered) * 100)
              : null;
          const totalInCat = (byCategory[cat.id] || []).length;
          const isSelected = selectedCategory === cat.id;

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                soundEngine.playClick();
                setSelectedCategory(cat.id);
              }}
              className={`rounded-2xl border p-4 text-left transition flex flex-col justify-between gap-3 cursor-pointer ${
                isSelected
                  ? 'bg-[#103057] border-amber-400 shadow-xl'
                  : 'bg-[#0B223E]/95 border-cyan-400/20 hover:border-cyan-300 hover:bg-[#0F2C50]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span
                    className="font-mono-num font-bold"
                    style={{ color: cat.accentColor }}
                  >
                    #{cat.order}
                  </span>
                  <span className="font-mono-num text-slate-400">
                    {totalInCat} savol
                  </span>
                </div>
                <h3 className="mt-1.5 font-display text-sm sm:text-base font-bold text-white leading-snug">
                  {cat.name}
                </h3>
                <p className="mt-1 text-xs text-slate-400 line-clamp-2 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-xs">
                {acc !== null ? (
                  <span className="text-emerald-300 font-semibold font-mono-num">
                    {acc}% · {stats?.answered} yechilgan
                  </span>
                ) : (
                  <span className="text-slate-400 flex items-center gap-1">
                    <Compass className="w-3.5 h-3.5 text-cyan-300" />
                    Boshlashga tayyor
                  </span>
                )}
                <span className="font-bold text-cyan-300">Tanlash →</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
