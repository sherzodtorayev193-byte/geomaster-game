import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Lightbulb, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../../audio/soundEngine';
import { CONTINENT_MAP } from '../../data/continents';
import { RecordRoundInput } from '../../state/progressStore';
import { CountryData, DifficultyTier } from '../../types/game';
import { getCountriesUpToTier, shuffleArray } from '../../utils/geography';
import { FlagGraphic } from '../FlagGraphic';
import { WorldMap2D } from '../WorldMap2D';

interface FindCountryModeProps {
  difficulty: DifficultyTier;
  onComplete: (result: RecordRoundInput) => void;
  onExit: () => void;
}

const TOTAL_QUESTIONS = 10;

export const FindCountryMode: React.FC<FindCountryModeProps> = ({
  difficulty,
  onComplete,
}) => {
  const questions = useMemo(() => {
    const pool = getCountriesUpToTier(difficulty, true);
    return shuffleArray(pool).slice(0, TOTAL_QUESTIONS);
  }, [difficulty]);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [discoveredIds, setDiscoveredIds] = useState<string[]>([]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [clickedCountry, setClickedCountry] = useState<{ name: string; iso2?: string } | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [attempts, setAttempts] = useState(0);
  const [hintActive, setHintActive] = useState(false);

  const target = questions[index];
  const targetContinentUz = CONTINENT_MAP[target.continent].name;

  const handleMapSelect = (country: CountryData | null, rawName?: string) => {
    if (status === 'correct') return;

    const clickedId = country?.numericId || rawName || 'unknown';
    setSelectedId(clickedId);

    if (country && country.numericId === target.numericId) {
      soundEngine.playCorrect();
      const basePts = Math.max(40, 120 - attempts * 30 - (hintActive ? 25 : 0));
      const newCombo = attempts === 0 ? combo + 1 : 1;
      const comboBonus = (newCombo - 1) * 15;
      const earned = basePts + comboBonus;

      setStatus('correct');
      setClickedCountry({ name: country.name, iso2: country.iso2 });
      setScore((s) => s + earned);
      setCorrectCount((c) => c + (attempts === 0 ? 1 : 0));
      setCombo(newCombo);
      setMaxCombo((m) => Math.max(m, newCombo));
      setDiscoveredIds((prev) =>
        prev.includes(target.numericId) ? prev : [...prev, target.numericId]
      );
    } else {
      soundEngine.playIncorrect();
      setStatus('incorrect');
      setAttempts((a) => a + 1);
      setCombo(0);
      setClickedCountry({
        name: country?.name || rawName || 'Noma’lum hudud',
        iso2: country?.iso2,
      });
    }
  };

  const handleUseHint = () => {
    if (hintActive || status === 'correct') return;
    soundEngine.playHint();
    setHintActive(true);
    setHintsUsed((h) => h + 1);
  };

  const handleRevealAndSkip = () => {
    if (status === 'correct') return;
    soundEngine.playClick();
    setSelectedId(target.numericId);
    setClickedCountry({ name: target.name, iso2: target.iso2 });
    setStatus('correct');
    setCombo(0);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= questions.length) {
      onComplete({
        mode: 'find-country',
        score,
        correctCount,
        totalQuestions: questions.length,
        maxCombo,
        hintsUsed,
        discoveredIds,
        categoryResults: {
          countries: { answered: questions.length, correct: correctCount },
        },
      });
      return;
    }
    setIndex((i) => i + 1);
    setSelectedId(null);
    setClickedCountry(null);
    setStatus('idle');
    setAttempts(0);
    setHintActive(false);
  };

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Top Question & Metrics Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 px-5 py-3.5 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 shrink-0">
            <Compass className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-cyan-300">
              {index + 1} / {questions.length}-savol · Dunyo xaritasi sinovi
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              Xaritadan <span className="text-amber-300">{target.name}</span> davlatini toping!
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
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
            onClick={handleUseHint}
            disabled={hintActive || status === 'correct'}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition cursor-pointer whitespace-nowrap ${
              hintActive
                ? 'bg-amber-400/20 border border-amber-400/40 text-amber-200 cursor-default'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 disabled:opacity-40'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            {hintActive ? `${targetContinentUz} · ${target.capital}` : 'Yordam'}
          </button>
        </div>
      </div>

      {/* Interactive World Map Stage */}
      <div className="relative flex-1 min-h-[380px] lg:min-h-[480px]">
        <WorldMap2D
          targetCountry={target}
          selectedCountryId={selectedId}
          selectionStatus={status}
          hintActive={hintActive}
          onSelectCountry={handleMapSelect}
        />

        {/* Selection feedback overlay card */}
        {status !== 'idle' && clickedCountry && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className={`absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-[400px] z-30 rounded-2xl border p-4 shadow-2xl ${
              status === 'correct'
                ? 'bg-[#062925]/95 border-emerald-400/60'
                : 'bg-[#2C1018]/95 border-rose-400/60'
            }`}
          >
            {status === 'correct' ? (
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <FlagGraphic iso2={target.iso2} countryName={target.name} size="md" />
                    <div>
                      <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-300">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>To‘g‘ri joylashuv!</span>
                      </div>
                      <div className="font-display text-lg font-bold text-white">
                        {target.name}
                      </div>
                      <div className="text-xs text-emerald-100/80">
                        Poytaxti: {target.capital} · {targetContinentUz}
                      </div>
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-200">{target.fact}</p>
                <button
                  type="button"
                  onClick={handleNext}
                  className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-sm font-bold text-slate-950 transition cursor-pointer"
                >
                  {index + 1 >= questions.length ? 'Ekspeditsiyani yakunlash' : 'Keyingi davlat'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <div className="flex items-center gap-3">
                  {clickedCountry.iso2 && (
                    <FlagGraphic iso2={clickedCountry.iso2} countryName={clickedCountry.name} size="sm" />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                      <XCircle className="w-4 h-4 shrink-0" />
                      <span>Xato — yana urinib ko‘ring!</span>
                    </div>
                    <div className="text-sm font-semibold text-white truncate">
                      Siz tanlagan davlat: {clickedCountry.name}
                    </div>
                  </div>
                </div>
                {attempts >= 2 && (
                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs text-rose-200/80">
                      Maslahat: {targetContinentUz} qit’asida joylashgan
                    </span>
                    <button
                      type="button"
                      onClick={handleRevealAndSkip}
                      className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline cursor-pointer"
                    >
                      Javobni ko‘rish
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
};
