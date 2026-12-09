import React, { useMemo, useState } from 'react';
import { Crown, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { shuffleArray } from '../../utils/geography';
import { soundEngine } from '../../audio/soundEngine';

interface WorldRecordsProps {
  onFinishRound: (result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }) => void;
  onBack: () => void;
}

interface RecordQ {
  id: string;
  prompt: string;
  options: string[];
  correct: string;
  note: string;
}

const WORLD_RECORD_QUESTIONS: RecordQ[] = [
  {
    id: 'wr-1',
    prompt: 'Dengiz sathidan balandligi bo‘yicha Yer yuzidagi eng baland tog‘ cho‘qqisi qaysi?',
    options: ['Everest (Jomolungma)', 'K2 (Chogori)', 'Chimboraso', 'Akonkagua'],
    correct: 'Everest (Jomolungma)',
    note: 'Everest dengiz sathidan 8 848,86 m baland. Izoh: Yer ekvatorda qavariq bo‘lgani uchun Yer markazidan eng uzoq cho‘qqi Ekvadordagi Chimboraso sanaladi.',
  },
  {
    id: 'wr-2',
    prompt: 'Suv hajmi va chuqurligi bo‘yicha dunyodagi eng chuqur chuchuk suvli ko‘l qaysi?',
    options: ['Baykal ko‘li', 'Tanganika ko‘li', 'Yuqori ko‘l', 'Kaspiy dengizi'],
    correct: 'Baykal ko‘li',
    note: 'Baykal 1 642 m chuqurlikda joylashgan bo‘lib, Yer yuzidagi suyuq chuchuk suvning qariyb 20% ini saqlaydi (Kaspiy esa maydon bo‘yicha eng katta yopiq sho‘r ko‘l).',
  },
  {
    id: 'wr-3',
    prompt: 'Qaysi daryo yillik suv sarfi va havza maydoni bo‘yicha dunyoda mutlaq 1-o‘rinda turadi?',
    options: ['Amazonka', 'Nil', 'Yanszi', 'Kongo'],
    correct: 'Amazonka',
    note: 'Amazonka suv sarfi bo‘yicha 1-o‘rinda (soniyasiga ~209 000 m³). Uzunlik bo‘yicha an’anaviy manbalarda Nil (6 650 km) birinchi qo‘yiladi, ayrim tadqiqotlar Amazonka bosh irmoqlariga ko‘ra bahs yuritadi.',
  },
  {
    id: 'wr-4',
    prompt: 'Jahon okeanidagi eng chuqur nuqta (Challenjer tubi) qaysi botiqda joylashgan?',
    options: ['Mariana botig‘i', 'Tonga botig‘i', 'Puerto-Riko botig‘i', 'Yava botig‘i'],
    correct: 'Mariana botig‘i',
    note: 'Tinch okeanining g‘arbidagi Mariana botig‘i ~10 984 metr chuqurlikka yetadi.',
  },
  {
    id: 'wr-5',
    prompt: 'Qutblardan tashqaridagi dunyoning eng qurg‘oqchil cho‘li qaysi?',
    options: ['Atakama cho‘li', 'Sahroi Kabir', 'Gobi cho‘li', 'Qizilqum'],
    correct: 'Atakama cho‘li',
    note: 'Shimoliy Chilidagi Atakama cho‘li Gumboldt sovuq oqimi va And tog‘lari tufayli ko‘plab yillarda mutlaqo yog‘in ko‘rmaydi (Sahroi Kabir esa maydon bo‘yicha eng katta issiq cho‘l).',
  },
  {
    id: 'wr-6',
    prompt: 'Qaysi daryo dunyoda eng ko‘p — 10 ta suveren davlat hududidan oqib o‘tadi?',
    options: ['Dunay', 'Reyn', 'Mekong', 'Nil'],
    correct: 'Dunay',
    note: 'Dunay Germaniyadan Qora dengizgacha 10 ta mamlakat va 4 ta poytaxt (Vena, Bratislava, Budapesht, Belgrad) orqali oqadi.',
  },
  {
    id: 'wr-7',
    prompt: 'Quruqlikdagi dengiz sathidan eng pastda joylashgan tabiiy nuqta qayerda?',
    options: ['O‘lik dengiz sohili', 'Qoragiya botig‘i', 'O‘lim vodiysi', 'Turfon botig‘i'],
    correct: 'O‘lik dengiz sohili',
    note: 'Iordaniya va Isroil/Falastin chegarasidagi O‘lik dengiz sohili dengiz sathidan ~430 metr pastda joylashgan.',
  },
  {
    id: 'wr-8',
    prompt: 'Dunyodagi eng katta orol (materik hisoblanmaydigan) qaysi?',
    options: ['Grenlandiya', 'Yangi Gvineya', 'Borneo', 'Madagaskar'],
    correct: 'Grenlandiya',
    note: 'Grenlandiyaning maydoni 2 166 086 km² bo‘lib, geografik jihatdan Shimoliy Amerika platformasiga mansub eng yirik oroldir.',
  },
];

export const WorldRecordsGame: React.FC<WorldRecordsProps> = ({ onFinishRound, onBack }) => {
  const questions = useMemo(() => shuffleArray(WORLD_RECORD_QUESTIONS), []);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);

  const cur = questions[idx];
  const answered = picked !== null;

  const handlePick = (opt: string) => {
    if (answered) return;
    setPicked(opt);
    if (opt === cur.correct) {
      soundEngine.playCorrect();
      const nc = combo + 1;
      setCombo(nc);
      setMaxCombo((m) => Math.max(m, nc));
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 120 + nc * 15);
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
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex items-center gap-2.5">
          <Crown className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="font-display text-lg font-bold">Dunyo Rekordlari (Ilmiy izohlar bilan)</h3>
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

      <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <h4 className="font-display text-lg sm:text-xl font-bold leading-snug">{cur.prompt}</h4>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {cur.options.map((opt) => {
          const isOk = opt === cur.correct;
          const isSel = picked === opt;
          let cls = 'bg-white dark:bg-[#08203D] border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500';
          if (answered) {
            if (isOk) cls = 'bg-emerald-600/20 border-emerald-500';
            else if (isSel) cls = 'bg-rose-600/20 border-rose-500';
          }
          return (
            <button
              key={opt}
              type="button"
              disabled={answered}
              onClick={() => handlePick(opt)}
              className={`p-4 rounded-xl border text-left font-bold text-sm flex items-center justify-between cursor-pointer ${cls}`}
            >
              <span>{opt}</span>
              {answered && isOk && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
              {answered && isSel && !isOk && <XCircle className="w-4 h-4 text-rose-500" />}
            </button>
          );
        })}
      </div>

      {answered && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-[#0A2546] border border-amber-300 dark:border-amber-400/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-xs sm:text-sm text-slate-800 dark:text-slate-200 leading-relaxed">{cur.note}</p>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shrink-0 cursor-pointer"
          >
            <span>{idx + 1 >= questions.length ? 'Yakunlash' : 'Keyingi'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};
