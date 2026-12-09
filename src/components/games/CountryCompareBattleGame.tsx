import React, { useMemo, useState } from 'react';
import { Scale, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { getCountryEncyclopedia } from '../../data/countryEncyclopedia';
import { CountryData, DifficultyTier } from '../../types/game';
import { getCountriesUpToTier, shuffleArray } from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';
import { FlagGraphic } from '../FlagGraphic';

interface CompareBattleProps {
  difficulty: DifficultyTier;
  onFinishRound: (result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }) => void;
  onBack: () => void;
}

interface CompareChallenge {
  a: CountryData;
  b: CountryData;
  metricTitle: string;
  unit: string;
  source: string;
  year: number;
  valA: number;
  valB: number;
}

export const CountryCompareBattleGame: React.FC<CompareBattleProps> = ({
  difficulty,
  onFinishRound,
  onBack,
}) => {
  const challenges = useMemo<CompareChallenge[]>(() => {
    const pool = getCountriesUpToTier(difficulty, false).map((c) => ({
      c,
      p: getCountryEncyclopedia(c),
    }));

    const metrics: {
      title: string;
      unit: string;
      source: string;
      year: number;
      get: (p: ReturnType<typeof getCountryEncyclopedia>) => number | null;
    }[] = [
      { title: 'Aholi soni (ko‘proq)', unit: 'mln kishi', source: 'BMT WPP', year: 2024, get: (p) => p.population2024M },
      { title: 'Hudud maydoni (kattaroq)', unit: 'km²', source: 'BMT / Jahon banki', year: 2024, get: (p) => p.areaKm2 },
      { title: 'Nominal YaIM (kattaroq)', unit: 'mlrd USD', source: 'Jahon banki', year: 2023, get: (p) => p.gdpNominalBlnUsd2023 },
      { title: 'Jon boshiga YaIM (yuqoriroq)', unit: 'USD', source: 'Jahon banki', year: 2023, get: (p) => p.gdpPerCapitaUsd2023 },
      { title: 'Inson taraqqiyoti indeksi — HDI', unit: 'ball', source: 'UNDP HDR', year: 2022, get: (p) => p.hdi2022 },
      { title: 'O‘rmon bilan qoplanganlik (%)', unit: '%', source: 'Jahon banki', year: 2021, get: (p) => p.forestPct2021 },
    ];

    const list: CompareChallenge[] = [];
    for (let i = 0; i < 40 && list.length < 10; i++) {
      const m = metrics[i % metrics.length];
      const valid = shuffleArray(pool.filter((x) => m.get(x.p) !== null));
      if (valid.length < 2) continue;
      const a = valid[0];
      const b = valid[1];
      const va = m.get(a.p)!;
      const vb = m.get(b.p)!;
      if (va === vb) continue;
      list.push({
        a: a.c,
        b: b.c,
        metricTitle: m.title,
        unit: m.unit,
        source: m.source,
        year: m.year,
        valA: va,
        valB: vb,
      });
    }
    return list;
  }, [difficulty]);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<'a' | 'b' | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  const cur = challenges[idx];
  const winner: 'a' | 'b' = cur.valA >= cur.valB ? 'a' : 'b';
  const answered = picked !== null;

  const handlePick = (side: 'a' | 'b') => {
    if (answered) return;
    setPicked(side);
    if (side === winner) {
      soundEngine.playCorrect();
      const nc = combo + 1;
      setCombo(nc);
      setMaxCombo((m) => Math.max(m, nc));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 110 + nc * 15);
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
    }
  };

  const handleNext = () => {
    if (idx + 1 >= challenges.length) {
      onFinishRound({ score, correctCount, totalQuestions: challenges.length, maxCombo, hintsUsed: 0 });
      return;
    }
    setIdx((i) => i + 1);
    setPicked(null);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2.5">
          <Scale className="w-5 h-5 text-emerald-500" />
          <div>
            <h3 className="font-display text-lg font-bold">Davlatlarni Taqqoslash Dueti</h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Raund {idx + 1} / {challenges.length} · Ball: <strong className="text-amber-500">{score}</strong> · Seriya: {combo}x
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

      <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-[#0A2546] border border-cyan-200 dark:border-cyan-400/25 text-center">
        <div className="text-xs font-bold uppercase text-cyan-700 dark:text-cyan-300">
          Qaysi davlat ko‘rsatkichi yuqori?
        </div>
        <div className="font-display text-xl font-bold mt-1">{cur.metricTitle}</div>
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
          Manba: {cur.source} ({cur.year})
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {(['a', 'b'] as const).map((side) => {
          const country = side === 'a' ? cur.a : cur.b;
          const val = side === 'a' ? cur.valA : cur.valB;
          const isWin = winner === side;
          const isSelected = picked === side;
          let cls = 'bg-white dark:bg-[#08203D] border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500';
          if (answered) {
            if (isWin) cls = 'bg-emerald-600/15 border-emerald-500';
            else if (isSelected) cls = 'bg-rose-600/15 border-rose-500';
          }
          return (
            <button
              key={side}
              type="button"
              disabled={answered}
              onClick={() => handlePick(side)}
              className={`p-5 rounded-2xl border flex flex-col items-center gap-3 text-center transition-colors cursor-pointer ${cls}`}
            >
              <FlagGraphic iso2={country.iso2} countryName={country.name} size="md" />
              <div className="font-display text-lg font-bold">{country.name}</div>
              {answered ? (
                <div className="flex items-center gap-1.5 font-mono text-base font-bold text-cyan-600 dark:text-cyan-300">
                  {isWin ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500" />
                  )}
                  <span>
                    {val.toLocaleString('en-US')} {cur.unit}
                  </span>
                </div>
              ) : (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Tanlash uchun bosing
                </span>
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
          >
            <span>{idx + 1 >= challenges.length ? 'Yakunlash' : 'Keyingi duel'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
