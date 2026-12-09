import React, { useState } from 'react';
import { Sparkles, Check, AlertCircle, Save, Play } from 'lucide-react';
import { CATEGORIES } from '../../data/categories';
import { publishCustomQuestion, UserProfile } from '../../services/firebaseClient';
import { AppLanguage, t } from '../../i18n/translations';

interface DraftQuestion {
  categoryId: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  hint: string;
  explanation: string;
  fact: string;
  dataSource?: string;
}

interface GeoQuestionGeneratorProps {
  lang: AppLanguage;
  profile: UserProfile | null;
}

export const GeoQuestionGenerator: React.FC<GeoQuestionGeneratorProps> = ({ lang, profile }) => {
  const tr = t(lang);
  const [topic, setTopic] = useState('Markaziy Osiyo daryolari va tog‘lari');
  const [difficulty, setDifficulty] = useState(2);
  const [count, setCount] = useState<5 | 10 | 15 | 20 | 30 | 50>(5);
  const [genLang, setGenLang] = useState<AppLanguage>(lang);
  const [drafts, setDrafts] = useState<DraftQuestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [publishedIds, setPublishedIds] = useState<Record<number, boolean>>({});
  const [practiceIdx, setPracticeIdx] = useState<number | null>(null);
  const [practicePick, setPracticePick] = useState<number | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || loading) return;
    setLoading(true);
    setErrorMsg(null);
    setPublishedIds({});
    try {
      const resp = await fetch('/api/ai/generate-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: topic.trim(),
          difficulty,
          count,
          language: genLang,
        }),
      });
      const data = (await resp.json()) as {
        questions?: DraftQuestion[];
        message?: string;
      };
      if (!resp.ok || !Array.isArray(data.questions)) {
        setErrorMsg(data.message || 'Savol generatsiya qilishda xatolik yuz berdi.');
        return;
      }
      setDrafts(data.questions);
    } catch {
      setErrorMsg('Server bilan aloqa o‘rnatilmadi.');
    } finally {
      setLoading(false);
    }
  };

  const updateDraft = (index: number, patch: Partial<DraftQuestion>) => {
    setDrafts((prev) => prev.map((q, i) => (i === index ? { ...q, ...patch } : q)));
  };

  const handlePublish = async (index: number) => {
    if (!profile) {
      setErrorMsg('Savollarni bazaga saqlash uchun Google hisobingiz bilan kiring.');
      return;
    }
    const q = drafts[index];
    await publishCustomQuestion({
      authorId: profile.uid,
      authorName: profile.displayName,
      categoryId: q.categoryId || 'countries',
      difficulty,
      prompt: q.prompt,
      options: q.options,
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      fact: q.fact,
      language: genLang,
      status: 'approved',
    });
    setPublishedIds((prev) => ({ ...prev, [index]: true }));
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm space-y-4">
      <div>
        <h3 className="font-display text-base sm:text-lg font-bold">{tr.aiGeneratorTitle}</h3>
        <p className="text-xs text-slate-500 dark:text-cyan-200/75">
          5 dan 50 tagacha geografik test savollarini yarating, tahrirlang va sinf yoki platformaga nashr qiling
        </p>
      </div>

      <form onSubmit={handleGenerate} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Mavzu (masalan: Janubiy Amerika daryolari)"
          className="sm:col-span-5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs sm:text-sm outline-none"
        />

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(Number(e.target.value))}
          className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-semibold"
        >
          <option value={1}>1 — Boshlang‘ich</option>
          <option value={2}>2 — O‘rta</option>
          <option value={3}>3 — Yuqori</option>
          <option value={4}>4 — Ekspert</option>
          <option value={5}>5 — Olimpiada</option>
        </select>

        <select
          value={count}
          onChange={(e) => setCount(Number(e.target.value) as 5 | 10 | 15 | 20 | 30 | 50)}
          className="sm:col-span-2 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-semibold"
        >
          {[5, 10, 15, 20, 30, 50].map((n) => (
            <option key={n} value={n}>
              {n} ta savol
            </option>
          ))}
        </select>

        <select
          value={genLang}
          onChange={(e) => setGenLang(e.target.value as AppLanguage)}
          className="sm:col-span-1 px-2 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-xs font-bold uppercase"
        >
          <option value="uz">UZ</option>
          <option value="en">EN</option>
          <option value="ru">RU</option>
        </select>

        <button
          type="submit"
          disabled={loading}
          className="sm:col-span-2 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{loading ? 'Yaratilmoqda...' : 'Yaratish'}</span>
        </button>
      </form>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-400/35 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {drafts.length > 0 && practiceIdx !== null && (
        <div className="p-4 rounded-2xl bg-cyan-50 dark:bg-[#0A2546] border border-cyan-300 dark:border-cyan-400/35 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold">
              Sinov rejimi: {practiceIdx + 1} / {drafts.length}
            </span>
            <button
              type="button"
              onClick={() => {
                setPracticeIdx(null);
                setPracticePick(null);
              }}
              className="text-xs font-bold text-rose-500 cursor-pointer"
            >
              Yopish
            </button>
          </div>
          <div className="font-bold text-sm">{drafts[practiceIdx].prompt}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {drafts[practiceIdx].options.map((opt, oi) => {
              const isOk = oi === drafts[practiceIdx].correctIndex;
              let cls = 'bg-white dark:bg-[#071D38] border-slate-200 dark:border-slate-700';
              if (practicePick !== null) {
                if (isOk) cls = 'bg-emerald-600/20 border-emerald-500';
                else if (practicePick === oi) cls = 'bg-rose-600/20 border-rose-500';
              }
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => setPracticePick(oi)}
                  className={`p-3 rounded-xl border text-left text-xs font-bold cursor-pointer ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {practicePick !== null && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <span>{drafts[practiceIdx].explanation}</span>
              {practiceIdx + 1 < drafts.length && (
                <button
                  type="button"
                  onClick={() => {
                    setPracticeIdx((p) => (p ?? 0) + 1);
                    setPracticePick(null);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white font-bold shrink-0 cursor-pointer"
                >
                  Keyingi →
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Editable Generated Questions */}
      {drafts.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 dark:text-cyan-300">
              Yaratilgan va tahrirlanadigan savollar ({drafts.length} ta)
            </span>
            <button
              type="button"
              onClick={() => {
                setPracticeIdx(0);
                setPracticePick(null);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-cyan-600 text-white text-xs font-bold cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" /> Test sifatida o‘ynash
            </button>
          </div>

          <div className="space-y-3 max-h-[480px] overflow-y-auto pr-1">
            {drafts.map((q, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <select
                    value={q.categoryId}
                    onChange={(e) => updateDraft(idx, { categoryId: e.target.value })}
                    className="px-2 py-1 rounded-lg bg-white dark:bg-[#061830] border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.shortName}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    disabled={publishedIds[idx]}
                    onClick={() => handlePublish(idx)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                      publishedIds[idx]
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-300'
                        : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                    }`}
                  >
                    {publishedIds[idx] ? (
                      <>
                        <Check className="w-3 h-3" /> Bazaga saqlandi
                      </>
                    ) : (
                      <>
                        <Save className="w-3 h-3" /> Nashr qilish
                      </>
                    )}
                  </button>
                </div>

                <input
                  type="text"
                  value={q.prompt}
                  onChange={(e) => updateDraft(idx, { prompt: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg bg-white dark:bg-[#061830] border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="flex items-center gap-1.5">
                      <input
                        type="radio"
                        name={`correct-${idx}`}
                        checked={q.correctIndex === oi}
                        onChange={() => updateDraft(idx, { correctIndex: oi })}
                      />
                      <input
                        type="text"
                        value={opt}
                        onChange={(e) => {
                          const nextOpts = [...q.options];
                          nextOpts[oi] = e.target.value;
                          updateDraft(idx, { options: nextOpts });
                        }}
                        className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#061830] border border-slate-200 dark:border-slate-700 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
