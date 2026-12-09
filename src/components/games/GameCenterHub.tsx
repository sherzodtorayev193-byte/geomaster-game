import React, { useState } from 'react';
import {
  Globe2,
  Landmark,
  Flag,
  Hexagon,
  Gem,
  Users,
  Compass,
  Mountain,
  Droplets,
  CloudSun,
  HelpCircle,
  Waves,
  Sun,
  Puzzle,
  Scale,
  Crown,
  ListOrdered,
  Search,
  Map,
  Swords,
  Trophy,
  BarChart3,
  Zap,
  CalendarCheck,
} from 'lucide-react';
import { UserProfile } from '../../services/firebaseClient';
import { RecordRoundInput } from '../../state/progressStore';
import { CategoryId, DifficultyTier, PlayerProgress, QuestionFormat } from '../../types/game';
import { AppLanguage, t } from '../../i18n/translations';
import { FindCountryMode } from '../modes/FindCountryMode';
import { FindCapitalMode } from '../modes/FindCapitalMode';
import { FlagQuizMode } from '../modes/FlagQuizMode';
import { ContinentChallengeMode } from '../modes/ContinentChallengeMode';
import { UniversalQuizMode } from '../modes/UniversalQuizMode';
import { CountryShapeGame } from './CountryShapeGame';
import { GeoDetectiveGame } from './GeoDetectiveGame';
import { CountryCompareBattleGame } from './CountryCompareBattleGame';
import { CoordinateMasterGame } from './CoordinateMasterGame';
import { GeoPuzzleGame } from './GeoPuzzleGame';
import { WorldRecordsGame } from './WorldRecordsGame';
import { GeoBattleRoom } from './GeoBattleRoom';
import { LeaderboardPanel } from './LeaderboardPanel';

export type HubGameId =
  | 'world-countries'
  | 'capital-master'
  | 'flag-master'
  | 'country-shape'
  | 'natural-resources'
  | 'population-challenge'
  | 'coordinate-master'
  | 'mountain-master'
  | 'river-master'
  | 'climate-master'
  | 'mystery-location'
  | 'world-oceans'
  | 'desert-master'
  | 'geo-puzzle'
  | 'compare-battle'
  | 'world-records'
  | 'geo-order'
  | 'geo-detective'
  | 'continent-missions'
  | 'geo-battle';

interface HubGameMeta {
  id: HubGameId;
  num: number;
  title: string;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  accent: string;
  categoryId?: CategoryId;
  formatFilter?: QuestionFormat;
}

const HUB_GAMES: HubGameMeta[] = [
  { id: 'world-countries', num: 1, title: 'Dunyo Davlatlari', subtitle: 'Interaktiv xaritada davlatlarni toping', badge: 'Xarita', icon: <Globe2 className="w-5 h-5" />, accent: '#10B981' },
  { id: 'capital-master', num: 2, title: 'Poytaxt Ustasi', subtitle: 'Davlat → Poytaxt va tezkor tahlil', badge: 'Test', icon: <Landmark className="w-5 h-5" />, accent: '#0EA5E9' },
  { id: 'flag-master', num: 3, title: 'Bayroq Ustasi', subtitle: '175+ milliy bayroq va o‘xshash variantlar', badge: 'Bayroqlar', icon: <Flag className="w-5 h-5" />, accent: '#F59E0B' },
  { id: 'country-shape', num: 4, title: 'Davlat Shaklini Top', subtitle: 'Nomsiz va bayroqsiz sof kontur silueti', badge: 'Siluet', icon: <Hexagon className="w-5 h-5" />, accent: '#22D3EE' },
  { id: 'natural-resources', num: 5, title: 'Tabiiy Resurslar Ustasi', subtitle: 'Neft, gaz, oltin, mis, litiy va uran konlari', badge: 'Resurs', icon: <Gem className="w-5 h-5" />, accent: '#EAB308', categoryId: 'natural-resources' },
  { id: 'population-challenge', num: 6, title: 'Aholi Sinovi', subtitle: 'Aholi soni, zichlik va megapolislar', badge: 'Demografiya', icon: <Users className="w-5 h-5" />, accent: '#A855F7', categoryId: 'area-population' },
  { id: 'coordinate-master', num: 7, title: 'Koordinata Ustasi', subtitle: 'Kenglik va uzunlik bo‘yicha shaharlarni toping', badge: 'GPS', icon: <Compass className="w-5 h-5" />, accent: '#06B6D4' },
  { id: 'mountain-master', num: 8, title: 'Tog‘lar Ustasi', subtitle: 'Everest, K2, Tyan-Shan, Pomir va And tizmalari', badge: 'Relyef', icon: <Mountain className="w-5 h-5" />, accent: '#14B8A6', categoryId: 'highest-mountains' },
  { id: 'river-master', num: 9, title: 'Daryo va Ko‘llar Ustasi', subtitle: 'Nil, Amazonka, Amudaryo, Sirdaryo va Baykal', badge: 'Gidrologiya', icon: <Droplets className="w-5 h-5" />, accent: '#38BDF8', categoryId: 'rivers-lakes' },
  { id: 'climate-master', num: 10, title: 'Iqlim va Biomlar Ustasi', subtitle: 'Iqlim zonalari, mussonlar va tabiiy zonalar', badge: 'Iqlim', icon: <CloudSun className="w-5 h-5" />, accent: '#22C55E', categoryId: 'climate-zones' },
  { id: 'mystery-location', num: 11, title: 'Sirli Maskan', subtitle: 'Sxema, relyef va tabiiy obyektlarni aniqlash', badge: 'Tasvir', icon: <HelpCircle className="w-5 h-5" />, accent: '#EC4899', formatFilter: 'image-identify' },
  { id: 'world-oceans', num: 12, title: 'Okean va Dengizlar', subtitle: '5 okean, bo‘g‘ozlar, kanallar va botiqlar', badge: 'Okean', icon: <Waves className="w-5 h-5" />, accent: '#0284C7', categoryId: 'continents-oceans' },
  { id: 'desert-master', num: 13, title: 'Cho‘l va Yassitog‘liklar', subtitle: 'Sahroi Kabir, Qizilqum, Gobi, Tibet va Atakama', badge: 'Cho‘llar', icon: <Sun className="w-5 h-5" />, accent: '#F97316', categoryId: 'deserts-plains-plateaus' },
  { id: 'geo-puzzle', num: 14, title: 'Geo Pazl', subtitle: 'Davlat konturi, nomi va poytaxtini birlashtiring', badge: 'Pazl', icon: <Puzzle className="w-5 h-5" />, accent: '#8B5CF6' },
  { id: 'compare-battle', num: 15, title: 'Taqqoslash Dueti', subtitle: 'Real statistika bo‘yicha 2 davlatni solishtiring', badge: 'Statistika', icon: <Scale className="w-5 h-5" />, accent: '#10B981' },
  { id: 'world-records', num: 16, title: 'Dunyo Rekordlari', subtitle: 'Eng baland, eng chuqur va eng uzun obyektlar', badge: 'Rekord', icon: <Crown className="w-5 h-5" />, accent: '#FBBF24' },
  { id: 'geo-order', num: 17, title: 'Geografik Tartib', subtitle: 'Davlat va obyektlarni kattaligi bo‘yicha tartiblang', badge: 'Reyting', icon: <ListOrdered className="w-5 h-5" />, accent: '#6366F1', formatFilter: 'ordering' },
  { id: 'geo-detective', num: 18, title: 'Geo Detektiv', subtitle: '5 ta bosqichli dalil orqali sirli davlatni toping', badge: 'Mantiq', icon: <Search className="w-5 h-5" />, accent: '#F59E0B' },
  { id: 'continent-missions', num: 19, title: 'Materik Missiyalari (3D)', subtitle: '3D globusda barcha 7 materik sinovlari', badge: '3D Globus', icon: <Map className="w-5 h-5" />, accent: '#34D399' },
  { id: 'geo-battle', num: 20, title: 'Geo Bellashuv (Battle)', subtitle: 'Real vaqtli onlayn xona va 2 o‘yinchi dueli', badge: 'Multiplayer', icon: <Swords className="w-5 h-5" />, accent: '#EF4444' },
];

interface GameCenterHubProps {
  lang: AppLanguage;
  difficulty: DifficultyTier;
  onChangeDifficulty: (tier: DifficultyTier) => void;
  progress: PlayerProgress;
  profile: UserProfile | null;
  onRecordRound: (res: RecordRoundInput) => void;
  onLaunchLegacyMode: (mode: 'time-attack' | 'daily-challenge' | 'olympiad' | 'exam') => void;
  onTriggerSignIn: () => void;
}

export const GameCenterHub: React.FC<GameCenterHubProps> = ({
  lang,
  difficulty,
  onChangeDifficulty,
  progress,
  profile,
  onRecordRound,
  onLaunchLegacyMode,
  onTriggerSignIn,
}) => {
  const tr = t(lang);
  const [subTab, setSubTab] = useState<'games' | 'leaderboard' | 'report'>('games');
  const [activeGame, setActiveGame] = useState<HubGameId | null>(null);

  const handleFinish = (
    modeKey: RecordRoundInput['mode'],
    result: { score: number; correctCount: number; totalQuestions: number; maxCombo: number; hintsUsed: number }
  ) => {
    onRecordRound({
      mode: modeKey,
      score: result.score,
      correctCount: result.correctCount,
      totalQuestions: result.totalQuestions,
      maxCombo: result.maxCombo,
      hintsUsed: result.hintsUsed,
      discoveredIds: [],
    });
    setActiveGame(null);
  };

  if (activeGame) {
    const meta = HUB_GAMES.find((g) => g.id === activeGame)!;

    if (activeGame === 'world-countries') {
      return (
        <FindCountryMode
          difficulty={difficulty}
          onComplete={(r) => {
            onRecordRound(r);
            setActiveGame(null);
          }}
          onExit={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'capital-master') {
      return (
        <FindCapitalMode
          difficulty={difficulty}
          onComplete={(r) => {
            onRecordRound(r);
            setActiveGame(null);
          }}
        />
      );
    }
    if (activeGame === 'flag-master') {
      return (
        <FlagQuizMode
          difficulty={difficulty}
          onComplete={(r) => {
            onRecordRound(r);
            setActiveGame(null);
          }}
        />
      );
    }
    if (activeGame === 'continent-missions') {
      return (
        <ContinentChallengeMode
          onComplete={(r) => {
            onRecordRound(r);
            setActiveGame(null);
          }}
        />
      );
    }
    if (activeGame === 'country-shape') {
      return (
        <CountryShapeGame
          difficulty={difficulty}
          onFinishRound={(r) => handleFinish('practice-category', r)}
          onBack={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'geo-detective') {
      return (
        <GeoDetectiveGame
          difficulty={difficulty}
          onFinishRound={(r) => handleFinish('practice-category', r)}
          onBack={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'compare-battle') {
      return (
        <CountryCompareBattleGame
          difficulty={difficulty}
          onFinishRound={(r) => handleFinish('practice-category', r)}
          onBack={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'coordinate-master') {
      return (
        <CoordinateMasterGame
          difficulty={difficulty}
          onFinishRound={(r) => handleFinish('practice-category', r)}
          onBack={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'geo-puzzle') {
      return (
        <GeoPuzzleGame
          difficulty={difficulty}
          onFinishRound={(r) => handleFinish('practice-category', r)}
          onBack={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'world-records') {
      return (
        <WorldRecordsGame
          onFinishRound={(r) => handleFinish('practice-category', r)}
          onBack={() => setActiveGame(null)}
        />
      );
    }
    if (activeGame === 'geo-battle') {
      return (
        <GeoBattleRoom
          profile={profile}
          onTriggerSignIn={onTriggerSignIn}
          onBack={() => setActiveGame(null)}
        />
      );
    }

    // Category/Format-backed games via UniversalQuizMode
    return (
      <div className="space-y-3">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setActiveGame(null)}
            className="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
          >
            O‘yin markaziga qaytish
          </button>
        </div>
        <UniversalQuizMode
          variant={meta.categoryId ? 'practice-category' : 'random-mode'}
          difficulty={difficulty}
          categoryId={meta.categoryId}
          formatFilter={meta.formatFilter || 'all'}
          onComplete={(r) => {
            onRecordRound(r);
            setActiveGame(null);
          }}
        />
      </div>
    );
  }

  const diffLevels: { tier: DifficultyTier; label: string }[] = [
    { tier: 1, label: 'Boshlang‘ich' },
    { tier: 2, label: 'O‘rta' },
    { tier: 3, label: 'Yuqori' },
    { tier: 4, label: 'Ekspert' },
  ];

  const accuracyPct =
    progress.totalQuestionsAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalQuestionsAnswered) * 100)
      : 0;

  return (
    <div className="space-y-4">
      {/* Header & Tabs */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold">{tr.gameCenterTitle}</h2>
          <p className="text-xs text-slate-600 dark:text-cyan-200/75">{tr.gameCenterSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <TabPill active={subTab === 'games'} onClick={() => setSubTab('games')} label="20 ta o‘yin" />
          <TabPill
            active={subTab === 'leaderboard'}
            onClick={() => setSubTab('leaderboard')}
            icon={<Trophy className="w-3.5 h-3.5" />}
            label="TOP-100 Reyting"
          />
          <TabPill
            active={subTab === 'report'}
            onClick={() => setSubTab('report')}
            icon={<BarChart3 className="w-3.5 h-3.5" />}
            label="O‘quv hisoboti"
          />
        </div>
      </div>

      {subTab === 'games' && (
        <>
          {/* Difficulty & Special Timed Modes */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 dark:text-cyan-300 mr-1">
                Qiyinlik darajasi:
              </span>
              {diffLevels.map((d) => (
                <button
                  key={d.tier}
                  type="button"
                  onClick={() => onChangeDifficulty(d.tier)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                    difficulty === d.tier
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onLaunchLegacyMode('daily-challenge')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/30 text-xs font-bold cursor-pointer"
              >
                <CalendarCheck className="w-3.5 h-3.5" /> Kunlik sinov
              </button>
              <button
                type="button"
                onClick={() => onLaunchLegacyMode('time-attack')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30 text-xs font-bold cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5" /> 60s Tezkor sinov
              </button>
              <button
                type="button"
                onClick={() => onLaunchLegacyMode('olympiad')}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-violet-500/15 text-violet-600 dark:text-violet-300 border border-violet-500/30 text-xs font-bold cursor-pointer"
              >
                <Crown className="w-3.5 h-3.5" /> Olimpiada
              </button>
            </div>
          </div>

          {/* 20 Playable Game Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {HUB_GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveGame(g.id)}
                className="group text-left p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/20 hover:border-cyan-500 dark:hover:border-amber-400 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-md"
                    style={{ backgroundColor: g.accent }}
                  >
                    {g.icon}
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-cyan-200">
                    #{g.num} · {g.badge}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-sm sm:text-base font-bold group-hover:text-cyan-600 dark:group-hover:text-amber-300 transition-colors">
                    {g.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300/80 line-clamp-2">
                    {g.subtitle}
                  </p>
                </div>

                <div className="text-[11px] font-bold text-cyan-600 dark:text-cyan-300">
                  O‘ynash →
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      {subTab === 'leaderboard' && <LeaderboardPanel lang={lang} userXp={progress.totalPoints} />}

      {subTab === 'report' && (
        <div className="p-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-4">
          <h3 className="font-display text-lg font-bold">Shaxsiy O‘quv Hisoboti</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ReportCard label="Jami XP ball" value={progress.totalPoints.toLocaleString('en-US')} />
            <ReportCard label="To‘g‘rilik darajasi" value={`${accuracyPct}%`} />
            <ReportCard label="O‘rganilgan davlatlar" value={`${progress.discoveredCountryIds.length} ta`} />
            <ReportCard label="Eng uzun seriya" value={`${progress.bestStreak}x`} />
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Medallar, 20 toifa bo‘yicha kuchli va zaif mavzular tahlili «Natijalarim» hamda «O‘quv Yo‘li» bo‘limlarida batafsil aks etadi.
          </p>
        </div>
      )}
    </div>
  );
};

const TabPill: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}> = ({ active, onClick, label, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors ${
      active
        ? 'bg-cyan-600 text-white'
        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

const ReportCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
    <div className="text-[11px] font-semibold text-slate-500 dark:text-cyan-300/80">{label}</div>
    <div className="font-display text-xl font-bold mt-1">{value}</div>
  </div>
);
