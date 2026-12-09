export type AppLanguage = 'uz' | 'en' | 'ru';

export interface TranslationBundle {
  brandTitle: string;
  brandSubtitle: string;
  navHome: string;
  navAtlas: string;
  navGlobe: string;
  navThematic: string;
  navGames: string;
  navAi: string;
  navLearn: string;
  navClassrooms: string;
  navProfile: string;
  navAdmin: string;
  noData: string;
  soundOn: string;
  soundOff: string;
  themeDark: string;
  themeLight: string;
  signInGoogle: string;
  signOut: string;
  guestUser: string;
  loading: string;
  close: string;
  backToMenu: string;
  exportPng: string;
  exportCsv: string;
  printView: string;
  copyStats: string;
  shareLink: string;
  copied: string;
  offlineBanner: string;
  installApp: string;
  atlasTitle: string;
  atlasSubtitle: string;
  searchPlaceholder: string;
  projectionsLabel: string;
  layersLabel: string;
  continentsExplorer: string;
  countryProfileTabs: {
    overview: string;
    geography: string;
    population: string;
    economy: string;
    resources: string;
    climate: string;
    history: string;
    stats: string;
  };
  globeTitle: string;
  globePolitical: string;
  globeSatellite: string;
  globeDayNight: string;
  globeBorders: string;
  globeCapitals: string;
  globeContinents: string;
  thematicTitle: string;
  thematicSubtitle: string;
  compareCountries: string;
  globalRankings: string;
  historicalTimeline: string;
  gameCenterTitle: string;
  gameCenterSubtitle: string;
  leaderboardTitle: string;
  aiAssistantTitle: string;
  aiGeneratorTitle: string;
  teacherCenterTitle: string;
  studentDashboardTitle: string;
  adminPanelTitle: string;
}

export const TRANSLATIONS: Record<AppLanguage, TranslationBundle> = {
  uz: {
    brandTitle: 'GEO MASTER',
    brandSubtitle: 'DUNYO SAYYOHI',
    navHome: 'Bosh sahifa',
    navAtlas: 'Jahon Atlasi',
    navGlobe: '3D Globus',
    navThematic: 'Tematik Xaritalar',
    navGames: 'O‘yin Markazi (20)',
    navAi: 'Geo AI',
    navLearn: 'O‘quv Yo‘li',
    navClassrooms: 'Sinf va Vazifa',
    navProfile: 'Natijalarim',
    navAdmin: 'Admin',
    noData: 'Ma’lumot mavjud emas',
    soundOn: 'Ovoz yoqilgan',
    soundOff: 'Ovoz o‘chirilgan',
    themeDark: 'Tungi mavzu',
    themeLight: 'Kunduzgi mavzu',
    signInGoogle: 'Google orqali kirish',
    signOut: 'Chiqish',
    guestUser: 'Mehmon sayyoh',
    loading: 'Yuklanmoqda...',
    close: 'Yopish',
    backToMenu: 'Menyu',
    exportPng: 'PNG eksport',
    exportCsv: 'CSV yuklab olish',
    printView: 'Chop etish',
    copyStats: 'Nusxalash',
    shareLink: 'Ulashish',
    copied: 'Nusxalandi!',
    offlineBanner: 'Oflayn rejim: saqlangan xaritalar va mashqlar ishlamoqda.',
    installApp: 'Ilovani o‘rnatish',
    atlasTitle: 'Interaktiv Jahon Atlasi',
    atlasSubtitle: '5 ta kartografik proyeksiya, 12 toifali qidiruv, 8 bo‘limli davlat ensiklopediyasi va 7 materik',
    searchPlaceholder: 'Davlat, poytaxt, shahar, daryo, tog‘, cho‘l yoki koordinata (41.3, 69.2) qidiring...',
    projectionsLabel: 'Xarita proyeksiyasi',
    layersLabel: 'Xarita qatlamlari',
    continentsExplorer: '7 Materik Tadqiqoti',
    countryProfileTabs: {
      overview: 'Umumiy',
      geography: 'Geografiya',
      population: 'Aholi',
      economy: 'Iqtisodiyot',
      resources: 'Tabiiy resurslar',
      climate: 'Iqlim',
      history: 'Tarix',
      stats: 'Statistika',
    },
    globeTitle: 'Interaktiv 3D Yer Globusi',
    globePolitical: 'Siyosiy xarita',
    globeSatellite: 'Sun’iy yo‘ldosh uslubi',
    globeDayNight: 'Tun / Kun yoritilishi',
    globeBorders: 'Chegaralar',
    globeCapitals: 'Poytaxtlar',
    globeContinents: 'Materik nomlari',
    thematicTitle: 'Tematik Xaritalar va Global Statistika Markazi',
    thematicSubtitle: '12 yo‘nalish · 100 tematik qatlam · World Bank, BMT WPP, XVJ, FAO va USGS manbalari',
    compareCountries: 'Davlatlarni taqqoslash',
    globalRankings: 'Global reytinglar',
    historicalTimeline: 'Tarixiy dinamika',
    gameCenterTitle: 'GEO MASTER O‘yin Markazi',
    gameCenterSubtitle: '20 ta mustaqil o‘yin, 4 qiyinlik darajasi, 9 XP unvoni va Global TOP-100 reytingi',
    leaderboardTitle: 'Global va Mintaqaviy Reyting',
    aiAssistantTitle: 'GEO AI Yordamchi',
    aiGeneratorTitle: 'GEO Savol Generatori',
    teacherCenterTitle: 'O‘qituvchi Markazi va Sinf Tahlili',
    studentDashboardTitle: 'O‘quvchi Kabineti',
    adminPanelTitle: 'Boshqaruv va Audit Paneli',
  },
  en: {
    brandTitle: 'GEO MASTER',
    brandSubtitle: 'WORLD EXPLORER',
    navHome: 'Home',
    navAtlas: 'World Atlas',
    navGlobe: '3D Globe',
    navThematic: 'Thematic Maps',
    navGames: 'Game Center (20)',
    navAi: 'Geo AI',
    navLearn: 'Learning Path',
    navClassrooms: 'Classrooms',
    navProfile: 'My Progress',
    navAdmin: 'Admin',
    noData: 'No data available',
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
    themeDark: 'Dark Theme',
    themeLight: 'Light Theme',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign Out',
    guestUser: 'Guest Explorer',
    loading: 'Loading...',
    close: 'Close',
    backToMenu: 'Menu',
    exportPng: 'Export PNG',
    exportCsv: 'Download CSV',
    printView: 'Print',
    copyStats: 'Copy Stats',
    shareLink: 'Share Link',
    copied: 'Copied!',
    offlineBanner: 'Offline mode: cached atlas and quizzes remain available.',
    installApp: 'Install App',
    atlasTitle: 'Interactive World Atlas',
    atlasSubtitle: '5 map projections, 12-category global search, 8-tab country profiles, and 7 continent explorers',
    searchPlaceholder: 'Search country, capital, city, river, mountain, desert, or coords (41.3, 69.2)...',
    projectionsLabel: 'Map Projection',
    layersLabel: 'Map Layers',
    continentsExplorer: 'Explore 7 Continents',
    countryProfileTabs: {
      overview: 'Overview',
      geography: 'Geography',
      population: 'Population',
      economy: 'Economy',
      resources: 'Resources',
      climate: 'Climate',
      history: 'History',
      stats: 'Statistics',
    },
    globeTitle: 'Interactive 3D Earth Globe',
    globePolitical: 'Political Map',
    globeSatellite: 'Satellite Style',
    globeDayNight: 'Day / Night Lighting',
    globeBorders: 'Borders',
    globeCapitals: 'Capitals',
    globeContinents: 'Continent Labels',
    thematicTitle: 'Thematic Maps & Global Statistical Data Center',
    thematicSubtitle: '12 categories · 100 thematic layers · World Bank, UN WPP, IMF, FAO & USGS sources',
    compareCountries: 'Compare Countries',
    globalRankings: 'Global Rankings',
    historicalTimeline: 'Historical Timeline',
    gameCenterTitle: 'GEO MASTER Game Center',
    gameCenterSubtitle: '20 distinct playable geography games, 4 difficulty modes, 9 XP ranks & Global TOP-100',
    leaderboardTitle: 'Global & Regional Leaderboards',
    aiAssistantTitle: 'GEO AI Assistant',
    aiGeneratorTitle: 'GEO Question Generator',
    teacherCenterTitle: 'Teacher Center & Classroom Analytics',
    studentDashboardTitle: 'Student Dashboard',
    adminPanelTitle: 'Administration & Audit Panel',
  },
  ru: {
    brandTitle: 'GEO MASTER',
    brandSubtitle: 'ИССЛЕДОВАТЕЛЬ МИРА',
    navHome: 'Главная',
    navAtlas: 'Атлас мира',
    navGlobe: '3D Глобус',
    navThematic: 'Тематические карты',
    navGames: 'Игровой центр (20)',
    navAi: 'Geo ИИ',
    navLearn: 'Маршрут',
    navClassrooms: 'Классы',
    navProfile: 'Прогресс',
    navAdmin: 'Админ',
    noData: 'Данные отсутствуют',
    soundOn: 'Звук вкл.',
    soundOff: 'Звук выкл.',
    themeDark: 'Тёмная тема',
    themeLight: 'Светлая тема',
    signInGoogle: 'Войти через Google',
    signOut: 'Выйти',
    guestUser: 'Гость',
    loading: 'Загрузка...',
    close: 'Закрыть',
    backToMenu: 'Меню',
    exportPng: 'Экспорт PNG',
    exportCsv: 'Скачать CSV',
    printView: 'Печать',
    copyStats: 'Копировать',
    shareLink: 'Поделиться',
    copied: 'Скопировано!',
    offlineBanner: 'Автономный режим: сохранённые карты и викторины доступны.',
    installApp: 'Установить приложение',
    atlasTitle: 'Интерактивный Атлас Мира',
    atlasSubtitle: '5 картографических проекций, 12 категорий поиска, 8 вкладок о стране и 7 континентов',
    searchPlaceholder: 'Поиск страны, столицы, города, реки, горы или координат (41.3, 69.2)...',
    projectionsLabel: 'Проекция карты',
    layersLabel: 'Слои карты',
    continentsExplorer: 'Исследование 7 континентов',
    countryProfileTabs: {
      overview: 'Обзор',
      geography: 'География',
      population: 'Население',
      economy: 'Экономика',
      resources: 'Ресурсы',
      climate: 'Климат',
      history: 'История',
      stats: 'Статистика',
    },
    globeTitle: 'Интерактивный 3D Глобус Земли',
    globePolitical: 'Политическая карта',
    globeSatellite: 'Спутниковый вид',
    globeDayNight: 'День и ночь',
    globeBorders: 'Границы',
    globeCapitals: 'Столицы',
    globeContinents: 'Континенты',
    thematicTitle: 'Тематические карты и Центр глобальной статистики',
    thematicSubtitle: '12 категорий · 100 слоёв · Источники Всемирного банка, ООН, МВФ, ФАО и USGS',
    compareCountries: 'Сравнить страны',
    globalRankings: 'Мировой рейтинг',
    historicalTimeline: 'Историческая динамика',
    gameCenterTitle: 'Игровой центр GEO MASTER',
    gameCenterSubtitle: '20 уникальных географических игр, 4 уровня сложности, 9 рангов XP и ТОП-100',
    leaderboardTitle: 'Мировой и региональный рейтинг',
    aiAssistantTitle: 'Geo ИИ Ассистент',
    aiGeneratorTitle: 'Генератор вопросов',
    teacherCenterTitle: 'Кабинет учителя и аналитика класса',
    studentDashboardTitle: 'Кабинет ученика',
    adminPanelTitle: 'Панель администратора и аудит',
  },
};

export function t(lang: AppLanguage): TranslationBundle {
  return TRANSLATIONS[lang] || TRANSLATIONS.uz;
}
