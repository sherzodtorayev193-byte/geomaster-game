import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Bot,
  CalendarCheck,
  Compass,
  Download,
  Flag,
  Flame,
  Gamepad2,
  Globe2,
  GraduationCap,
  Home,
  Landmark,
  Lock,
  LogIn,
  Map as MapIcon,
  Moon,
  Play,
  Shield,
  Shuffle,
  Sun,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { soundEngine } from './audio/soundEngine';
import { FlagGraphic } from './components/FlagGraphic';
import { Globe3D } from './components/Globe3D';
import { ProgressDashboard } from './components/ProgressDashboard';
import { RoundSummaryModal } from './components/RoundSummaryModal';
import { CategoryPracticeBrowser } from './components/modes/CategoryPracticeBrowser';
import { ContinentChallengeMode } from './components/modes/ContinentChallengeMode';
import { DailyChallengeMode } from './components/modes/DailyChallengeMode';
import { FindCapitalMode } from './components/modes/FindCapitalMode';
import { FindCountryMode } from './components/modes/FindCountryMode';
import { FlagQuizMode } from './components/modes/FlagQuizMode';
import { TimeAttackMode } from './components/modes/TimeAttackMode';
import { UniversalQuizMode } from './components/modes/UniversalQuizMode';
import { WorldAtlasView } from './components/atlas/WorldAtlasView';
import { AtlasGlobe3D } from './components/atlas/AtlasGlobe3D';
import { CountryProfileModal } from './components/atlas/CountryProfileModal';
import { ContinentExplorerModal } from './components/atlas/ContinentExplorerModal';
import { ThematicMapsCenter } from './components/thematic/ThematicMapsCenter';
import { GameCenterHub } from './components/games/GameCenterHub';
import { AuthModal } from './components/ecosystem/AuthModal';
import { GeoAIAssistant } from './components/ecosystem/GeoAIAssistant';
import { GeoQuestionGenerator } from './components/ecosystem/GeoQuestionGenerator';
import { LearningPathView } from './components/ecosystem/LearningPathView';
import { TeacherCenter } from './components/ecosystem/TeacherCenter';
import { StudentDashboard } from './components/ecosystem/StudentDashboard';
import { AdminPanel } from './components/ecosystem/AdminPanel';
import { CONTINENT_MAP, DIFFICULTY_LEVELS } from './data/continents';
import { COUNTRIES } from './data/countries';
import { AppLanguage, t } from './i18n/translations';
import {
  getOrCreateUserProfile,
  subscribeAuth,
  syncLeaderboardScore,
  testFirestoreConnection,
  UserProfile,
} from './services/firebaseClient';
import {
  applyRoundResults,
  DEFAULT_PROGRESS,
  getUnlockedTier,
  loadProgress,
  RecordRoundInput,
  saveProgress,
} from './state/progressStore';
import {
  CategoryId,
  ContinentName,
  CountryData,
  DifficultyTier,
  GameModeId,
  PlayerProgress,
  RoundSummary,
} from './types/game';
import { getTodayKey } from './utils/geography';

export type AppSection =
  | 'home'
  | 'atlas'
  | 'globe'
  | 'thematic'
  | 'games'
  | 'ai'
  | 'learning'
  | 'classrooms'
  | 'admin';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const MODE_TITLES: Record<GameModeId, string> = {
  menu: 'Bosh menyu',
  'find-country': 'Dunyo xaritasi sinovi',
  'find-capital': 'Poytaxtni top',
  'flag-quiz': 'Davlat bayroqlari',
  'continent-challenge': 'Materiklar sinovi',
  'time-attack': 'Tezkor vaqt',
  'daily-challenge': 'Kunlik sinov',
  'practice-category': 'Mavzu bo‘yicha mashq',
  'random-mode': 'Tasodifiy savollar',
  marathon: 'Jahon Geografiyasi Marafoni',
  olympiad: 'Geografiya Olimpiadasi',
  exam: 'Imtihon rejimi',
  progress: 'Mening natijalarim',
};

export function App() {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [activeSection, setActiveSection] = useState<AppSection>(() => {
    const params = new URLSearchParams(window.location.search);
    const s = params.get('section') as AppSection | null;
    if (
      s &&
      ['home', 'atlas', 'globe', 'thematic', 'games', 'ai', 'learning', 'classrooms', 'admin'].includes(s)
    ) {
      return s;
    }
    return 'home';
  });
  const [activeMode, setActiveMode] = useState<GameModeId>('menu');
  const [preselectedCategory, setPreselectedCategory] = useState<CategoryId | null>(null);
  const [roundNonce, setRoundNonce] = useState(0);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);
  const [inspectedCountry, setInspectedCountry] = useState<CountryData | null>(null);

  // Atlas & Thematic Modals / Deep links
  const [profileCountry, setProfileCountry] = useState<CountryData | null>(null);
  const [explorerContinent, setExplorerContinent] = useState<ContinentName | null>(null);
  const [globeFocusCountry, setGlobeFocusCountry] = useState<CountryData | null>(null);
  const [thematicCompareIso3, setThematicCompareIso3] = useState<string | null>(null);

  // Language & Theme
  const [lang, setLang] = useState<AppLanguage>(() => {
    const saved = localStorage.getItem('geomaster_lang');
    return saved === 'en' || saved === 'ru' ? saved : 'uz';
  });
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('geomaster_theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  // Firebase Auth & RBAC Profile
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [preferredRole, setPreferredRole] = useState<'student' | 'teacher'>('student');
  const [showAuthModal, setShowAuthModal] = useState(false);

  // Classroom mode switcher (for teachers or preview)
  const [classroomView, setClassroomView] = useState<'student' | 'teacher'>('student');
  const [aiSubTab, setAiSubTab] = useState<'assistant' | 'generator'>('assistant');

  // Network & PWA Install
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const tr = t(lang);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('geomaster_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
    localStorage.setItem('geomaster_lang', lang);
  }, [lang]);

  useEffect(() => {
    soundEngine.setEnabled(progress.soundEnabled);
  }, [progress.soundEnabled]);

  useEffect(() => {
    testFirestoreConnection();
    const unsub = subscribeAuth(async (firebaseUser) => {
      if (!firebaseUser) {
        setUserProfile(null);
        return;
      }
      try {
        const prof = await getOrCreateUserProfile(firebaseUser, preferredRole);
        setUserProfile(prof);
        if (prof.role === 'teacher' || prof.role === 'admin') {
          setClassroomView('teacher');
        }
      } catch {
        setUserProfile(null);
      }
    });
    return () => unsub();
  }, [preferredRole]);

  useEffect(() => {
    const goOnline = () => setIsOffline(false);
    const goOffline = () => setIsOffline(true);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const unlockedTier = getUnlockedTier(progress.totalPoints);
  const currentDifficultyInfo =
    DIFFICULTY_LEVELS.find((l) => l.tier === progress.selectedDifficulty) || DIFFICULTY_LEVELS[0];
  const dailyDone = progress.dailyChallengeCompletedDates.includes(getTodayKey());

  const handleToggleSound = () => {
    const nextEnabled = !progress.soundEnabled;
    soundEngine.setEnabled(nextEnabled);
    if (nextEnabled) soundEngine.playClick();
    const updated = { ...progress, soundEnabled: nextEnabled };
    setProgress(updated);
    saveProgress(updated);
  };

  const handleSelectDifficulty = (tier: DifficultyTier) => {
    if (tier > unlockedTier) return;
    soundEngine.playClick();
    const updated = { ...progress, selectedDifficulty: tier };
    setProgress(updated);
    saveProgress(updated);
  };

  const handleNavigateSection = (section: AppSection) => {
    soundEngine.playClick();
    setActiveSection(section);
    if (section !== 'home') {
      setActiveMode('menu');
    }
  };

  const handleLaunchMode = (mode: GameModeId, categoryId?: CategoryId) => {
    soundEngine.playClick();
    setRoundSummary(null);
    setInspectedCountry(null);
    setPreselectedCategory(categoryId ?? null);
    setRoundNonce((n) => n + 1);
    setActiveSection('home');
    setActiveMode(mode);
  };

  const handleRoundComplete = (input: RecordRoundInput) => {
    const { updated, summary } = applyRoundResults(progress, input);
    setProgress(updated);
    setRoundSummary(summary);
    soundEngine.playCelebration();

    if (userProfile) {
      const acc =
        updated.totalQuestionsAnswered > 0
          ? Math.round((updated.totalCorrect / updated.totalQuestionsAnswered) * 100)
          : 0;
      syncLeaderboardScore(userProfile, {
        xp: updated.totalPoints,
        totalScore: updated.totalPoints,
        weeklyScore: updated.totalPoints,
        monthlyScore: updated.totalPoints,
        bestAccuracy: acc,
      }).catch(() => {});
    }
  };

  const handleResetProgress = () => {
    soundEngine.playClick();
    const fresh = { ...DEFAULT_PROGRESS, soundEnabled: progress.soundEnabled };
    setProgress(fresh);
    saveProgress(fresh);
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  };

  const navItems: { id: AppSection; label: string }[] = [
    { id: 'home', label: tr.navHome },
    { id: 'atlas', label: tr.navAtlas },
    { id: 'globe', label: tr.navGlobe },
    { id: 'thematic', label: tr.navThematic },
    { id: 'games', label: tr.navGames },
    { id: 'ai', label: tr.navAi },
    { id: 'learning', label: tr.navLearn },
    { id: 'classrooms', label: tr.navClassrooms },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-gradient-to-b dark:from-[#041224] dark:via-[#061C38] dark:to-[#082447] text-slate-900 dark:text-slate-100 pb-16 md:pb-0 transition-colors">
      {/* Offline Banner */}
      {isOffline && (
        <div className="bg-amber-500 text-slate-950 px-4 py-1.5 text-xs font-bold flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5" />
          <span>{tr.offlineBanner}</span>
        </div>
      )}

      {/* 3-Zone Top Navigation Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 dark:border-cyan-400/20 bg-white/95 dark:bg-[#041428]/95 backdrop-blur-md px-3 sm:px-5 py-2.5">
        <div className="mx-auto max-w-[1440px] flex items-center justify-between gap-3">
          {/* Zone 1: Brand Title */}
          <button
            type="button"
            onClick={() => {
              setActiveSection('home');
              setActiveMode('menu');
            }}
            className="flex items-center gap-2 text-left cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-md">
              <Globe2 className="w-5 h-5" />
            </span>
            <span className="font-display text-sm sm:text-base font-extrabold tracking-tight">
              {tr.brandTitle}{' '}
              <span className="hidden xl:inline text-cyan-600 dark:text-cyan-300 font-semibold">
                — {tr.brandSubtitle}
              </span>
            </span>
          </button>

          {/* Zone 2: Desktop Unified Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 lg:gap-1.5 overflow-x-auto text-xs font-bold">
            {navItems.map((item) => {
              const active = activeSection === item.id && activeMode === 'menu';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigateSection(item.id)}
                  className={`px-2.5 py-1.5 rounded-lg whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-600 text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            {userProfile?.role === 'admin' && (
              <button
                type="button"
                onClick={() => handleNavigateSection('admin')}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg whitespace-nowrap cursor-pointer ${
                  activeSection === 'admin'
                    ? 'bg-rose-600 text-white'
                    : 'text-rose-600 dark:text-rose-300 hover:bg-rose-500/10'
                }`}
              >
                <Shield className="w-3.5 h-3.5" />
                <span>{tr.navAdmin}</span>
              </button>
            )}
          </nav>

          {/* Zone 3: Language, Theme, Sound, PWA Install, Auth */}
          <div className="flex items-center gap-1.5 shrink-0">
            {activeSection === 'home' && activeMode !== 'menu' && (
              <button
                type="button"
                onClick={() => handleLaunchMode('menu')}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/30 px-2.5 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{tr.backToMenu}</span>
              </button>
            )}

            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="hidden sm:inline-flex items-center gap-1 rounded-xl bg-emerald-600 text-white px-2.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{tr.installApp}</span>
              </button>
            )}

            {/* Language Selector */}
            <div className="flex rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/25 p-0.5 text-[11px] font-bold">
              {(['uz', 'en', 'ru'] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-1.5 py-1 rounded-lg uppercase cursor-pointer transition-colors ${
                    lang === code
                      ? 'bg-cyan-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? tr.themeLight : tr.themeDark}
              className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/25 text-slate-700 dark:text-amber-300 cursor-pointer"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={handleToggleSound}
              aria-label={progress.soundEnabled ? tr.soundOn : tr.soundOff}
              className="p-2 rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/25 cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-500 dark:text-emerald-300" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
            </button>

            {/* Auth Button */}
            <button
              type="button"
              onClick={() => setShowAuthModal(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white px-2.5 py-1.5 text-xs font-bold cursor-pointer"
            >
              {userProfile ? (
                <>
                  <FlagGraphic
                    iso2={userProfile.countryIso2}
                    countryName={userProfile.displayName}
                    size="xs"
                  />
                  <span className="hidden sm:inline max-w-[90px] truncate">
                    {userProfile.displayName}
                  </span>
                </>
              ) : (
                <>
                  <LogIn className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Kirish</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ==================== SECTION ROUTING ==================== */}

      {/* 1. HOME / EXISTING CLASSIC 3D MENU + GAME MODES */}
      {activeSection === 'home' && activeMode === 'menu' && (
        <main className="relative flex-1 flex items-center overflow-hidden">
          <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 py-5 lg:py-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Left Command Deck */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-5 z-20 space-y-4"
            >
              <div>
                <div className="text-xs font-semibold tracking-wider uppercase text-cyan-600 dark:text-cyan-300">
                  Xalqaro Geografiya Platformasi · {COUNTRIES.length} davlat · 100 tematik xarita · 2 100+ savol
                </div>
                <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
                  Yerni kashf eting, jahon geografiyasini zabt eting
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-lg">
                  3D globusni aylantiring, Jahon Atlasi va Tematik Xaritalarni tahlil qiling hamda 20 ta o‘yinda bellashing.
                </p>
              </div>

              {/* Quick Ecosystem Module Portals */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <QuickPortalBtn
                  onClick={() => handleNavigateSection('atlas')}
                  icon={<MapIcon className="w-4 h-4 text-cyan-500" />}
                  label={tr.navAtlas}
                />
                <QuickPortalBtn
                  onClick={() => handleNavigateSection('globe')}
                  icon={<Globe2 className="w-4 h-4 text-emerald-500" />}
                  label={tr.navGlobe}
                />
                <QuickPortalBtn
                  onClick={() => handleNavigateSection('thematic')}
                  icon={<BarChart3 className="w-4 h-4 text-amber-500" />}
                  label="100 Xarita"
                />
                <QuickPortalBtn
                  onClick={() => handleNavigateSection('games')}
                  icon={<Gamepad2 className="w-4 h-4 text-rose-500" />}
                  label="20 O‘yin"
                />
              </div>

              {/* Difficulty Level Bar */}
              <div className="rounded-2xl bg-white dark:bg-[#0B223E]/95 border border-slate-200 dark:border-cyan-400/25 p-3 shadow-md">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-semibold text-cyan-700 dark:text-cyan-200">
                    Daraja: {currentDifficultyInfo.name}
                  </span>
                  <span className="font-mono-num font-bold text-amber-600 dark:text-amber-300">
                    {progress.totalPoints.toLocaleString()} ball
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {DIFFICULTY_LEVELS.map((lvl) => {
                    const unlocked = lvl.tier <= unlockedTier;
                    const active = progress.selectedDifficulty === lvl.tier;
                    return (
                      <button
                        key={lvl.tier}
                        type="button"
                        disabled={!unlocked}
                        onClick={() => handleSelectDifficulty(lvl.tier)}
                        title={
                          unlocked
                            ? `${lvl.name}: ${lvl.description}`
                            : `${lvl.unlockPoints} ballda ochiladi`
                        }
                        className={`flex flex-col items-center justify-center rounded-lg border py-1.5 px-1 text-[11px] font-semibold transition ${
                          active
                            ? 'bg-cyan-600 border-cyan-500 text-white cursor-pointer'
                            : unlocked
                              ? 'bg-slate-100 dark:bg-[#07182E] border-slate-200 dark:border-cyan-400/20 text-slate-700 dark:text-slate-300 hover:border-cyan-400 cursor-pointer'
                              : 'bg-slate-100/50 dark:bg-[#061527] border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                        }`}
                      >
                        <span className="truncate max-w-full">{lvl.name.split(' ')[0]}</span>
                        {!unlocked && <Lock className="w-2.5 h-2.5 mt-0.5 text-slate-400" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Primary CTA + Classic Modes */}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => handleLaunchMode('find-country')}
                  className="w-full flex items-center justify-between rounded-2xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 px-5 py-3.5 text-slate-950 shadow-xl hover:brightness-110 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <Play className="w-5 h-5 fill-slate-950" />
                    <div className="text-left">
                      <div className="font-display text-base sm:text-lg font-extrabold tracking-tight">
                        O‘YINNI BOSHLASH
                      </div>
                      <div className="text-xs font-semibold text-slate-900/80">
                        {currentDifficultyInfo.name} darajasidagi xarita ekspeditsiyasi
                      </div>
                    </div>
                  </div>
                  <span className="font-mono-num text-xs font-bold bg-slate-950/15 rounded-lg px-2.5 py-1">
                    10 savol
                  </span>
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <ClassicModeBtn
                    onClick={() => handleLaunchMode('find-country')}
                    icon={<MapIcon className="w-4 h-4 text-emerald-500 dark:text-emerald-300 shrink-0" />}
                    label="DUNYO XARITASI SINOVI"
                  />
                  <ClassicModeBtn
                    onClick={() => handleLaunchMode('find-capital')}
                    icon={<Landmark className="w-4 h-4 text-sky-500 dark:text-sky-300 shrink-0" />}
                    label="POYTAXTNI TOP"
                  />
                  <ClassicModeBtn
                    onClick={() => handleLaunchMode('flag-quiz')}
                    icon={<Flag className="w-4 h-4 text-amber-500 dark:text-amber-300 shrink-0" />}
                    label="DAVLAT BAYROQLARI"
                  />
                  <ClassicModeBtn
                    onClick={() => handleLaunchMode('continent-challenge')}
                    icon={<Globe2 className="w-4 h-4 text-cyan-500 dark:text-cyan-300 shrink-0" />}
                    label="MATERIKLAR SINOVI"
                  />
                  <ClassicModeBtn
                    onClick={() => handleLaunchMode('time-attack')}
                    icon={<Timer className="w-4 h-4 text-orange-500 dark:text-orange-300 shrink-0" />}
                    label="TEZKOR VAQT (60S)"
                  />
                  <ClassicModeBtn
                    onClick={() => handleLaunchMode('progress')}
                    icon={<Trophy className="w-4 h-4 text-amber-500 dark:text-amber-300 shrink-0" />}
                    label="MENING NATIJALARIM"
                  />
                </div>

                {/* International Bank Game Modes */}
                <div className="rounded-2xl bg-white dark:bg-[#081C35]/95 border border-slate-200 dark:border-cyan-400/20 p-3 space-y-2 shadow-sm">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                    Xalqaro Savollar Banki Rejimlari
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleLaunchMode('practice-category')}
                      className="flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-400 px-3 py-2 text-left text-xs font-semibold cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4 text-cyan-500 shrink-0" />
                      <span>20 Mavzu Mashqi</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode('random-mode')}
                      className="flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-400 px-3 py-2 text-left text-xs font-semibold cursor-pointer"
                    >
                      <Shuffle className="w-4 h-4 text-sky-500 shrink-0" />
                      <span>Tasodifiy Sinov</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode('marathon')}
                      className="flex items-center gap-2 rounded-xl bg-slate-100 dark:bg-[#0B2545] border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-400 px-3 py-2 text-left text-xs font-semibold cursor-pointer"
                    >
                      <Flame className="w-4 h-4 text-orange-500 shrink-0" />
                      <span>Jahon Marafoni</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode('olympiad')}
                      className="flex items-center gap-2 rounded-xl bg-amber-50 dark:bg-[#0B2545] border border-amber-300 dark:border-amber-400/35 px-3 py-2 text-left text-xs font-semibold text-amber-800 dark:text-amber-100 cursor-pointer"
                    >
                      <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
                      <span>Olimpiada (4–5)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleLaunchMode('exam')}
                      className="col-span-2 flex items-center justify-between gap-2 rounded-xl bg-emerald-50 dark:bg-[#0B2545] border border-emerald-300 dark:border-emerald-400/35 px-3 py-2 text-left text-xs font-semibold text-emerald-800 dark:text-emerald-100 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <GraduationCap className="w-4 h-4 text-emerald-500 shrink-0" />
                        <span>Imtihon Rejimi (20 savol · 10 daqiqa)</span>
                      </span>
                      <span className="text-emerald-600 dark:text-emerald-300 font-bold">→</span>
                    </button>
                  </div>
                </div>

                {/* Daily Challenge Banner */}
                <button
                  type="button"
                  onClick={() => handleLaunchMode('daily-challenge')}
                  className="w-full flex items-center justify-between rounded-xl bg-amber-50 dark:bg-[#091D36] border border-amber-300 dark:border-amber-400/30 hover:border-amber-400 px-4 py-2.5 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <CalendarCheck className="w-4 h-4 text-amber-500 dark:text-amber-300 shrink-0" />
                    <span className="text-xs sm:text-sm font-semibold text-amber-900 dark:text-amber-100">
                      Kunlik Jahon Sinovi · {dailyDone ? 'Bugun bajarildi' : '+100 bonus ball tayyor'}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-amber-700 dark:text-amber-300 whitespace-nowrap">
                    O‘ynash →
                  </span>
                </button>
              </div>
            </motion.div>

            {/* Right 3D Animated Earth Globe Viewport */}
            <div className="lg:col-span-7 relative h-[400px] sm:h-[520px] lg:h-[620px] rounded-3xl overflow-hidden border border-slate-200 dark:border-cyan-400/20 bg-[#041226] shadow-2xl">
              <Globe3D
                mode="menu"
                autoRotate={true}
                onSelectFloatingCountry={(c) => {
                  soundEngine.playClick();
                  setInspectedCountry(c);
                }}
              />

              <div className="pointer-events-none absolute top-4 left-4 rounded-xl bg-[#071B34]/90 border border-cyan-400/30 px-3.5 py-1.5 text-xs text-cyan-100">
                Yerni aylantiring · Ma’lumot olish uchun suzuvchi bayroqlarni bosing
              </div>

              {inspectedCountry && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute bottom-4 left-4 right-4 sm:left-auto sm:right-4 sm:w-80 z-30 rounded-2xl bg-[#08223F]/95 border border-amber-400/45 p-4 shadow-2xl text-white"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <FlagGraphic
                        iso2={inspectedCountry.iso2}
                        countryName={inspectedCountry.name}
                        size="md"
                      />
                      <div>
                        <div className="font-display text-base font-bold">{inspectedCountry.name}</div>
                        <div className="text-xs text-cyan-300">
                          Poytaxti: {inspectedCountry.capital} · {CONTINENT_MAP[inspectedCountry.continent].name}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInspectedCountry(null)}
                      className="p-1 text-slate-400 hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="mt-2.5 text-xs text-slate-200 leading-relaxed">
                    {inspectedCountry.fact}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileCountry(inspectedCountry);
                      setInspectedCountry(null);
                    }}
                    className="mt-2.5 w-full py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-xs font-bold cursor-pointer"
                  >
                    8 bo‘limli davlat profili →
                  </button>
                </motion.div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* 1B. HOME CLASSIC MODES RUNNER */}
      {activeSection === 'home' && activeMode !== 'menu' && (
        <main className="flex-1 mx-auto max-w-7xl w-full px-4 sm:px-6 py-4 sm:py-6 flex flex-col">
          {activeMode === 'find-country' && (
            <FindCountryMode
              key={`fc-${roundNonce}`}
              difficulty={progress.selectedDifficulty}
              onComplete={handleRoundComplete}
              onExit={() => handleLaunchMode('menu')}
            />
          )}
          {activeMode === 'find-capital' && (
            <FindCapitalMode
              key={`fcap-${roundNonce}`}
              difficulty={progress.selectedDifficulty}
              onComplete={handleRoundComplete}
            />
          )}
          {activeMode === 'flag-quiz' && (
            <FlagQuizMode
              key={`fq-${roundNonce}`}
              difficulty={progress.selectedDifficulty}
              onComplete={handleRoundComplete}
            />
          )}
          {activeMode === 'continent-challenge' && (
            <ContinentChallengeMode
              key={`cc-${roundNonce}`}
              onComplete={handleRoundComplete}
            />
          )}
          {activeMode === 'time-attack' && (
            <TimeAttackMode
              key={`ta-${roundNonce}`}
              difficulty={progress.selectedDifficulty}
              onComplete={handleRoundComplete}
            />
          )}
          {activeMode === 'daily-challenge' && (
            <DailyChallengeMode
              key={`dc-${roundNonce}`}
              onComplete={handleRoundComplete}
            />
          )}
          {activeMode === 'practice-category' && (
            <CategoryPracticeBrowser
              key={`pc-${roundNonce}`}
              progress={progress}
              initialCategoryId={preselectedCategory}
              onComplete={handleRoundComplete}
            />
          )}
          {(activeMode === 'random-mode' ||
            activeMode === 'marathon' ||
            activeMode === 'olympiad' ||
            activeMode === 'exam') && (
            <UniversalQuizMode
              key={`uq-${activeMode}-${roundNonce}`}
              variant={activeMode}
              difficulty={progress.selectedDifficulty}
              onComplete={handleRoundComplete}
            />
          )}
          {activeMode === 'progress' && (
            <ProgressDashboard
              progress={progress}
              onSelectDifficulty={handleSelectDifficulty}
              onLaunchMode={handleLaunchMode}
              onResetProgress={handleResetProgress}
            />
          )}
        </main>
      )}

      {/* 2. INTERACTIVE WORLD ATLAS */}
      {activeSection === 'atlas' && (
        <main className="flex-1 mx-auto max-w-7xl w-full px-3 sm:px-6 py-4 sm:py-6">
          <WorldAtlasView
            lang={lang}
            onOpenCountryProfile={(c) => setProfileCountry(c)}
            onOpenContinentExplorer={(cont) => setExplorerContinent(cont)}
          />
        </main>
      )}

      {/* 3. STANDALONE INTERACTIVE 3D GLOBE */}
      {activeSection === 'globe' && (
        <main className="flex-1 mx-auto max-w-7xl w-full px-3 sm:px-6 py-4 sm:py-6">
          <AtlasGlobe3D
            lang={lang}
            initialFocusCountry={globeFocusCountry}
            onOpenCountryProfile={(c) => setProfileCountry(c)}
          />
        </main>
      )}

      {/* 4. THEMATIC MAPS & GLOBAL DATA CENTER */}
      {activeSection === 'thematic' && (
        <main className="flex-1 mx-auto max-w-[1440px] w-full px-3 sm:px-6 py-4 sm:py-6">
          <ThematicMapsCenter
            lang={lang}
            initialCompareIso3={thematicCompareIso3}
            onOpenCountryProfile={(c) => setProfileCountry(c)}
          />
        </main>
      )}

      {/* 5. 20-GAME CENTER & LEADERBOARDS */}
      {activeSection === 'games' && (
        <main className="flex-1 mx-auto max-w-7xl w-full px-3 sm:px-6 py-4 sm:py-6">
          <GameCenterHub
            lang={lang}
            difficulty={progress.selectedDifficulty}
            onChangeDifficulty={(tier) => {
              const updated = { ...progress, selectedDifficulty: tier };
              setProgress(updated);
              saveProgress(updated);
            }}
            progress={progress}
            profile={userProfile}
            onRecordRound={handleRoundComplete}
            onLaunchLegacyMode={(m) => handleLaunchMode(m)}
            onTriggerSignIn={() => setShowAuthModal(true)}
          />
        </main>
      )}

      {/* 6. GEO AI ASSISTANT & QUESTION GENERATOR */}
      {activeSection === 'ai' && (
        <main className="flex-1 mx-auto max-w-5xl w-full px-3 sm:px-6 py-4 sm:py-6 space-y-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAiSubTab('assistant')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                aiSubTab === 'assistant'
                  ? 'bg-cyan-600 text-white'
                  : 'bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/20'
              }`}
            >
              <Bot className="w-4 h-4" />
              <span>{tr.aiAssistantTitle}</span>
            </button>
            <button
              type="button"
              onClick={() => setAiSubTab('generator')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                aiSubTab === 'generator'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/20'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>{tr.aiGeneratorTitle}</span>
            </button>
          </div>
          {aiSubTab === 'assistant' ? (
            <GeoAIAssistant lang={lang} />
          ) : (
            <GeoQuestionGenerator lang={lang} profile={userProfile} />
          )}
        </main>
      )}

      {/* 7. GEO MASTER LEARNING PATH */}
      {activeSection === 'learning' && (
        <main className="flex-1 mx-auto max-w-7xl w-full px-3 sm:px-6 py-4 sm:py-6">
          <LearningPathView
            lang={lang}
            progress={progress}
            onStartCategoryPractice={(catId, tier) => {
              const updated = { ...progress, selectedDifficulty: tier };
              setProgress(updated);
              saveProgress(updated);
              handleLaunchMode('practice-category', catId);
            }}
          />
        </main>
      )}

      {/* 8. CLASSROOMS (TEACHER & STUDENT DASHBOARDS) */}
      {activeSection === 'classrooms' && (
        <main className="flex-1 mx-auto max-w-6xl w-full px-3 sm:px-6 py-4 sm:py-6 space-y-4">
          {!userProfile ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 text-center space-y-3">
              <GraduationCap className="w-12 h-12 text-cyan-500 mx-auto" />
              <h2 className="font-display text-xl font-bold">
                O‘qituvchi va O‘quvchi Sinf Kabineti
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto">
                Sinflar yaratish, topshiriqlar berish yoki sinf kodi orqali qo‘shilish uchun Google hisobingiz bilan kiring.
              </p>
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{tr.signInGoogle}</span>
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setClassroomView('student')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    classroomView === 'student'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/20'
                  }`}
                >
                  {tr.studentDashboardTitle}
                </button>
                {(userProfile.role === 'teacher' || userProfile.role === 'admin') && (
                  <button
                    type="button"
                    onClick={() => setClassroomView('teacher')}
                    className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                      classroomView === 'teacher'
                        ? 'bg-cyan-600 text-white'
                        : 'bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/20'
                    }`}
                  >
                    {tr.teacherCenterTitle}
                  </button>
                )}
              </div>
              {classroomView === 'teacher' &&
              (userProfile.role === 'teacher' || userProfile.role === 'admin') ? (
                <TeacherCenter lang={lang} profile={userProfile} />
              ) : (
                <StudentDashboard lang={lang} profile={userProfile} />
              )}
            </>
          )}
        </main>
      )}

      {/* 9. ADMIN PANEL */}
      {activeSection === 'admin' && userProfile && (
        <main className="flex-1 mx-auto max-w-7xl w-full px-3 sm:px-6 py-4 sm:py-6">
          <AdminPanel lang={lang} profile={userProfile} />
        </main>
      )}

      {/* ==================== MOBILE BOTTOM TAB BAR ==================== */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-14 bg-white/95 dark:bg-[#041428]/95 border-t border-slate-200 dark:border-cyan-400/25 backdrop-blur-md grid grid-cols-5">
        {(
          [
            ['home', Home, 'Bosh'],
            ['atlas', MapIcon, 'Atlas'],
            ['globe', Globe2, '3D'],
            ['thematic', BarChart3, 'Tematik'],
            ['games', Gamepad2, 'O‘yinlar'],
          ] as const
        ).map(([sec, Icon, lbl]) => {
          const active = activeSection === sec;
          return (
            <button
              key={sec}
              type="button"
              onClick={() => handleNavigateSection(sec)}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] font-bold cursor-pointer ${
                active
                  ? 'text-cyan-600 dark:text-cyan-300'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{lbl}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== MODALS ==================== */}
      <CountryProfileModal
        country={profileCountry}
        lang={lang}
        onClose={() => setProfileCountry(null)}
        onFocusGlobe={(c) => {
          setGlobeFocusCountry(c);
          handleNavigateSection('globe');
        }}
        onCompareThematic={(iso3) => {
          setThematicCompareIso3(iso3);
          handleNavigateSection('thematic');
        }}
      />

      {explorerContinent && (
        <ContinentExplorerModal
          initialContinent={explorerContinent}
          lang={lang}
          onClose={() => setExplorerContinent(null)}
          onSelectCountry={(c) => {
            setExplorerContinent(null);
            setProfileCountry(c);
          }}
        />
      )}

      {showAuthModal && (
        <AuthModal
          lang={lang}
          profile={userProfile}
          preferredRole={preferredRole}
          onChangePreferredRole={setPreferredRole}
          onProfileUpdated={(next) => setUserProfile(next)}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {roundSummary && (
        <RoundSummaryModal
          summary={roundSummary}
          modeTitle={MODE_TITLES[roundSummary.mode]}
          onPlayAgain={() => handleLaunchMode(roundSummary.mode)}
          onBackToMenu={() => handleLaunchMode('menu')}
        />
      )}
    </div>
  );
}

const QuickPortalBtn: React.FC<{
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-1.5 p-2.5 rounded-xl bg-white dark:bg-[#0B223E]/95 border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-500 text-xs font-bold shadow-sm transition-colors cursor-pointer"
  >
    {icon}
    <span className="truncate">{label}</span>
  </button>
);

const ClassicModeBtn: React.FC<{
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}> = ({ onClick, icon, label }) => (
  <button
    type="button"
    onClick={onClick}
    className="flex items-center gap-2.5 rounded-xl bg-white dark:bg-[#0B223E]/95 border border-slate-200 dark:border-cyan-400/25 hover:border-cyan-400 px-3.5 py-2.5 text-left transition cursor-pointer shadow-sm"
  >
    {icon}
    <span className="font-display text-xs sm:text-sm font-bold whitespace-nowrap">{label}</span>
  </button>
);

export default App;
