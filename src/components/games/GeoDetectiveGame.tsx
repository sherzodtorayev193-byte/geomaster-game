import React, { useMemo, useState } from 'react';
import { Search, Eye, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { CONTINENT_MAP } from '../../data/continents';
import { getCountryEncyclopedia } from '../../data/countryEncyclopedia';
import { COUNTRY_METRICS } from '../../data/geoFacts/countryMetrics';
import { CountryData, DifficultyTier } from '../../types/game';
import { getCountriesUpToTier, pickFourOptions, shuffleArray } from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';
import { FlagGraphic } from '../FlagGraphic';

interface GeoDetectiveGameProps {
  difficulty: DifficultyTier;
  onFinishRound: (result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }) => void;
  onBack: () => void;
}

const TOTAL_CASES = 7;

export const GeoDetectiveGame: React.FC<GeoDetectiveGameProps> = ({
  difficulty,
  onFinishRound,
  onBack,
}) => {
  const cases = useMemo(() => {
    const pool = getCountriesUpToTier(difficulty, false);
    return shuffleArray(pool)
      .slice(0, TOTAL_CASES)
      .map((target) => {
        const prof = getCountryEncyclopedia(target);
        const m = COUNTRY_METRICS[target.iso2];
        const clues: string[] = [
          `1-dalil (500 ball): Ushbu davlat ${CONTINENT_MAP[target.continent]?.name || target.continent} qit’asida (${prof.subregion}) joylashgan.`,
          `2-dalil (400 ball): ${m ? (m.landlocked ? 'Ochiq dengizga chiqishi yo‘q, ' : 'Dengizga chiqish imkoniyatiga ega, ') + m.neighborCount + ' ta qo‘shni davlat bilan chegaradosh.' : `Geografik kengligi: ${target.coords[1].toFixed(1)}°, uzunligi: ${target.coords[0].toFixed(1)}°.`}`,
          `3-dalil (300 ball): Hududi ${prof.areaKm2 ? `${prof.areaKm2.toLocaleString('en-US')} km²` : 'o‘rta hajmli'}, rasmiy tili: ${prof.languages}.`,
          `4-dalil (200 ball): Asosiy ma’lumot — ${target.fact}`,
          `5-dalil (100 ball): Davlat poytaxti — ${target.capital}!`,
        ];
        return {
          target,
          clues,
          options: pickFourOptions(target, pool),
        };
      });
  }, [difficulty]);

  const [idx, setIdx] = useState(0);
  const [cluesShown, setCluesShown] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  const activeCase = cases[idx];
  const answered = selectedId !== null;

  const handleGuess = (opt: CountryData) => {
    if (answered) return;
    setSelectedId(opt.numericId);
    if (opt.numericId === activeCase.target.numericId) {
      soundEngine.playCorrect();
      const pts = Math.max(100, 600 - cluesShown * 100);
      setScore((s) => s + pts);
      setCorrectCount((c) => c + 1);
      const nc = combo + 1;
      setCombo(nc);
      setMaxCombo((m) => Math.max(m, nc));
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= cases.length) {
      onFinishRound({
        score,
        correctCount,
        totalQuestions: cases.length,
        maxCombo,
        hintsUsed: Math.max(0, cluesShown - 1),
      });
      return;
    }
    setIdx((i) => i + 1);
    setCluesShown(1);
    setSelectedId(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2.5">
          <Search className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="font-display text-lg font-bold">Geo Detektiv (5 bosqichli dalil)</h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Ish {idx + 1} / {cases.length} · Ball: <strong className="text-amber-500">{score}</strong>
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

      {/* Progressive Clues */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
            Ochilgan dalillar ({cluesShown} / 5)
          </span>
          {!answered && cluesShown < 5 && (
            <button
              type="button"
              onClick={() => setCluesShown((c) => Math.min(5, c + 1))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 dark:text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" /> Keyingi dalilni ochish
            </button>
          )}
        </div>

        <div className="space-y-2">
          {activeCase.clues.slice(0, cluesShown).map((clue, i) => (
            <div
              key={i}
              className="p-3 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20 text-sm leading-snug"
            >
              {clue}
            </div>
          ))}
        </div>
      </div>

      {/* Suspect Options */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {activeCase.options.map((opt) => {
          const picked = selectedId === opt.numericId;
          const isTarget = opt.numericId === activeCase.target.numericId;
          let cls = 'bg-white dark:bg-[#08203D] border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500';
          if (answered) {
            if (isTarget) cls = 'bg-emerald-600/20 border-emerald-500 text-emerald-700 dark:text-emerald-200';
            else if (picked) cls = 'bg-rose-600/20 border-rose-500 text-rose-700 dark:text-rose-200';
          }
          return (
            <button
              key={opt.numericId}
              type="button"
              disabled={answered}
              onClick={() => handleGuess(opt)}
              className={`p-4 rounded-xl border text-left font-bold text-sm flex items-center justify-between transition-colors cursor-pointer ${cls}`}
            >
              <span>{opt.name}</span>
              {answered && isTarget && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              {answered && picked && !isTarget && <XCircle className="w-4 h-4 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-[#0A2546] border border-cyan-400/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <FlagGraphic iso2={activeCase.target.iso2} countryName={activeCase.target.name} size="sm" />
            <div>
              <div className="font-bold text-sm">
                Sirli davlat: {activeCase.target.name} ({activeCase.target.capital})
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-300">
                Ushbu bosqichda {cluesShown}-dalildan topish mumkin edi.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
          >
            <span>{idx + 1 >= cases.length ? 'Yakunlash' : 'Keyingi ish'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
