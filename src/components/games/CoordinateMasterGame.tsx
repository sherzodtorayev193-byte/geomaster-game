import React, { useMemo, useState } from 'react';
import { Compass, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { MAJOR_CITIES } from '../../data/geoFacts/physicalFeatures';
import { COUNTRIES } from '../../data/countries';
import { DifficultyTier } from '../../types/game';
import { shuffleArray } from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';
import { WorldMap2D } from '../WorldMap2D';

interface CoordinateMasterProps {
  difficulty: DifficultyTier;
  onFinishRound: (result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }) => void;
  onBack: () => void;
}

interface CoordQuestion {
  id: string;
  label: string;
  coords: [number, number];
  detail: string;
  options: string[];
}

export const CoordinateMasterGame: React.FC<CoordinateMasterProps> = ({
  difficulty,
  onFinishRound,
  onBack,
}) => {
  const questions = useMemo<CoordQuestion[]>(() => {
    const pool = [
      ...MAJOR_CITIES.map((c) => ({
        id: `c-${c.id}`,
        label: `${c.name} (${c.country})`,
        coords: c.coords,
        detail: c.fact,
      })),
      ...COUNTRIES.filter((c) => c.tier <= difficulty).map((c) => ({
        id: `cnt-${c.numericId}`,
        label: `${c.capital} (${c.name})`,
        coords: c.coords,
        detail: c.fact,
      })),
    ];

    const selected = shuffleArray(pool).slice(0, 10);
    return selected.map((target) => {
      const distractors = shuffleArray(pool.filter((x) => x.id !== target.id))
        .slice(0, 3)
        .map((d) => d.label);
      return {
        ...target,
        options: shuffleArray([target.label, ...distractors]),
      };
    });
  }, [difficulty]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  const cur = questions[idx];
  const answered = picked !== null;

  const formatCoord = ([lon, lat]: [number, number]) =>
    `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'Sh.k.' : 'J.k.'}, ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'Sh.u.' : 'G‘.u.'}`;

  const handleSelect = (opt: string) => {
    if (answered) return;
    setPicked(opt);
    if (opt === cur.label) {
      soundEngine.playCorrect();
      const nc = combo + 1;
      setCombo(nc);
      setMaxCombo((m) => Math.max(m, nc));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 115 + nc * 15);
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= questions.length) {
      onFinishRound({ score, correctCount, totalQuestions: questions.length, maxCombo, hintsUsed: 0 });
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2.5">
          <Compass className="w-5 h-5 text-cyan-500" />
          <div>
            <h3 className="font-display text-lg font-bold">Koordinata Ustasi (Coordinate Master)</h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Savol {idx + 1} / {questions.length} · Ball: <strong className="text-amber-500">{score}</strong>
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
        >
          Orqaga
        </button>
      </div>

      <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-[#0A2546] border border-cyan-200 dark:border-cyan-400/30 text-center">
        <div className="text-xs font-bold uppercase text-cyan-700 dark:text-cyan-300">
          Berilgan geografik koordinata qaysi shahar / poytaxtga mos?
        </div>
        <div className="font-mono text-2xl font-bold mt-1 text-slate-900 dark:text-amber-300">
          {formatCoord(cur.coords)}
        </div>
      </div>

      {/* Reference grid map showing hotspot pin */}
      <div className="h-64 sm:h-80">
        <WorldMap2D
          hotspotPool={[{ id: cur.id, label: cur.label, coords: cur.coords }]}
          selectedHotspotId={cur.id}
          correctHotspotLabel={answered ? cur.label : null}
          selectionStatus={answered ? 'correct' : 'idle'}
          hintFocusCoords={cur.coords}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cur.options.map((opt) => {
          const isTarget = opt === cur.label;
          const isPicked = picked === opt;
          let cls = 'bg-white dark:bg-[#08203D] border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500';
          if (answered) {
            if (isTarget) cls = 'bg-emerald-600/20 border-emerald-500';
            else if (isPicked) cls = 'bg-rose-600/20 border-rose-500';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => handleSelect(opt)}
              className={`p-3.5 rounded-xl border text-left font-bold text-sm flex items-center justify-between cursor-pointer ${cls}`}
            >
              <span>{opt}</span>
              {answered && isTarget && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              {answered && isPicked && !isTarget && <XCircle className="w-4 h-4 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0A2546] border border-cyan-400/30 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600 dark:text-slate-300">{cur.detail}</p>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            <span>{idx + 1 >= questions.length ? 'Yakunlash' : 'Keyingi'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
