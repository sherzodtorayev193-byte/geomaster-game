import React, { useMemo, useState } from 'react';
import { geoMercator, geoPath, GeoPermissibleObjects } from 'd3-geo';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Lightbulb } from 'lucide-react';
import { COUNTRIES } from '../../data/countries';
import { CONTINENT_MAP } from '../../data/continents';
import { CountryData, DifficultyTier } from '../../types/game';
import {
  getCountriesUpToTier,
  getWorldAtlasFeatures,
  normalizeNumericId,
  pickFourOptions,
  shuffleArray,
} from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';
import { FlagGraphic } from '../FlagGraphic';

interface CountryShapeGameProps {
  difficulty: DifficultyTier;
  onFinishRound: (result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }) => void;
  onBack: () => void;
}

const TOTAL_ROUNDS = 10;

export const CountryShapeGame: React.FC<CountryShapeGameProps> = ({
  difficulty,
  onFinishRound,
  onBack,
}) => {
  const [sessionSeed, setSessionSeed] = useState(1);

  const questions = useMemo(() => {
    const pool = getCountriesUpToTier(difficulty, true);
    const chosen = shuffleArray(pool).slice(0, TOTAL_ROUNDS);
    return chosen.map((target) => ({
      target,
      options: pickFourOptions(target, pool),
    }));
  }, [difficulty, sessionSeed]);

  const featureByNumId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getWorldAtlasFeatures>[number]>();
    for (const f of getWorldAtlasFeatures()) {
      const nid = normalizeNumericId(f.id);
      if (nid) map.set(nid, f);
    }
    return map;
  }, []);

  const [idx, setIdx] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const current = questions[idx];
  const answered = selectedId !== null;
  const isCorrect = answered && selectedId === current.target.numericId;

  const silhouettePath = useMemo(() => {
    const feat = featureByNumId.get(current.target.numericId);
    if (!feat) return '';
    const proj = geoMercator().fitExtent(
      [
        [24, 24],
        [336, 236],
      ],
      feat as unknown as GeoPermissibleObjects
    );
    return geoPath(proj)(feat) || '';
  }, [current, featureByNumId]);

  const handleSelect = (opt: CountryData) => {
    if (answered) return;
    setSelectedId(opt.numericId);
    if (opt.numericId === current.target.numericId) {
      soundEngine.playCorrect();
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + (showHint ? 80 : 120) + nextCombo * 15);
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      onFinishRound({
        score,
        correctCount,
        totalQuestions: questions.length,
        maxCombo,
        hintsUsed,
      });
      return;
    }
    setIdx((i) => i + 1);
    setSelectedId(null);
    setShowHint(false);
  };

  const handleRestart = () => {
    setSessionSeed((s) => s + 1);
    setIdx(0);
    setSelectedId(null);
    setScore(0);
    setCorrectCount(0);
    setCombo(0);
    setMaxCombo(0);
    setHintsUsed(0);
    setShowHint(false);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div>
          <h3 className="font-display text-lg font-bold">Davlat Shaklini Top (Country Shape Master)</h3>
          <p className="text-xs text-slate-500 dark:text-cyan-200/75">
            Savol {idx + 1} / {questions.length} · Ball: <strong className="text-amber-500">{score}</strong> · Seriya: {combo}x
          </p>
        </div>
        <div className="flex items-center gap-2">
          {!answered && !showHint && (
            <button
              type="button"
              onClick={() => {
                setShowHint(true);
                setHintsUsed((h) => h + 1);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer"
            >
              <Lightbulb className="w-3.5 h-3.5" /> Yordam
            </button>
          )}
          <button
            type="button"
            onClick={handleRestart}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 cursor-pointer"
            title="Qayta boshlash"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onBack}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            Orqaga
          </button>
        </div>
      </div>

      {/* Silhouette Canvas */}
      <div className="rounded-2xl bg-[#061F3E] border border-cyan-400/30 p-4 flex flex-col items-center justify-center relative">
        <svg viewBox="0 0 360 260" className="w-full max-w-md h-56 sm:h-64">
          <path
            d={silhouettePath}
            fill={answered ? (isCorrect ? '#10B981' : '#38BDF8') : '#22D3EE'}
            fillOpacity={0.9}
            stroke="#F8FAFC"
            strokeWidth={1.6}
          />
        </svg>
        {showHint && !answered && (
          <div className="mt-2 px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-xs font-semibold text-amber-200">
            Materik: {CONTINENT_MAP[current.target.continent]?.name || current.target.continent} · Poytaxti: {current.target.capital[0]}...
          </div>
        )}
      </div>

      {/* 4 Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {current.options.map((opt) => {
          const picked = selectedId === opt.numericId;
          const correctOpt = opt.numericId === current.target.numericId;
          let cls =
            'bg-white dark:bg-[#08203D] border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500';
          if (answered) {
            if (correctOpt) cls = 'bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-200';
            else if (picked) cls = 'bg-rose-600/20 border-rose-500 text-rose-700 dark:text-rose-200';
          }
          return (
            <button
              key={opt.numericId}
              type="button"
              disabled={answered}
              onClick={() => handleSelect(opt)}
              className={`p-4 rounded-xl border text-left font-bold text-sm flex items-center justify-between transition-colors cursor-pointer ${cls}`}
            >
              <span>{opt.name}</span>
              {answered && correctOpt && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              {answered && picked && !correctOpt && <XCircle className="w-4 h-4 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0A2546] border border-cyan-400/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FlagGraphic iso2={current.target.iso2} countryName={current.target.name} size="sm" />
            <div>
              <div className="font-bold text-sm">
                {current.target.name} — Poytaxti: {current.target.capital}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">{current.target.fact}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            <span>{idx + 1 >= questions.length ? 'Yakunlash' : 'Keyingi'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
