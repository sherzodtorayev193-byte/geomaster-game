import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Flag, Lightbulb, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../../audio/soundEngine';
import { CONTINENT_MAP } from '../../data/continents';
import { COUNTRIES } from '../../data/countries';
import { RecordRoundInput } from '../../state/progressStore';
import { CountryData, DifficultyTier } from '../../types/game';
import { getCountriesUpToTier, pickFourOptions, shuffleArray } from '../../utils/geography';
import { FlagGraphic } from '../FlagGraphic';

interface FlagQuizModeProps {
  difficulty: DifficultyTier;
  onComplete: (result: RecordRoundInput) => void;
}

const TOTAL_QUESTIONS = 12;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export const FlagQuizMode: React.FC<FlagQuizModeProps> = ({ difficulty, onComplete }) => {
  const rounds = useMemo(() => {
    const pool = getCountriesUpToTier(difficulty, false);
    const chosen = shuffleArray(pool).slice(0, TOTAL_QUESTIONS);
    return chosen.map((target) => ({
      target,
      options: pickFourOptions(target, COUNTRIES),
    }));
  }, [difficulty]);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);

  const [selectedOption, setSelectedOption] = useState<CountryData | null>(null);
  const [showClue, setShowClue] = useState(false);

  const current = rounds[index];
  const answered = selectedOption !== null;
  const isCorrect = answered && selectedOption.numericId === current.target.numericId;
  const continentUz = CONTINENT_MAP[current.target.continent].name;

  const handleSelect = (option: CountryData) => {
    if (answered) return;
    setSelectedOption(option);

    if (option.numericId === current.target.numericId) {
      soundEngine.playCorrect();
      const newCombo = combo + 1;
      const earned = Math.max(50, 100 + (newCombo - 1) * 15 - (showClue ? 25 : 0));
      setScore((s) => s + earned);
      setCorrectCount((c) => c + 1);
      setCombo(newCombo);
      setMaxCombo((m) => Math.max(m, newCombo));
      setDiscoveredIds((prev) =>
        prev.includes(current.target.numericId) ? prev : [...prev, current.target.numericId]
      );
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
    }
  };

  const handleHint = () => {
    if (answered || showClue) return;
    soundEngine.playHint();
    setShowClue(true);
    setHintsUsed((h) => h + 1);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= rounds.length) {
      onComplete({
        mode: 'flag-quiz',
        score,
        correctCount,
        totalQuestions: rounds.length,
        maxCombo,
        hintsUsed,
        discoveredIds,
        flagsCorrectInRound: correctCount,
        categoryResults: {
          flags: { answered: rounds.length, correct: correctCount },
        },
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedOption(null);
    setShowClue(false);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
        return;
      }
      const keyMap: Record<string, number> = {
        '1': 0,
        '2': 1,
        '3': 2,
        '4': 3,
        a: 0,
        b: 1,
        c: 2,
        d: 3,
      };
      const idx = keyMap[e.key.toLowerCase()];
      if (idx !== undefined && current.options[idx]) {
        handleSelect(current.options[idx]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="mx-auto max-w-3xl w-full flex flex-col gap-5 py-2">
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 px-5 py-3.5 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300">
            <Flag className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-medium text-cyan-300">
              {index + 1} / {rounds.length}-bayroq · Davlat bayroqlari viktorinasi
            </div>
            <div className="text-xs text-slate-400">
              To‘plamda {COUNTRIES.length} ta haqiqiy davlat bayrog‘i mavjud
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-4 text-sm bg-[#07182E] border border-cyan-400/20 rounded-xl px-4 py-2">
            <div>
              <span className="text-slate-400 mr-1.5">Ball</span>
              <span className="font-mono-num font-bold text-amber-300">{score}</span>
            </div>
            <span className="text-slate-600">·</span>
            <div>
              <span className="text-slate-400 mr-1.5">Seriya</span>
              <span className="font-mono-num font-bold text-emerald-300">{combo}x</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleHint}
            disabled={answered || showClue}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 px-3.5 py-2 text-sm font-semibold text-slate-950 transition cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4" />
            Yordam
          </button>
        </div>
      </div>

      {/* Main Flag Challenge Card */}
      <motion.div
        key={current.target.numericId}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex flex-col items-center text-center">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
            Bu bayroq qaysi davlatga tegishli?
          </h2>

          <motion.div
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.25 }}
            className="mt-5 p-3 rounded-2xl bg-[#07182E] border border-cyan-400/30 shadow-xl"
          >
            <FlagGraphic iso2={current.target.iso2} countryName="Sirli bayroq" size="xl" />
          </motion.div>

          {showClue && !answered && (
            <div className="mt-3 text-sm font-medium text-amber-300">
              Maslahat: Materik — {continentUz} · Poytaxti — {current.target.capital}
            </div>
          )}
        </div>

        {/* Country Options */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {current.options.map((option, idx) => {
            const isTarget = option.numericId === current.target.numericId;
            const isChosen = selectedOption?.numericId === option.numericId;

            let btnStyle =
              'bg-[#07182E] border-cyan-400/25 hover:border-cyan-300 hover:bg-[#0D2B4E] text-white';
            if (answered) {
              if (isTarget) {
                btnStyle = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
              } else if (isChosen && !isTarget) {
                btnStyle = 'bg-rose-500/20 border-rose-400 text-rose-100 animate-shake';
              } else {
                btnStyle = 'bg-[#07182E]/60 border-slate-800 text-slate-400 opacity-60';
              }
            }

            return (
              <button
                key={option.numericId}
                type="button"
                disabled={answered}
                onClick={() => handleSelect(option)}
                className={`flex items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition cursor-pointer ${btnStyle}`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 font-mono-num text-sm font-bold shrink-0">
                  {OPTION_LETTERS[idx]}
                </span>
                <span className="font-semibold text-base truncate">{option.name}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback */}
        {answered && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
            className={`mt-6 rounded-xl border p-4 sm:p-5 ${
              isCorrect
                ? 'bg-emerald-500/15 border-emerald-400/50'
                : 'bg-rose-500/15 border-rose-400/50'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {isCorrect ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-300 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-display text-lg font-bold text-white">
                    {current.target.name} · Poytaxti: {current.target.capital}
                  </div>
                  <p className="mt-1 text-sm text-slate-200 leading-relaxed">
                    {current.target.fact}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:brightness-110 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                {index + 1 >= rounds.length ? 'Raundni yakunlash' : 'Keyingi bayroq'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};
