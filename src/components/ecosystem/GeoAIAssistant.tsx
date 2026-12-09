import React, { useState } from 'react';
import { Bot, Send, Sparkles, AlertCircle, Globe2 } from 'lucide-react';
import { COUNTRIES } from '../../data/countries';
import { AppLanguage, t } from '../../i18n/translations';

interface GeoAIAssistantProps {
  lang: AppLanguage;
}

interface ChatMsg {
  role: 'user' | 'model';
  text: string;
}

const QUICK_PROMPTS: Record<AppLanguage, string[]> = {
  uz: [
    'Nima uchun O‘zbekiston qo‘shni dengizlarga bevosita chiqa olmaydi?',
    'Tinch okeani olov halqasida nega zilzilalar ko‘p sodir bo‘ladi?',
    'Merkator proyeksiyasida Grenlandiya nega Afrikadan kattaroq ko‘rinadi?',
    'Amudaryo va Sirdaryo suv resurslarining Markaziy Osiyo uchun ahamiyati qanday?',
  ],
  en: [
    'Why does Greenland appear larger than Africa on a Mercator map?',
    'Explain how monsoon winds shape South Asian agriculture.',
    'Why is Uzbekistan a doubly landlocked country?',
    'Compare the climate of Atacama Desert and Amazon Basin.',
  ],
  ru: [
    'Почему Гренландия на карте Меркатора кажется больше Африки?',
    'Как муссоны влияют на климат Южной и Восточной Азии?',
    'Почему Узбекистан относится к странам с двойным выходом к суше?',
    'В чём разница между реками Нил и Амазонка?',
  ],
};

export const GeoAIAssistant: React.FC<GeoAIAssistantProps> = ({ lang }) => {
  const tr = t(lang);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const [contextCountry, setContextCountry] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const sendPrompt = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;

    const nextHistory = [...messages, { role: 'user' as const, text: clean }];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);
    setErrorMsg(null);

    try {
      const resp = await fetch('/api/ai/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          language: lang,
          contextCountry: contextCountry || undefined,
          history: nextHistory.slice(-6),
        }),
      });
      const data = (await resp.json()) as { answer?: string; error?: string; message?: string };
      if (!resp.ok || !data.answer) {
        setErrorMsg(
          data.message || 'AI xizmati hozircha sozlanmagan yoki vaqtincha javob bermadi.'
        );
        return;
      }
      setMessages((prev) => [...prev, { role: 'model', text: data.answer! }]);
    } catch {
      setErrorMsg('Server bilan bog‘lanishda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-cyan-400/15">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-cyan-600 text-white flex items-center justify-center">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display text-base sm:text-lg font-bold">{tr.aiAssistantTitle}</h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              Geografik tahlil, manbali faktlar va olimpiada tayyorgarligi bo‘yicha mentor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Globe2 className="w-4 h-4 text-slate-400" />
          <select
            value={contextCountry}
            onChange={(e) => setContextCountry(e.target.value)}
            className="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold"
          >
            <option value="">Umumiy jahon geografiyasi</option>
            {COUNTRIES.slice(0, 60).map((c) => (
              <option key={c.numericId} value={`${c.name} (${c.capital})`}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS[lang].map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => sendPrompt(qp)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-cyan-50 dark:bg-[#0A2546] hover:bg-cyan-100 dark:hover:bg-[#0F3159] border border-cyan-200 dark:border-cyan-400/25 text-[11px] font-semibold text-cyan-900 dark:text-cyan-100 cursor-pointer"
          >
            <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
            <span>{qp}</span>
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="min-h-[260px] max-h-[420px] overflow-y-auto space-y-3 p-3 rounded-xl bg-slate-50 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/15">
        {messages.length === 0 && (
          <div className="py-12 text-center text-xs text-slate-500 dark:text-slate-400">
            Istalgan geografik savolni yozing yoki yuqoridagi tayyor mavzulardan birini tanlang.
          </div>
        )}
        {messages.map((m, i) => (
          <div
            key={i}
            className={`p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
              m.role === 'user'
                ? 'ml-auto max-w-[85%] bg-cyan-600 text-white font-medium'
                : 'mr-auto max-w-[92%] bg-white dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20 text-slate-800 dark:text-slate-100'
            }`}
          >
            {m.text}
          </div>
        ))}
        {loading && (
          <div className="mr-auto px-3.5 py-2 rounded-xl bg-white dark:bg-[#0A2546] text-xs font-semibold text-cyan-600 dark:text-cyan-300">
            Tahlil qilinmoqda...
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-400/35 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="flex items-center gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Geografiya bo‘yicha savolingizni yozing..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-sm outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-45 text-white text-xs font-bold cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Yuborish</span>
        </button>
      </form>
    </div>
  );
};
