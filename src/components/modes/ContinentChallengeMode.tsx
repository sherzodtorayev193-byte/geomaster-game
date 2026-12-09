import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Globe2, Lightbulb, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from '../../audio/soundEngine';
import { CONTINENTS, CONTINENT_MAP } from '../../data/continents';
import { RecordRoundInput } from '../../state/progressStore';
import { ContinentInfo, ContinentName } from '../../types/game';
import { shuffleArray } from '../../utils/geography';
import { Globe3D } from '../Globe3D';

interface ContinentChallengeModeProps {
  onComplete: (result: RecordRoundInput) => void;
}

interface ContinentQuestion {
  continent: ContinentInfo;
  kind: 'identify-highlighted' | 'click-on-globe';
}

export const ContinentChallengeMode: React.FC<ContinentChallengeModeProps> = ({
  onComplete,
}) => {
  const questions = useMemo<ContinentQuestion[]>(() => {
    const ordered = shuffleArray(CONTINENTS);
    return ordered.map((continent, idx) => ({
      continent,
      kind: idx % 2 === 0 ? 'identify-highlighted' : 'click-on-globe',
    }));
  }, []);

  const [index, setIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mastered, setMastered] = useState<ContinentName[]>([]);

  const [answeredContinent, setAnsweredContinent] = useState<ContinentName | null>(null);
  const [status, setStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [showHint, setShowHint] = useState(false);

  const current = questions[index];
  const answered = status !== 'idle';

  const handleAnswer = (chosen: ContinentName) => {
    if (answered) return;
    setAnsweredContinent(chosen);

    if (chosen === current.continent.id) {
      soundEngine.playCorrect();
      const newCombo = combo + 1;
      const earned = Math.max(60, 120 + (newCombo - 1) * 20 - (showHint ? 25 : 0));
      setScore((s) => s + earned);
      setCorrectCount((c) => c + 1);
      setCombo(newCombo);
      setMaxCombo((m) => Math.max(m, newCombo));
      setStatus('correct');
      setMastered((prev) =>
        prev.includes(current.continent.id) ? prev : [...prev, current.continent.id]
      );
    } else {
      soundEngine.playIncorrect();
      setCombo(0);
      setStatus('incorrect');
    }
  };

  const handleHint = () => {
    if (answered || showHint) return;
    soundEngine.playHint();
    setShowHint(true);
    setHintsUsed((h) => h + 1);
  };

  const handleNext = () => {
    soundEngine.playClick();
    if (index + 1 >= questions.length) {
      onComplete({
        mode: 'continent-challenge',
        score,
        correctCount,
        totalQuestions: questions.length,
        maxCombo,
        hintsUsed,
        discoveredIds: [],
        masteredContinents: mastered,
        categoryResults: {
          'continents-oceans': { answered: questions.length, correct: correctCount },
        },
      });
      return;
    }
    setIndex((i) => i + 1);
    setAnsweredContinent(null);
    setStatus('idle');
    setShowHint(false);
  };

  const globeHighlightedContinent: ContinentName | null = answered
    ? current.continent.id
    : current.kind === 'identify-highlighted'
      ? current.continent.id
      : null;

  const globeHighlightStatus: 'neutral' | 'correct' | 'incorrect' =
    status === 'correct' ? 'correct' : status === 'incorrect' ? 'incorrect' : 'neutral';

  const globeFocusCoords: [number, number] | null = answered
    ? current.continent.coords
    : current.kind === 'identify-highlighted' || showHint
      ? current.continent.coords
      : null;

  return (
    <div className="flex flex-col h-full gap-4">
      {/* Header Prompt */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 px-5 py-3.5 shadow-xl">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 shrink-0">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-xs font-medium text-cyan-300">
              {index + 1} / {questions.length}-materik · 3D Globus sayohati
            </div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
              {current.kind === 'identify-highlighted'
                ? '3D Globusda qaysi materik ajratib ko‘rsatilgan?'
                : `3D Globusni aylantiring va ${current.continent.name} materigini bosing!`}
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
            onClick={handleHint}
            disabled={answered || showHint}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 px-3.5 py-2 text-sm font-semibold text-slate-950 transition cursor-pointer whitespace-nowrap"
          >
            <Lightbulb className="w-4 h-4" />
            Yordam
          </button>
        </div>
      </div>

      {/* Main 3D Globe + Control Deck */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 flex-1 min-h-[430px]">
        {/* 3D Globe Stage */}
        <div className="lg:col-span-8 relative min-h-[340px] lg:min-h-[480px] rounded-2xl overflow-hidden bg-[#041326] border border-cyan-400/25 shadow-2xl">
          <Globe3D
            mode="continent-challenge"
            autoRotate={!answered && current.kind === 'click-on-globe' && !showHint}
            interactiveContinents={!answered && current.kind === 'click-on-globe'}
            highlightedContinent={globeHighlightedContinent}
            highlightStatus={globeHighlightStatus}
            focusCoords={globeFocusCoords}
            focusDistance={current.continent.cameraDistance}
            onSelectContinent={(cont) => {
              if (!answered && current.kind === 'click-on-globe') {
                handleAnswer(cont);
              }
            }}
          />

          <div className="pointer-events-none absolute top-3 left-3 rounded-lg bg-[#08223F]/90 border border-cyan-400/30 px-3 py-1.5 text-xs text-cyan-100">
            {current.kind === 'click-on-globe'
              ? 'Yerni aylantiring · Kerakli materik ustiga bosing'
              : 'Yerni ko‘zdan kechiring · Ajratib ko‘rsatilgan materikni tanlang'}
          </div>
        </div>

        {/* Right Side Continent Deck / Educational Card */}
        <div className="lg:col-span-4 flex flex-col gap-3 rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-4 sm:p-5 shadow-xl">
          {showHint && !answered && (
            <div className="rounded-xl bg-amber-500/15 border border-amber-400/40 p-3 text-xs text-amber-100 leading-relaxed">
              <span className="font-bold text-amber-300">Navigator maslahati: </span>
              {current.continent.landmarks[0]} · Maydoni: {current.continent.areaSqKm}
            </div>
          )}

          {!answered ? (
            <>
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Materikni tanlang
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 flex-1">
                {CONTINENTS.map((cont) => (
                  <button
                    key={cont.id}
                    type="button"
                    onClick={() => handleAnswer(cont.id)}
                    className="flex items-center justify-between rounded-xl bg-[#07182E] border border-cyan-400/25 hover:border-cyan-300 hover:bg-[#0D2B4E] px-4 py-2.5 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="w-3.5 h-3.5 rounded-sm shrink-0 border border-white/30"
                        style={{ backgroundColor: cont.color }}
                      />
                      <span className="font-semibold text-sm text-white">{cont.name}</span>
                    </div>
                    <span className="text-xs text-slate-400 font-mono-num">
                      {cont.countriesCount > 0 ? `${cont.countriesCount} davlat` : 'Muz qit’a'}
                    </span>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col justify-between h-full gap-4"
            >
              <div>
                <div
                  className={`flex items-center gap-2 text-sm font-bold ${
                    status === 'correct' ? 'text-emerald-300' : 'text-rose-300'
                  }`}
                >
                  {status === 'correct' ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <XCircle className="w-5 h-5" />
                  )}
                  <span>
                    {status === 'correct'
                      ? `To‘g‘ri! ${current.continent.name}`
                      : `Siz ${answeredContinent ? CONTINENT_MAP[answeredContinent].name : ''}ni tanladingiz. To‘g‘ri javob: ${current.continent.name}`}
                  </span>
                </div>

                <h3 className="mt-3 font-display text-2xl font-bold text-white">
                  {current.continent.name}
                </h3>

                <div className="mt-2 text-xs text-cyan-200">
                  Maydoni: {current.continent.areaSqKm} ·{' '}
                  {current.continent.countriesCount > 0
                    ? `${current.continent.countriesCount} ta davlat`
                    : 'Mustaqil davlatlar yo‘q'}
                </div>

                <p className="mt-3 text-sm text-slate-200 leading-relaxed">
                  {current.continent.keyFact}
                </p>

                <div className="mt-4 rounded-xl bg-[#07182E] border border-cyan-400/20 p-3">
                  <div className="text-xs font-semibold text-amber-300 mb-1.5">
                    Asosiy geografik obyektlar
                  </div>
                  <ul className="space-y-1 text-xs text-slate-300">
                    {current.continent.landmarks.map((lm) => (
                      <li key={lm}>· {lm}</li>
                    ))}
                  </ul>
                </div>

                {answeredContinent && answeredContinent !== current.continent.id && (
                  <div className="mt-3 text-xs text-slate-400">
                    Ma’lumot: {CONTINENT_MAP[answeredContinent].name} maydoni{' '}
                    {CONTINENT_MAP[answeredContinent].areaSqKm} ga teng.
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={handleNext}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:brightness-110 transition cursor-pointer"
              >
                {index + 1 >= questions.length ? 'Sayohatni yakunlash' : 'Keyingi materik'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};
