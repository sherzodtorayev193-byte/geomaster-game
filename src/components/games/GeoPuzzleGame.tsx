import React, { useMemo, useState } from 'react';
import { geoMercator, geoPath, GeoPermissibleObjects } from 'd3-geo';
import { Puzzle, CheckCircle2, ArrowRight } from 'lucide-react';
import { CountryData, DifficultyTier } from '../../types/game';
import {
  getCountriesUpToTier,
  getWorldAtlasFeatures,
  normalizeNumericId,
  shuffleArray,
} from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';

interface GeoPuzzleGameProps {
  difficulty: DifficultyTier;
  onFinishRound: (result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }) => void;
  onBack: () => void;
}

const TOTAL_BOARDS = 4;

export const GeoPuzzleGame: React.FC<GeoPuzzleGameProps> = ({
  difficulty,
  onFinishRound,
  onBack,
}) => {
  const featureByNumId = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getWorldAtlasFeatures>[number]>();
    for (const f of getWorldAtlasFeatures()) {
      const nid = normalizeNumericId(f.id);
      if (nid) map.set(nid, f);
    }
    return map;
  }, []);

  const boards = useMemo(() => {
    const pool = getCountriesUpToTier(difficulty, true);
    const list: { targets: CountryData[]; shuffledNames: CountryData[] }[] = [];
    for (let b = 0; b < TOTAL_BOARDS; b++) {
      const slice = shuffleArray(pool).slice(0, 4);
      list.push({
        targets: slice,
        shuffledNames: shuffleArray(slice),
      });
    }
    return list;
  }, [difficulty]);

  const [boardIdx, setBoardIdx] = useState(0);
  const [selectedPieceId, setSelectedPieceId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [correctTotal, setCorrectTotal] = useState(0);

  const board = boards[boardIdx];

  const getPathForCountry = (c: CountryData) => {
    const feat = featureByNumId.get(c.numericId);
    if (!feat) return '';
    const proj = geoMercator().fitExtent(
      [
        [10, 10],
        [130, 90],
      ],
      feat as unknown as GeoPermissibleObjects
    );
    return geoPath(proj)(feat) || '';
  };

  const handleAssignSlot = (slotCountryId: string) => {
    if (checked || !selectedPieceId) return;
    setAssignments((prev) => ({ ...prev, [slotCountryId]: selectedPieceId }));
    setSelectedPieceId(null);
  };

  const handleVerify = () => {
    if (checked) return;
    let hits = 0;
    for (const t of board.targets) {
      if (assignments[t.numericId] === t.numericId) hits += 1;
    }
    setChecked(true);
    setCorrectTotal((c) => c + hits);
    setScore((s) => s + hits * 100);
    if (hits === board.targets.length) soundEngine.playCorrect();
    else soundEngine.playIncorrect();
  };

  const handleNext = () => {
    if (boardIdx + 1 >= boards.length) {
      onFinishRound({
        score,
        correctCount: correctTotal,
        totalQuestions: boards.length * 4,
        maxCombo: correctTotal,
        hintsUsed: 0,
      });
      return;
    }
    setBoardIdx((i) => i + 1);
    setAssignments({});
    setSelectedPieceId(null);
    setChecked(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2.5">
          <Puzzle className="w-5 h-5 text-violet-500" />
          <div>
            <h3 className="font-display text-lg font-bold">Geo Pazl — Shakl va Poytaxt Moslash</h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Doska {boardIdx + 1} / {boards.length} · Ball: <strong className="text-amber-500">{score}</strong>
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

      {/* Draggable / Tap-to-pick Pieces */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="text-xs font-bold text-slate-500 dark:text-cyan-300 mb-2">
          1-qadam: Davlat nomi va poytaxti kartasini tanlang, so‘ng mos kontur (shakl) ustiga bosing:
        </div>
        <div className="flex flex-wrap gap-2">
          {board.shuffledNames.map((c) => {
            const isPicked = selectedPieceId === c.numericId;
            const alreadyPlaced = Object.values(assignments).includes(c.numericId);
            return (
              <button
                key={c.numericId}
                type="button"
                disabled={checked}
                onClick={() => setSelectedPieceId(c.numericId)}
                className={`px-3.5 py-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                  isPicked
                    ? 'bg-amber-500 text-slate-950 border-amber-400'
                    : alreadyPlaced
                      ? 'bg-cyan-600/20 text-cyan-700 dark:text-cyan-200 border-cyan-500/40'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700'
                }`}
              >
                {c.name} ({c.capital})
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Silhouette Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {board.targets.map((slot) => {
          const placedId = assignments[slot.numericId];
          const placedCountry = board.targets.find((x) => x.numericId === placedId);
          const isOk = checked && placedId === slot.numericId;
          const isBad = checked && placedId !== slot.numericId;

          return (
            <button
              key={slot.numericId}
              type="button"
              disabled={checked}
              onClick={() => handleAssignSlot(slot.numericId)}
              className={`p-3 rounded-2xl border flex flex-col items-center justify-between gap-2 transition-colors cursor-pointer ${
                isOk
                  ? 'bg-emerald-600/20 border-emerald-500'
                  : isBad
                    ? 'bg-rose-600/20 border-rose-500'
                    : selectedPieceId
                      ? 'bg-[#08223F] border-amber-400/70 hover:bg-[#0B2C52]'
                      : 'bg-[#061F3E] border-cyan-400/30'
              }`}
            >
              <svg viewBox="0 0 140 100" className="w-full h-28">
                <path
                  d={getPathForCountry(slot)}
                  fill={isOk ? '#10B981' : isBad ? '#EF4444' : '#38BDF8'}
                  stroke="#F8FAFC"
                  strokeWidth={1.2}
                />
              </svg>
              <div className="w-full px-2 py-1.5 rounded-lg bg-slate-950/60 text-xs font-bold text-white text-center truncate">
                {placedCountry ? placedCountry.name : 'Joylashtirish...'}
              </div>
              {checked && isBad && (
                <div className="text-[11px] font-bold text-emerald-300">
                  To‘g‘risi: {slot.name}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="flex justify-end gap-3">
        {!checked ? (
          <button
            type="button"
            disabled={Object.keys(assignments).length < board.targets.length}
            onClick={handleVerify}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" /> Tekshirish
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
          >
            <span>{boardIdx + 1 >= boards.length ? 'Yakunlash' : 'Keyingi doska'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
