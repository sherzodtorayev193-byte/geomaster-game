import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  HelpCircle,
  MapPin,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { soundEngine } from '../../audio/soundEngine';
import { CATEGORY_MAP, QUESTION_FORMAT_LABELS } from '../../data/categories';
import { DIFFICULTY_LEVELS } from '../../data/continents';
import { COUNTRY_BY_NUMERIC_ID } from '../../data/countries';
import { CountryData, QuestionItem } from '../../types/game';
import { shuffleArray } from '../../utils/geography';
import { FlagGraphic } from '../FlagGraphic';
import { MapDragDropSlot, MapHotspotItem, WorldMap2D } from '../WorldMap2D';
import { GeoDiagramVisual } from './GeoDiagramVisual';
import { MiniMapLocator } from './MiniMapLocator';

export interface QuestionAnswerMeta {
  isCorrect: boolean;
  usedHint: boolean;
  pointsEarned: number;
  userAnswerSummary: string;
  correctAnswerSummary: string;
}

interface InteractiveQuestionCardProps {
  question: QuestionItem;
  questionNumber: number;
  totalQuestions?: number;
  examMode?: boolean;
  deferFeedback?: boolean;
  nextLabel?: string;
  onAnswered?: (meta: QuestionAnswerMeta) => void;
  onNext: (meta?: QuestionAnswerMeta) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const PAIR_COLOR_CLASSES = [
  'border-cyan-400/70 bg-cyan-500/20 text-cyan-100',
  'border-amber-400/70 bg-amber-500/20 text-amber-100',
  'border-emerald-400/70 bg-emerald-500/20 text-emerald-100',
  'border-violet-400/70 bg-violet-500/20 text-violet-100',
];

export const InteractiveQuestionCard: React.FC<InteractiveQuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  examMode = false,
  deferFeedback = false,
  nextLabel,
  onAnswered,
  onNext,
}) => {
  const category = CATEGORY_MAP[question.categoryId];
  const diffInfo = DIFFICULTY_LEVELS[question.difficulty - 1] || DIFFICULTY_LEVELS[0];

  const [hintOpen, setHintOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [answerMeta, setAnswerMeta] = useState<QuestionAnswerMeta | null>(null);

  // Choice & True/False state
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);
  const [selectedTF, setSelectedTF] = useState<boolean | null>(null);

  // Map-select state (country polygons OR hotspot pins)
  const [selectedCountryId, setSelectedCountryId] = useState<string | null>(null);
  const [selectedHotspotId, setSelectedHotspotId] = useState<string | null>(null);
  const [mapStatus, setMapStatus] = useState<'idle' | 'correct' | 'incorrect'>('idle');
  const [mapNote, setMapNote] = useState<string | null>(null);

  // Match-capital / Match-feature state
  const [activeLeftId, setActiveLeftId] = useState<string | null>(null);
  const [pairMap, setPairMap] = useState<Record<string, string>>({}); // leftId -> rightId

  // Drag-drop-map state
  const [activeChipLabel, setActiveChipLabel] = useState<string | null>(null);
  const [slotAssignments, setSlotAssignments] = useState<Record<string, string>>({});

  // Ordering state
  const [orderList, setOrderList] = useState<
    { id: string; label: string; revealDetail: string }[]
  >([]);
  const [dragOrderIdx, setDragOrderIdx] = useState<number | null>(null);

  // Shuffled right column for matching & shuffled chips for drag-drop
  const matchRightOptions = useMemo(() => {
    if (question.payload.kind !== 'match') return [];
    return shuffleArray(
      question.payload.pairs.map((p) => ({ id: p.id, right: p.right })),
      Math.random
    );
  }, [question]);

  const dragDropChips = useMemo(() => {
    if (question.payload.kind !== 'drag-drop-map') return [];
    return shuffleArray(
      question.payload.targets.map((t) => t.label),
      Math.random
    );
  }, [question]);

  const dragDropSlots: MapDragDropSlot[] = useMemo(() => {
    if (question.payload.kind !== 'drag-drop-map') return [];
    return question.payload.targets.map((t, idx) => ({
      id: t.id,
      letter: LETTERS[idx] || String(idx + 1),
      label: t.label,
      coords: t.coords,
    }));
  }, [question]);

  // Reset internal state on question change
  useEffect(() => {
    setHintOpen(false);
    setSubmitted(false);
    setAnswerMeta(null);
    setSelectedChoiceIdx(null);
    setSelectedTF(null);
    setSelectedCountryId(null);
    setSelectedHotspotId(null);
    setMapStatus('idle');
    setMapNote(null);
    setActiveLeftId(null);
    setPairMap({});
    setActiveChipLabel(null);
    setSlotAssignments({});
    setDragOrderIdx(null);
    if (question.payload.kind === 'ordering') {
      setOrderList([...question.payload.items]);
    } else {
      setOrderList([]);
    }
  }, [question]);

  const computePoints = (isCorrect: boolean, usedHint: boolean) => {
    if (!isCorrect) return 0;
    const base = 80 + question.difficulty * 20;
    return usedHint ? Math.round(base * 0.65) : base;
  };

  const finalize = (
    isCorrect: boolean,
    userAnswerSummary: string,
    correctAnswerSummary: string
  ) => {
    if (submitted) return;
    const pts = computePoints(isCorrect, hintOpen);
    const meta: QuestionAnswerMeta = {
      isCorrect,
      usedHint: hintOpen,
      pointsEarned: pts,
      userAnswerSummary,
      correctAnswerSummary,
    };

    if (!deferFeedback) {
      if (isCorrect) {
        soundEngine.playCorrect();
      } else {
        soundEngine.playIncorrect();
      }
      setSubmitted(true);
      setAnswerMeta(meta);
      onAnswered?.(meta);
    } else {
      soundEngine.playClick();
      onAnswered?.(meta);
      onNext(meta);
    }
  };

  // Keyboard shortcuts for choice / true-false & next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (submitted && !deferFeedback && e.key === 'Enter') {
        e.preventDefault();
        soundEngine.playClick();
        onNext(answerMeta || undefined);
        return;
      }
      if (submitted) return;
      if (question.payload.kind === 'choice') {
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
        if (idx !== undefined) {
          e.preventDefault();
          const p = question.payload;
          setSelectedChoiceIdx(idx);
          finalize(
            idx === p.correctIndex,
            p.options[idx],
            p.options[p.correctIndex]
          );
        }
      } else if (question.payload.kind === 'true-false') {
        if (e.key === '1') {
          e.preventDefault();
          setSelectedTF(true);
          finalize(
            question.payload.correct === true,
            'To‘g‘ri',
            question.payload.correct ? 'To‘g‘ri' : 'Noto‘g‘ri'
          );
        } else if (e.key === '2') {
          e.preventDefault();
          setSelectedTF(false);
          finalize(
            question.payload.correct === false,
            'Noto‘g‘ri',
            question.payload.correct ? 'To‘g‘ri' : 'Noto‘g‘ri'
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleOpenHint = () => {
    if (examMode || hintOpen || submitted) return;
    soundEngine.playClick();
    setHintOpen(true);
  };

  // ==================== HANDLERS BY FORMAT ====================
  const handlePickChoice = (idx: number) => {
    if (submitted || question.payload.kind !== 'choice') return;
    setSelectedChoiceIdx(idx);
    finalize(
      idx === question.payload.correctIndex,
      question.payload.options[idx],
      question.payload.options[question.payload.correctIndex]
    );
  };

  const handlePickTrueFalse = (val: boolean) => {
    if (submitted || question.payload.kind !== 'true-false') return;
    setSelectedTF(val);
    finalize(
      val === question.payload.correct,
      val ? 'To‘g‘ri' : 'Noto‘g‘ri',
      question.payload.correct ? 'To‘g‘ri' : 'Noto‘g‘ri'
    );
  };

  const handleSelectMapCountry = (country: CountryData | null, rawName?: string) => {
    if (submitted || question.payload.kind !== 'map-select') return;
    const targetId = question.payload.targetNumericId;
    if (!targetId) return;

    if (!country) {
      soundEngine.playIncorrect();
      setMapNote(rawName ? `${rawName} — boshqa hududni tanlang` : 'Tanlangan hudud topilmadi');
      return;
    }

    setSelectedCountryId(country.numericId);
    const isCorrect = country.numericId === targetId;
    setMapStatus(isCorrect ? 'correct' : 'incorrect');
    setMapNote(country.name);
    finalize(isCorrect, country.name, question.payload.targetLabel);
  };

  const handleSelectHotspot = (item: MapHotspotItem) => {
    if (submitted || question.payload.kind !== 'map-select') return;
    setSelectedHotspotId(item.id);
    const isCorrect = item.label === question.payload.targetLabel;
    setMapStatus(isCorrect ? 'correct' : 'incorrect');
    setMapNote(item.label);
    finalize(isCorrect, item.label, question.payload.targetLabel);
  };

  const handleMatchRightClick = (rightId: string) => {
    if (submitted || question.payload.kind !== 'match' || !activeLeftId) return;
    soundEngine.playClick();
    setPairMap((prev) => {
      const next = { ...prev };
      // Clear any previous left that pointed to rightId
      for (const k of Object.keys(next)) {
        if (next[k] === rightId) delete next[k];
      }
      next[activeLeftId] = rightId;
      return next;
    });
    // Auto-select next unpaired left item for smooth speed
    const nextUnpaired = question.payload.pairs.find(
      (p) => p.id !== activeLeftId && !pairMap[p.id]
    );
    setActiveLeftId(nextUnpaired ? nextUnpaired.id : null);
  };

  const handleSubmitMatch = () => {
    if (submitted || question.payload.kind !== 'match') return;
    const pairs = question.payload.pairs;
    if (Object.keys(pairMap).length < pairs.length) return;
    const correctCount = pairs.filter((p) => pairMap[p.id] === p.id).length;
    const isAllCorrect = correctCount === pairs.length;
    finalize(
      isAllCorrect,
      `${correctCount}/${pairs.length} moslik to‘g‘ri`,
      pairs.map((p) => `${p.left} → ${p.right}`).join(' · ')
    );
  };

  const handleDropLabelOnSlot = (slotId: string, draggedLabel?: string) => {
    if (submitted || question.payload.kind !== 'drag-drop-map') return;
    const labelToPlace = draggedLabel || activeChipLabel;

    setSlotAssignments((prev) => {
      const next = { ...prev };
      if (!labelToPlace) {
        // Click an already occupied pin without active chip -> unassign back to tray
        if (next[slotId]) {
          soundEngine.playClick();
          delete next[slotId];
        }
        return next;
      }

      soundEngine.playClick();
      // Remove label from any prior slot
      for (const key of Object.keys(next)) {
        if (next[key] === labelToPlace) delete next[key];
      }
      next[slotId] = labelToPlace;
      return next;
    });

    if (labelToPlace) {
      setActiveChipLabel(null);
    }
  };

  const handleSubmitDragDrop = () => {
    if (submitted || question.payload.kind !== 'drag-drop-map') return;
    const targets = question.payload.targets;
    if (Object.keys(slotAssignments).length < targets.length) return;
    const rightCount = targets.filter((t) => slotAssignments[t.id] === t.label).length;
    finalize(
      rightCount === targets.length,
      `${rightCount}/${targets.length} nuqta to‘g‘ri`,
      targets.map((t, i) => `${LETTERS[i]}: ${t.label}`).join(' · ')
    );
  };

  const moveOrderItem = (idx: number, delta: -1 | 1) => {
    if (submitted) return;
    const targetIdx = idx + delta;
    if (targetIdx < 0 || targetIdx >= orderList.length) return;
    soundEngine.playClick();
    setOrderList((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(idx, 1);
      copy.splice(targetIdx, 0, moved);
      return copy;
    });
  };

  const handleSubmitOrdering = () => {
    if (submitted || question.payload.kind !== 'ordering') return;
    const correctIds = question.payload.correctOrderIds;
    const isExact = orderList.every((item, idx) => item.id === correctIds[idx]);
    const idToLabel = Object.fromEntries(
      question.payload.items.map((x) => [x.id, x.label])
    );
    finalize(
      isExact,
      orderList.map((i) => i.label).join(' → '),
      correctIds.map((id) => idToLabel[id]).join(' → ')
    );
  };

  // Determine target country if map-select uses country polygons
  const targetMapCountry = useMemo(() => {
    if (
      question.payload.kind === 'map-select' &&
      question.payload.targetNumericId
    ) {
      return COUNTRY_BY_NUMERIC_ID[question.payload.targetNumericId];
    }
    return undefined;
  }, [question]);

  const placedLabelsSet = useMemo(
    () => new Set(Object.values(slotAssignments)),
    [slotAssignments]
  );

  return (
    <div className="space-y-4">
      {/* Metadata Header (Zero-pill clean editorial typography) */}
      <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-4 sm:p-5 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-cyan-400/15">
          <div className="text-xs font-medium text-cyan-200/90 flex flex-wrap items-center gap-2">
            <span className="font-mono-num font-bold text-white">
              {questionNumber}
              {totalQuestions ? `/${totalQuestions}` : ''}
            </span>
            <span className="text-slate-500">·</span>
            <span className="font-semibold text-cyan-300">{category.shortName}</span>
            <span className="text-slate-500">·</span>
            <span className="text-slate-300">{QUESTION_FORMAT_LABELS[question.format]}</span>
            <span className="text-slate-500">·</span>
            <span className="text-amber-300">{diffInfo.name}</span>
          </div>

          {!examMode && question.hint && !submitted && (
            <button
              type="button"
              onClick={handleOpenHint}
              disabled={hintOpen}
              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/15 border border-amber-400/40 px-3 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-50 transition cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              {hintOpen ? 'Yordam ochildi' : 'Yordam'}
            </button>
          )}
        </div>

        {/* Prompt */}
        <h2 className="mt-3.5 font-display text-lg sm:text-2xl font-extrabold text-white leading-snug">
          {question.prompt}
        </h2>

        {hintOpen && question.hint && !submitted && (
          <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-400/35 px-3.5 py-2.5 text-xs sm:text-sm text-amber-100">
            <span className="font-bold text-amber-300">Maslahat: </span>
            {question.hint}
          </div>
        )}
      </div>

      {/* Interactive Format Body */}
      {question.payload.kind === 'choice' && (
        <div className="space-y-4">
          {/* Flag or Diagram visual if applicable */}
          {question.payload.flagIso2 && (
            <div className="rounded-2xl bg-[#071D37] border border-cyan-400/20 p-5 flex items-center justify-center">
              <FlagGraphic
                iso2={question.payload.flagIso2}
                countryName="Noma’lum davlat bayrog‘i"
                size="xl"
              />
            </div>
          )}

          {(question.payload.diagramId || question.diagramId) && (
            <GeoDiagramVisual
              diagramId={question.payload.diagramId || question.diagramId!}
              revealAnswer={submitted}
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(() => {
              const choicePayload = question.payload;
              return choicePayload.options.map((opt, idx) => {
                const isSelected = selectedChoiceIdx === idx;
                const isCorrectOpt = idx === choicePayload.correctIndex;
                let cardCls =
                  'bg-[#0A203C] border-cyan-400/25 hover:border-cyan-300 hover:bg-[#102E53] text-slate-100';

              if (submitted) {
                if (isCorrectOpt) {
                  cardCls = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
                } else if (isSelected) {
                  cardCls = 'bg-rose-500/20 border-rose-400 text-rose-100';
                } else {
                  cardCls = 'bg-[#081A32]/70 border-slate-700/60 text-slate-400';
                }
              }

              return (
                <button
                  key={`${question.id}-opt-${idx}`}
                  type="button"
                  disabled={submitted}
                  onClick={() => handlePickChoice(idx)}
                  className={`flex items-center gap-3.5 rounded-xl border p-3.5 sm:p-4 text-left transition min-h-[56px] ${cardCls} ${
                    submitted ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#05152A] border border-cyan-400/30 font-mono-num text-sm font-bold text-cyan-200">
                    {LETTERS[idx]}
                  </span>
                  <span className="font-medium text-sm sm:text-base leading-snug">
                    {opt}
                  </span>
                  </button>
                );
              });
            })()}
          </div>
        </div>
      )}

      {question.payload.kind === 'true-false' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[true, false].map((val, idx) => {
            const isSelected = selectedTF === val;
            const isCorrectVal = question.payload.kind === 'true-false' && question.payload.correct === val;
            let cls =
              'bg-[#0A203C] border-cyan-400/25 hover:border-cyan-300 hover:bg-[#102E53] text-white';
            if (submitted) {
              if (isCorrectVal) {
                cls = 'bg-emerald-500/20 border-emerald-400 text-emerald-100';
              } else if (isSelected) {
                cls = 'bg-rose-500/20 border-rose-400 text-rose-100';
              } else {
                cls = 'bg-[#081A32]/70 border-slate-700/60 text-slate-400';
              }
            }
            return (
              <button
                key={String(val)}
                type="button"
                disabled={submitted}
                onClick={() => handlePickTrueFalse(val)}
                className={`flex items-center justify-center gap-3 rounded-2xl border p-5 font-display text-lg font-bold transition min-h-[72px] ${cls} ${
                  submitted ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                {val ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-300" />
                ) : (
                  <XCircle className="w-6 h-6 text-rose-300" />
                )}
                <span>{val ? 'To‘g‘ri' : 'Noto‘g‘ri'}</span>
                <span className="font-mono-num text-xs text-slate-400 ml-1">
                  [{idx + 1}]
                </span>
              </button>
            );
          })}
        </div>
      )}

      {question.payload.kind === 'map-select' && (
        <div className="space-y-2.5">
          <div className="h-[340px] sm:h-[420px]">
            <WorldMap2D
              targetCountry={targetMapCountry}
              selectedCountryId={selectedCountryId}
              selectionStatus={mapStatus}
              hintActive={hintOpen}
              onSelectCountry={
                question.payload.targetNumericId ? handleSelectMapCountry : undefined
              }
              hotspotPool={question.payload.hotspotPool}
              targetHotspotCoords={question.payload.targetPoint?.coords}
              selectedHotspotId={selectedHotspotId}
              correctHotspotLabel={
                submitted ? question.payload.targetLabel : null
              }
              onSelectHotspot={handleSelectHotspot}
              hintFocusCoords={
                question.payload.targetPoint?.coords ||
                targetMapCountry?.coords ||
                question.coords
              }
            />
          </div>
          {mapNote && !submitted && (
            <div className="text-xs text-amber-200 px-1">{mapNote}</div>
          )}
        </div>
      )}

      {question.payload.kind === 'match' && (
        <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-200">
            <span>
              Chap ustundan elementni tanlang, so‘ng o‘ng ustundan unga mos juftini bosing.
            </span>
            {!submitted && Object.keys(pairMap).length > 0 && (
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setPairMap({});
                  setActiveLeftId(null);
                }}
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Tozalash
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left Column */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                {question.payload.leftHeader}
              </div>
              {question.payload.pairs.map((p, idx) => {
                const pairedRightId = pairMap[p.id];
                const isActive = activeLeftId === p.id;
                const isPairRight = submitted && pairedRightId === p.id;
                let cls = 'bg-[#07192F] border-cyan-400/25 text-slate-100';
                if (submitted) {
                  cls = isPairRight
                    ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                    : 'bg-rose-500/20 border-rose-400 text-rose-100';
                } else if (isActive) {
                  cls = 'bg-cyan-500/25 border-cyan-300 text-white ring-2 ring-cyan-400/40';
                } else if (pairedRightId) {
                  cls = PAIR_COLOR_CLASSES[idx % PAIR_COLOR_CLASSES.length];
                }

                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={submitted}
                    onClick={() => {
                      soundEngine.playClick();
                      if (pairedRightId && activeLeftId !== p.id) {
                        setActiveLeftId(p.id);
                      } else {
                        setActiveLeftId(isActive ? null : p.id);
                      }
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-left transition min-h-[48px] ${cls} ${
                      submitted ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-[#041122] shrink-0">
                        {idx + 1}
                      </span>
                      {p.leftIso2 && (
                        <FlagGraphic iso2={p.leftIso2} countryName={p.left} size="xs" />
                      )}
                      <span className="text-sm font-semibold truncate">{p.left}</span>
                    </div>
                    {pairedRightId && (
                      <span className="text-[11px] font-mono-num font-bold shrink-0">
                        {submitted
                          ? isPairRight
                            ? '✓'
                            : `→ ${p.right}`
                          : 'Ulandi'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Column */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                {question.payload.rightHeader}
              </div>
              {(() => {
                const matchPayload = question.payload;
                return matchRightOptions.map((opt) => {
                  const matchedLeftIdx = matchPayload.pairs.findIndex(
                    (p) => pairMap[p.id] === opt.id
                  );
                  const isPaired = matchedLeftIdx !== -1;
                  let cls =
                    'bg-[#07192F] border-cyan-400/25 text-slate-200 hover:border-amber-300';

                  if (submitted) {
                    const matchedLeft = matchPayload.pairs[matchedLeftIdx];
                    const ok = matchedLeft && matchedLeft.id === opt.id;
                    cls = ok
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-rose-500/15 border-rose-400/60 text-rose-100';
                } else if (isPaired) {
                  cls = PAIR_COLOR_CLASSES[matchedLeftIdx % PAIR_COLOR_CLASSES.length];
                } else if (activeLeftId) {
                  cls =
                    'bg-[#09213E] border-amber-400/50 text-white hover:bg-amber-500/15';
                }

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={submitted || !activeLeftId}
                    onClick={() => handleMatchRightClick(opt.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left transition min-h-[48px] ${cls} ${
                      submitted || !activeLeftId ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="text-sm font-medium">{opt.right}</span>
                    {isPaired && (
                      <span className="font-mono-num text-xs font-bold px-2 py-0.5 rounded bg-[#041122] shrink-0">
                        {matchedLeftIdx + 1}
                      </span>
                    )}
                  </button>
                  );
                });
              })()}
            </div>
          </div>

          {!submitted && (
            <div className="flex justify-end">
              <button
                type="button"
                disabled={
                  Object.keys(pairMap).length < question.payload.pairs.length
                }
                onClick={handleSubmitMatch}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 disabled:opacity-40 transition cursor-pointer"
              >
                Moslikni tekshirish ({Object.keys(pairMap).length}/
                {question.payload.pairs.length})
              </button>
            </div>
          )}
        </div>
      )}

      {question.payload.kind === 'drag-drop-map' && (
        <div className="space-y-3">
          {/* Draggable / Tappable Label Chips Tray */}
          <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-cyan-200">
              <span>
                Yorliqni xaritadagi A–D nuqtalariga sudrab qo‘ying yoki yorliqni bosib so‘ng nuqtani tanlang:
              </span>
              {!submitted && Object.keys(slotAssignments).length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playClick();
                    setSlotAssignments({});
                    setActiveChipLabel(null);
                  }}
                  className="inline-flex items-center gap-1 text-slate-300 hover:text-white cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Qayta joylash
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {dragDropChips.map((chip) => {
                const used = placedLabelsSet.has(chip);
                const active = activeChipLabel === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    draggable={!submitted && !used}
                    disabled={submitted || used}
                    onDragStart={(e) => {
                      e.dataTransfer.setData('text/plain', chip);
                      setActiveChipLabel(chip);
                    }}
                    onClick={() => {
                      soundEngine.playClick();
                      setActiveChipLabel(active ? null : chip);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition min-h-[42px] ${
                      used
                        ? 'bg-[#061527] border-slate-800 text-slate-500 opacity-55 cursor-default'
                        : active
                          ? 'bg-amber-400/25 border-amber-300 text-amber-100 ring-2 ring-amber-400/40 cursor-pointer'
                          : 'bg-[#071A31] border-cyan-400/35 text-white hover:border-cyan-300 cursor-grab active:cursor-grabbing'
                    }`}
                  >
                    <MapPin className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                    <span>{chip}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="h-[340px] sm:h-[400px]">
            <WorldMap2D
              hintActive={hintOpen}
              dragDropTargets={dragDropSlots}
              dragDropAssignments={slotAssignments}
              dragDropRevealed={submitted}
              onDropLabelOnSlot={handleDropLabelOnSlot}
              hintFocusCoords={dragDropSlots[0]?.coords}
            />
          </div>

          {!submitted && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Joylashtirildi: {Object.keys(slotAssignments).length}/{dragDropSlots.length}
              </span>
              <button
                type="button"
                disabled={Object.keys(slotAssignments).length < dragDropSlots.length}
                onClick={handleSubmitDragDrop}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 disabled:opacity-40 transition cursor-pointer"
              >
                Joylashtirishni tekshirish
              </button>
            </div>
          )}
        </div>
      )}

      {question.payload.kind === 'ordering' && (
        <div className="rounded-2xl bg-[#0B223E]/95 border border-cyan-400/25 p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold text-amber-300">
            <span>Tartib: {question.payload.directionLabel}</span>
            <span className="text-slate-300 font-normal">
              Sudrang yoki ↑ ↓ tugmalari bilan joylashtiring
            </span>
          </div>

          <div className="space-y-2">
            {orderList.map((item, idx) => {
              const correctIds =
                question.payload.kind === 'ordering'
                  ? question.payload.correctOrderIds
                  : [];
              const isPosCorrect = submitted && correctIds[idx] === item.id;
              let cls = 'bg-[#07192F] border-cyan-400/25 text-white';
              if (submitted) {
                cls = isPosCorrect
                  ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                  : 'bg-rose-500/20 border-rose-400 text-rose-100';
              }

              return (
                <div
                  key={item.id}
                  draggable={!submitted}
                  onDragStart={() => setDragOrderIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (
                      submitted ||
                      dragOrderIdx === null ||
                      dragOrderIdx === idx
                    )
                      return;
                    soundEngine.playClick();
                    setOrderList((prev) => {
                      const copy = [...prev];
                      const [moved] = copy.splice(dragOrderIdx, 1);
                      copy.splice(idx, 0, moved);
                      return copy;
                    });
                    setDragOrderIdx(null);
                  }}
                  className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition ${cls}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {!submitted && (
                      <GripVertical className="w-4 h-4 text-slate-400 shrink-0 cursor-grab" />
                    )}
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#041122] font-mono-num text-xs font-bold text-cyan-200">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold truncate">{item.label}</div>
                      {submitted && (
                        <div className="text-xs text-cyan-200">{item.revealDetail}</div>
                      )}
                    </div>
                  </div>

                  {!submitted && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveOrderItem(idx, -1)}
                        aria-label="Yuqoriga ko‘tarish"
                        className="p-2 rounded-lg bg-[#05152A] border border-cyan-400/25 text-cyan-200 hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === orderList.length - 1}
                        onClick={() => moveOrderItem(idx, 1)}
                        aria-label="Pastga tushirish"
                        className="p-2 rounded-lg bg-[#05152A] border border-cyan-400/25 text-cyan-200 hover:text-white disabled:opacity-30 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!submitted && (
            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={handleSubmitOrdering}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 transition cursor-pointer"
              >
                Tartibni tekshirish
              </button>
            </div>
          )}
        </div>
      )}

      {/* Rich Educational Feedback Panel (hidden in deferred Exam Mode) */}
      {submitted && answerMeta && !deferFeedback && (
        <div
          className={`rounded-2xl border p-4 sm:p-5 shadow-2xl space-y-4 ${
            answerMeta.isCorrect
              ? 'bg-emerald-950/55 border-emerald-400/50'
              : 'bg-rose-950/55 border-rose-400/50'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {answerMeta.isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-300 shrink-0" />
              ) : (
                <XCircle className="w-6 h-6 text-rose-300 shrink-0" />
              )}
              <div>
                <div className="font-display text-base sm:text-lg font-extrabold text-white">
                  {answerMeta.isCorrect ? 'Barakalla! To‘g‘ri javob' : 'Noto‘g‘ri javob'}
                </div>
                <div className="text-xs sm:text-sm text-cyan-200">
                  To‘g‘ri javob:{' '}
                  <span className="font-bold text-white">
                    {answerMeta.correctAnswerSummary}
                  </span>
                </div>
              </div>
            </div>

            <div className="font-mono-num text-sm sm:text-base font-extrabold text-amber-300">
              +{answerMeta.pointsEarned} ball
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
            <div
              className={`space-y-2.5 text-xs sm:text-sm leading-relaxed ${
                question.coords || question.countryIso2
                  ? 'md:col-span-8'
                  : 'md:col-span-12'
              }`}
            >
              <div className="text-slate-100">
                <span className="font-bold text-cyan-300">Izoh: </span>
                {question.explanation}
              </div>
              <div className="rounded-xl bg-[#06182F]/85 border border-cyan-400/20 px-3.5 py-2.5 text-slate-200 flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-amber-200">Geografik fakt: </span>
                  {question.fact}
                </div>
              </div>
              {question.dataSource && (
                <div className="text-[11px] font-medium text-cyan-300/80">
                  Ma’lumot manbasi: {question.dataSource}
                </div>
              )}
            </div>

            {(question.coords || question.countryIso2) && (
              <div className="md:col-span-4 space-y-2">
                {question.countryIso2 && question.format !== 'flag-identify' && (
                  <div className="flex items-center gap-2.5 rounded-xl bg-[#06182F]/85 border border-cyan-400/20 p-2.5">
                    <FlagGraphic
                      iso2={question.countryIso2}
                      countryName={answerMeta.correctAnswerSummary}
                      size="sm"
                    />
                    <span className="text-xs font-semibold text-slate-200 truncate">
                      {answerMeta.correctAnswerSummary}
                    </span>
                  </div>
                )}
                {question.coords && question.format !== 'map-select' && question.format !== 'drag-drop-map' && (
                  <MiniMapLocator
                    coords={question.coords}
                    label={answerMeta.correctAnswerSummary.slice(0, 26)}
                  />
                )}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                soundEngine.playClick();
                onNext(answerMeta);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 hover:brightness-110 transition cursor-pointer"
            >
              <span>{nextLabel || 'Keyingi savol'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
