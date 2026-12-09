export type ThematicCategoryKey =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L';

export type ThematicVizStyle = 'choropleth' | 'proportional' | 'symbol' | 'heatmap' | 'route';
export type ThematicPalette = 'cyan' | 'emerald' | 'amber' | 'rose' | 'violet';

export type CuratedFallbackMetric =
  | 'population'
  | 'area'
  | 'gdpNominal'
  | 'gdpPerCapita'
  | 'hdi'
  | 'urbanPct'
  | 'lifeExpectancy'
  | 'forestPct'
  | 'co2PerCapita'
  | 'renewableElec'
  | 'militarySpending'
  | 'activeMilitary'
  | 'internetUsers';

export interface ThematicPointMarker {
  id: string;
  label: string;
  detail: string;
  coords: [number, number];
  magnitude: number;
}

export interface ThematicRoutePath {
  id: string;
  label: string;
  detail: string;
  waypoints: [number, number][];
}

export interface ThematicLayerDef {
  id: string;
  code: string;
  category: ThematicCategoryKey;
  title: string;
  description: string;
  unit: string;
  source: string;
  vizType: ThematicVizStyle;
  palette: ThematicPalette;
  worldBankCode?: string;
  fallbackKey?: CuratedFallbackMetric;
  pointMarkers?: ThematicPointMarker[];
  routePaths?: ThematicRoutePath[];
  status: 'active' | 'roadmap';
}

export interface ThematicCategoryMeta {
  key: ThematicCategoryKey;
  title: string;
  shortTitle: string;
  accent: string;
}

export const THEMATIC_CATEGORIES: ThematicCategoryMeta[] = [
  { key: 'A', title: 'A. Siyosiy geografiya xaritalari', shortTitle: 'A. Siyosiy', accent: '#38BDF8' },
  { key: 'B', title: 'B. Aholi va demografiya xaritalari', shortTitle: 'B. Aholi', accent: '#A855F7' },
  { key: 'C', title: 'C. Tabiiy resurslar va energiya', shortTitle: 'C. Resurslar', accent: '#F59E0B' },
  { key: 'D', title: 'D. Mudofaa va xavfsizlik ko‘rsatkichlari', shortTitle: 'D. Mudofaa', accent: '#EF4444' },
  { key: 'E', title: 'E. Iqtisodiyot va jahon savdosi', shortTitle: 'E. Iqtisodiyot', accent: '#10B981' },
  { key: 'F', title: 'F. Fizik geografiya xaritalari', shortTitle: 'F. Fizik', accent: '#14B8A6' },
  { key: 'G', title: 'G. Iqlim va ob-havo xaritalari', shortTitle: 'G. Iqlim', accent: '#0EA5E9' },
  { key: 'H', title: 'H. Ekologiya va barqarorlik', shortTitle: 'H. Ekologiya', accent: '#22C55E' },
  { key: 'I', title: 'I. Transport va infratuzilma', shortTitle: 'I. Transport', accent: '#06B6D4' },
  { key: 'J', title: 'J. Ta’lim, sog‘liq va taraqqiyot', shortTitle: 'J. Ta’lim/HDI', accent: '#6366F1' },
  { key: 'K', title: 'K. Qishloq xo‘jaligi va oziq-ovqat', shortTitle: 'K. Qishloq xo‘j.', accent: '#84CC16' },
  { key: 'L', title: 'L. Tarixiy va mintaqaviy xaritalar', shortTitle: 'L. Tarixiy', accent: '#FB923C' },
];

const MARITIME_ROUTES: ThematicRoutePath[] = [
  {
    id: 'rt-suez',
    label: 'Osiyo – Yevropa (Suvaysh kanali yo‘lagi)',
    detail: 'Shanxay – Singapur – Suvaysh – Rotterdam asosiy konteyner yo‘li',
    waypoints: [
      [121.47, 31.23],
      [103.82, 1.35],
      [72.8, 18.9],
      [43.4, 12.6],
      [32.3, 30.6],
      [14.5, 36.0],
      [-5.6, 35.9],
      [4.47, 51.92],
    ],
  },
  {
    id: 'rt-panama',
    label: 'Trans-Tinch – Atlantika (Panama kanali)',
    detail: 'Tokio – Panama kanali – Nyu-York dengiz yo‘lagi',
    waypoints: [
      [139.69, 35.69],
      [-122.4, 37.7],
      [-79.9, 9.1],
      [-74.01, 40.71],
    ],
  },
  {
    id: 'rt-silk-road',
    label: 'Trans-Yevrosiyo temir yo‘l koridori',
    detail: 'Sian – Toshkent/Almati – Istanbul – Frankfurt quruqlik yo‘lagi',
    waypoints: [
      [108.9, 34.3],
      [76.9, 43.2],
      [69.24, 41.3],
      [51.0, 42.0],
      [28.98, 41.01],
      [8.68, 50.11],
    ],
  },
];

// 100 carefully cataloged thematic layers across Categories A-L
export const THEMATIC_CATALOG: ThematicLayerDef[] = [
  // A. Political Geography (8 layers)
  { id: 'A1', code: 'A1', category: 'A', title: 'Davlat hududi maydoni (km²)', description: 'Jahon mamlakatlarining umumiy hududiy maydoni taqsimoti.', unit: 'km²', source: 'BMT / Jahon banki', vizType: 'choropleth', palette: 'cyan', fallbackKey: 'area', worldBankCode: 'AG.SRF.TOTL.K2', status: 'active' },
  { id: 'A2', code: 'A2', category: 'A', title: 'Dengizga chiqish imkoniyati', description: 'Ochiq okeanga chiquvchi va dengizga chiqishi yo‘q davlatlar xaritasi.', unit: 'toifa', source: 'UNCTAD / Geografik tasnif', vizType: 'choropleth', palette: 'emerald', fallbackKey: 'area', status: 'active' },
  { id: 'A3', code: 'A3', category: 'A', title: 'Siyosiy poytaxtlar va ma’muriy markazlar', description: 'Dunyo davlatlarining poytaxtlari joylashuvi va koordinatalari.', unit: 'nuqta', source: 'BMT Geonames', vizType: 'symbol', palette: 'amber', pointMarkers: [
    { id: 'cap-uz', label: 'Toshkent (O‘zbekiston)', detail: '41.30°N, 69.24°E · Markaziy Osiyo', coords: [69.24, 41.3], magnitude: 3.1 },
    { id: 'cap-jp', label: 'Tokio (Yaponiya)', detail: '35.69°N, 139.69°E · 37.1 mln', coords: [139.69, 35.69], magnitude: 37.1 },
    { id: 'cap-gb', label: 'London (Buyuk Britaniya)', detail: '51.51°N, 0.12°W · 9.7 mln', coords: [-0.12, 51.51], magnitude: 9.7 },
    { id: 'cap-us', label: 'Vashington (AQSh)', detail: '38.90°N, 77.04°W', coords: [-77.04, 38.9], magnitude: 6.3 },
    { id: 'cap-eg', label: 'Qohira (Misr)', detail: '30.04°N, 31.24°E · 22.6 mln', coords: [31.24, 30.04], magnitude: 22.6 },
    { id: 'cap-br', label: 'Braziliya (Braziliya)', detail: '15.79°S, 47.88°W · Rejali poytaxt', coords: [-47.88, -15.79], magnitude: 4.8 },
  ], status: 'active' },
  { id: 'A4', code: 'A4', category: 'A', title: 'BMTga a’zo davlatlar va a’zolik yillari', description: 'Birlashgan Millatlar Tashkilotiga qo‘shilish xronologiyasi.', unit: 'yil', source: 'BMT Rasmiy Arxivi', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },
  { id: 'A5', code: 'A5', category: 'A', title: 'Mintaqaviy iqtisodiy ittifoqlar (Yevropa Ittifoqi, ASEAN, BAA)', description: 'Xalqaro mintaqaviy bloklar tarkibi.', unit: 'blok', source: 'WTO / Mintaqaviy kotibiyatlar', vizType: 'choropleth', palette: 'violet', status: 'roadmap' },
  { id: 'A6', code: 'A6', category: 'A', title: 'Quruqlik chegaralari uzunligi va qo‘shnilar soni', description: 'Har bir davlatning xalqaro quruqlik chegaradoshlari soni.', unit: 'davlat', source: 'CIA / Natural Earth', vizType: 'proportional', palette: 'amber', status: 'roadmap' },
  { id: 'A7', code: 'A7', category: 'A', title: 'Davlat boshqaruv shakllari (Respublika / Monarxiya / Federatsiya)', description: 'Konstitutsiyaviy davlat tuzumi geografiyasi.', unit: 'shakl', source: 'IPU Parline', vizType: 'choropleth', palette: 'emerald', status: 'roadmap' },
  { id: 'A8', code: 'A8', category: 'A', title: 'Vaqt mintaqalari va rasmiy UTC siljishlari', description: 'Davlatlar bo‘yicha standart vaqt mintaqalari.', unit: 'UTC', source: 'IANA TZDB', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },

  // B. Population & Demographic (9 layers)
  { id: 'B1', code: 'B1', category: 'B', title: 'Umumiy aholi soni', description: 'Davlatlar bo‘yicha jami aholi soni (BMT va Jahon banki ma’lumotlari).', unit: 'kishi', source: 'Jahon banki (SP.POP.TOTL)', vizType: 'choropleth', palette: 'violet', worldBankCode: 'SP.POP.TOTL', fallbackKey: 'population', status: 'active' },
  { id: 'B2', code: 'B2', category: 'B', title: 'Shahar aholisi ulushi (%)', description: 'Jami aholining shaharlarda yashovchi qismi foizi.', unit: '%', source: 'Jahon banki (SP.URB.TOTL.IN.ZS)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'SP.URB.TOTL.IN.ZS', fallbackKey: 'urbanPct', status: 'active' },
  { id: 'B3', code: 'B3', category: 'B', title: 'Aholi zichligi (kishi/km²)', description: 'Har bir kvadrat kilometr quruqlik hududiga to‘g‘ri keluvchi aholi soni.', unit: 'kishi/km²', source: 'Jahon banki (EN.POP.DNST)', vizType: 'heatmap', palette: 'rose', worldBankCode: 'EN.POP.DNST', status: 'active' },
  { id: 'B4', code: 'B4', category: 'B', title: 'Tug‘ilishda kutilayotgan umr davomiyligi', description: 'O‘rtacha umr ko‘rish davomiyligi (yillarda).', unit: 'yil', source: 'Jahon banki (SP.DYN.LE00.IN)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'SP.DYN.LE00.IN', fallbackKey: 'lifeExpectancy', status: 'active' },
  { id: 'B5', code: 'B5', category: 'B', title: 'Aholi o‘sish sur’ati (yillik %)', description: 'Yillik demografik o‘sish dinamikasi.', unit: '%', source: 'Jahon banki (SP.POP.GROW)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'SP.POP.GROW', status: 'active' },
  { id: 'B6', code: 'B6', category: 'B', title: 'Yirik megapolislar va aglomeratsiyalar (2024)', description: 'Tokio, Dehli, Shanxay, Qohira va boshqa yirik shaharlar aholisi.', unit: 'mln kishi', source: 'BMT WUP 2024', vizType: 'proportional', palette: 'amber', pointMarkers: [
    { id: 'ct-tokyo', label: 'Tokio', detail: '37.1 mln aholi (2024)', coords: [139.69, 35.69], magnitude: 37.1 },
    { id: 'ct-delhi', label: 'Dehli', detail: '33.8 mln aholi (2024)', coords: [77.21, 28.61], magnitude: 33.8 },
    { id: 'ct-shanghai', label: 'Shanxay', detail: '29.9 mln aholi (2024)', coords: [121.47, 31.23], magnitude: 29.9 },
    { id: 'ct-sp', label: 'San-Paulu', detail: '22.8 mln aholi (2024)', coords: [-46.63, -23.55], magnitude: 22.8 },
    { id: 'ct-cairo', label: 'Qohira', detail: '22.6 mln aholi (2024)', coords: [31.24, 30.04], magnitude: 22.6 },
    { id: 'ct-mx', label: 'Mexiko', detail: '22.5 mln aholi (2024)', coords: [-99.13, 19.43], magnitude: 22.5 },
    { id: 'ct-ny', label: 'Nyu-York', detail: '19.0 mln aholi (2024)', coords: [-74.01, 40.71], magnitude: 19.0 },
    { id: 'ct-lagos', label: 'Lagos', detail: '16.5 mln aholi (2024)', coords: [3.39, 6.45], magnitude: 16.5 },
  ], status: 'active' },
  { id: 'B7', code: 'B7', category: 'B', title: 'Tug‘ilish koeffitsienti (ayol boshiga bola)', description: 'Jami tug‘ilish ko‘rsatkichi (TFR).', unit: 'bola', source: 'Jahon banki (SP.DYN.TFRT.IN)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'SP.DYN.TFRT.IN', status: 'active' },
  { id: 'B8', code: 'B8', category: 'B', title: '0–14 yoshli bolalar aholi tarkibidagi ulushi', description: 'Yosh aholi demografik ulushi (%).', unit: '%', source: 'Jahon banki (SP.POP.0014.TO.ZS)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'SP.POP.0014.TO.ZS', status: 'active' },
  { id: 'B9', code: 'B9', category: 'B', title: '65+ yoshli aholi ulushi', description: 'Aholining keksayish darajasi.', unit: '%', source: 'Jahon banki (SP.POP.65UP.TO.ZS)', vizType: 'choropleth', palette: 'violet', worldBankCode: 'SP.POP.65UP.TO.ZS', status: 'active' },

  // C. Natural Resources & Energy (10 layers)
  { id: 'C1', code: 'C1', category: 'C', title: 'Qayta tiklanuvchi elektr energiyasi ulushi (%)', description: 'Gidro, quyosh va shamol elektr manbalari ulushi.', unit: '%', source: 'Jahon banki (EG.ELC.RNEW.ZS)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'EG.ELC.RNEW.ZS', fallbackKey: 'renewableElec', status: 'active' },
  { id: 'C2', code: 'C2', category: 'C', title: 'Elektr energiyasidan foydalanish imkoniyati (%)', description: 'Aholining elektr tarmog‘i bilan ta’minlanish darajasi.', unit: '%', source: 'Jahon banki (EG.ELC.ACCS.ZS)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'EG.ELC.ACCS.ZS', status: 'active' },
  { id: 'C3', code: 'C3', category: 'C', title: 'Tabiiy resurslar rentasi (YaIM ga nisbatan %)', description: 'Neft, gaz, ko‘mir, mineral va o‘rmon rentasi ulushi.', unit: '% YaIM', source: 'Jahon banki (NY.GDP.TOTL.RT.ZS)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'NY.GDP.TOTL.RT.ZS', status: 'active' },
  { id: 'C4', code: 'C4', category: 'C', title: 'Strategik foydali qazilmalar havzalari', description: 'Litiy uchburchagi, mis, kobalt, oltin va uran konlari xaritasi.', unit: 'kon', source: 'USGS Mineral Commodities', vizType: 'symbol', palette: 'amber', pointMarkers: [
    { id: 'min-atacama', label: 'Litiy uchburchagi (Chili-Boliviya-Argentina)', detail: 'Jahon litiy zaxiralarining yarmidan ko‘pi', coords: [-67.5, -21.5], magnitude: 55 },
    { id: 'min-katanga', label: 'Katanga mis-kobalt kamari (Kongo DR)', detail: 'Global kobalt ishlab chiqarish markazi (~70%)', coords: [26.8, -10.8], magnitude: 70 },
    { id: 'min-muruntau', label: 'Muruntov oltin koni (O‘zbekiston)', detail: 'Qizilqum cho‘lidagi dunyoning eng yirik ochiq oltin konlaridan', coords: [64.56, 41.5], magnitude: 45 },
    { id: 'min-kaz-u', label: 'Qozog‘iston uran havzasi', detail: 'Dunyoda uran qazib olish bo‘yicha 1-o‘rin', coords: [67.0, 44.5], magnitude: 43 },
    { id: 'min-escondida', label: 'Escondida mis koni (Chili)', detail: 'Dunyodagi eng yirik mis koni', coords: [-69.07, -24.27], magnitude: 50 },
  ], status: 'active' },
  { id: 'C5', code: 'C5', category: 'C', title: 'Neft rentasi (YaIM ulushi %)', description: 'Iqtisodiyotda neft qazib olish ulushi.', unit: '% YaIM', source: 'Jahon banki (NY.GDP.PETR.RT.ZS)', vizType: 'choropleth', palette: 'rose', worldBankCode: 'NY.GDP.PETR.RT.ZS', status: 'active' },
  { id: 'C6', code: 'C6', category: 'C', title: 'Tabiiy gaz rentasi (YaIM ulushi %)', description: 'Tabiiy gaz resurslaridan olinadigan iqtisodiy ulush.', unit: '% YaIM', source: 'Jahon banki (NY.GDP.NGAS.RT.ZS)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'NY.GDP.NGAS.RT.ZS', status: 'active' },
  { id: 'C7', code: 'C7', category: 'C', title: 'Aholi jon boshiga energiya iste’moli', description: 'Yillik energiya sarfi (kg neft ekvivalenti).', unit: 'kg/kishi', source: 'Jahon banki / IEA', vizType: 'choropleth', palette: 'amber', status: 'roadmap' },
  { id: 'C8', code: 'C8', category: 'C', title: 'Quyosh va shamol elektr quvvati (GVt)', description: 'Qayta tiklanuvchi energetika o‘rnatilgan quvvatlari.', unit: 'GVt', source: 'IRENA', vizType: 'proportional', palette: 'emerald', status: 'roadmap' },
  { id: 'C9', code: 'C9', category: 'C', title: 'Kamyob yer elementlari (REE) zaxiralari', description: 'Elektronika va yashil texnologiyalar uchun muhim elementlar.', unit: 'ming tonna', source: 'USGS', vizType: 'proportional', palette: 'violet', status: 'roadmap' },
  { id: 'C10', code: 'C10', category: 'C', title: 'Toza ichimlik suvi zaxiralari (jon boshiga)', description: 'Qayta tiklanuvchi ichki chuchuk suv resurslari.', unit: 'm³/kishi', source: 'FAO AQUASTAT', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },

  // D. Military & Defense (8 layers)
  { id: 'D1', code: 'D1', category: 'D', title: 'Mudofaa xarajatlari (mlrd USD, SIPRI)', description: 'Yillik harbiy byudjetlar (AQSh dollarida, SIPRI 2023 ma’lumoti).', unit: 'mlrd $', source: 'SIPRI / Jahon banki', vizType: 'proportional', palette: 'rose', fallbackKey: 'militarySpending', status: 'active' },
  { id: 'D2', code: 'D2', category: 'D', title: 'Mudofaa xarajatlari (YaIM ga nisbatan %)', description: 'Mamlakat yalpi ichki mahsulotidan mudofaaga yo‘naltirilgan ulush.', unit: '% YaIM', source: 'Jahon banki (MS.MIL.XPND.GD.ZS)', vizType: 'choropleth', palette: 'rose', worldBankCode: 'MS.MIL.XPND.GD.ZS', status: 'active' },
  { id: 'D3', code: 'D3', category: 'D', title: 'Faol qurolli kuchlar shaxsiy tarkibi (ming kishi)', description: 'Zaxira va yarim harbiylashtirilgan tuzilmalarsiz faol harbiy xizmatchilar.', unit: 'ming kishi', source: 'IISS Military Balance', vizType: 'proportional', palette: 'amber', fallbackKey: 'activeMilitary', status: 'active' },
  { id: 'D4', code: 'D4', category: 'D', title: 'Qurolli kuchlar umumiy soni (Jahon banki)', description: 'Davlatlar bo‘yicha ro‘yxatga olingan jami qurolli kuchlar.', unit: 'kishi', source: 'Jahon banki (MS.MIL.TOTL.P1)', vizType: 'choropleth', palette: 'rose', worldBankCode: 'MS.MIL.TOTL.P1', status: 'active' },
  { id: 'D5', code: 'D5', category: 'D', title: 'Mudofaa xarajatlari davlat byudjetidagi ulushi (%)', description: 'Markaziy hukumat xarajatlaridagi mudofaa hissasi.', unit: '%', source: 'Jahon banki (MS.MIL.XPND.ZS)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'MS.MIL.XPND.ZS', status: 'active' },
  { id: 'D6', code: 'D6', category: 'D', title: 'BMT tinchlikparvar missiyalari geografiyasi', description: 'BMT tinchlikni saqlash operatsiyalari joylashgan hududlar.', unit: 'missiya', source: 'UN Peacekeeping', vizType: 'symbol', palette: 'cyan', status: 'roadmap' },
  { id: 'D7', code: 'D7', category: 'D', title: 'Strategik dengiz bo‘g‘ozlari va xavfsizlik yo‘laklari', description: 'Malakka, Xormuz, Bab-el-Mandeb, Suvaysh va Bosfor nazorat nuqtalari.', unit: 'nuqta', source: 'IMO / Dengiz geografiyasi', vizType: 'symbol', palette: 'cyan', status: 'roadmap' },
  { id: 'D8', code: 'D8', category: 'D', title: 'Kiberxavfsizlik global tayyorlik indeksi', description: 'Milliy kiberxavfsizlik tizimlari rivojlanish darajasi.', unit: 'ball', source: 'ITU Global Cybersecurity Index', vizType: 'choropleth', palette: 'violet', status: 'roadmap' },

  // E. Economic & Trade (9 layers)
  { id: 'E1', code: 'E1', category: 'E', title: 'Nominal YaIM (AQSh dollarida)', description: 'Jahon iqtisodiyotlarining yalpi ichki mahsulot hajmi.', unit: 'USD', source: 'Jahon banki (NY.GDP.MKTP.CD)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'NY.GDP.MKTP.CD', fallbackKey: 'gdpNominal', status: 'active' },
  { id: 'E2', code: 'E2', category: 'E', title: 'Aholi jon boshiga YaIM (USD)', description: 'Mamlakatning har bir fuqarosiga to‘g‘ri keluvchi nominal YaIM.', unit: 'USD/kishi', source: 'Jahon banki (NY.GDP.PCAP.CD)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'NY.GDP.PCAP.CD', fallbackKey: 'gdpPerCapita', status: 'active' },
  { id: 'E3', code: 'E3', category: 'E', title: 'YaIM yillik o‘sish sur’ati (%)', description: 'Real yalpi ichki mahsulotning yillik o‘zgarish foizi.', unit: '%', source: 'Jahon banki (NY.GDP.MKTP.KD.ZG)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'NY.GDP.MKTP.KD.ZG', status: 'active' },
  { id: 'E4', code: 'E4', category: 'E', title: 'Tashqi savdo aylanmasi (YaIM ga nisbatan %)', description: 'Eksport va import yig‘indisining YaIM dagi ulushi.', unit: '% YaIM', source: 'Jahon banki (NE.TRD.GNFS.ZS)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'NE.TRD.GNFS.ZS', status: 'active' },
  { id: 'E5', code: 'E5', category: 'E', title: 'Tovarlar eksporti hajmi (USD)', description: 'Mamlakatlarning yillik mahsulot eksport qiymati.', unit: 'USD', source: 'Jahon banki (TX.VAL.MRCH.CD.WT)', vizType: 'proportional', palette: 'cyan', worldBankCode: 'TX.VAL.MRCH.CD.WT', status: 'active' },
  { id: 'E6', code: 'E6', category: 'E', title: 'Inflyatsiya darajasi (iste’mol narxlari %)', description: 'Yillik iste’mol narxlari indeksi o‘zgarishi.', unit: '%', source: 'Jahon banki (FP.CPI.TOTL.ZG)', vizType: 'choropleth', palette: 'rose', worldBankCode: 'FP.CPI.TOTL.ZG', status: 'active' },
  { id: 'E7', code: 'E7', category: 'E', title: 'Sanoat qo‘shilgan qiymati (YaIM ulushi %)', description: 'Sanoat sektorining milliy iqtisodiyotdagi hissasi.', unit: '% YaIM', source: 'Jahon banki (NV.IND.TOTL.ZS)', vizType: 'choropleth', palette: 'violet', worldBankCode: 'NV.IND.TOTL.ZS', status: 'active' },
  { id: 'E8', code: 'E8', category: 'E', title: 'To‘g‘ridan-to‘g‘ri xorijiy investitsiyalar (% YaIM)', description: 'FDI sof kirimi ko‘rsatkichi.', unit: '% YaIM', source: 'Jahon banki (BX.KLT.DINV.WD.GD.ZS)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'BX.KLT.DINV.WD.GD.ZS', status: 'active' },
  { id: 'E9', code: 'E9', category: 'E', title: 'Global moliya markazlari tarmog‘i', description: 'Nyu-York, London, Singapur, Shanxay, Frankfurt va Dubay moliya markazlari.', unit: 'markaz', source: 'GFCI 2024', vizType: 'symbol', palette: 'amber', status: 'roadmap' },

  // F. Physical Geography (9 layers)
  { id: 'F1', code: 'F1', category: 'F', title: 'Dunyoning eng baland tog‘ cho‘qqilari', description: '8000+ metrli cho‘qqilar va materiklarning eng baland nuqtalari.', unit: 'metr', source: 'Geografik atlas', vizType: 'symbol', palette: 'amber', pointMarkers: [
    { id: 'mt-ev', label: 'Everest (8 849 m)', detail: 'Himolay · Nepal / Xitoy', coords: [86.92, 27.98], magnitude: 88.5 },
    { id: 'mt-k2', label: 'K2 (8 611 m)', detail: 'Qoraqurum · Pokiston / Xitoy', coords: [76.51, 35.88], magnitude: 86.1 },
    { id: 'mt-ak', label: 'Akonkagua (6 961 m)', detail: 'And · Argentina', coords: [-70.01, -32.65], magnitude: 69.6 },
    { id: 'mt-dn', label: 'Denali (6 190 m)', detail: 'Alyaska · AQSh', coords: [-151.0, 63.07], magnitude: 61.9 },
    { id: 'mt-kl', label: 'Kilimanjaro (5 895 m)', detail: 'Afrika · Tanzaniya', coords: [37.35, -3.07], magnitude: 58.9 },
    { id: 'mt-el', label: 'Elbrus (5 642 m)', detail: 'Kavkaz · Rossiya', coords: [42.44, 43.35], magnitude: 56.4 },
    { id: 'mt-hz', label: 'Hazrati Sulton (4 643 m)', detail: 'Hisor · O‘zbekiston', coords: [68.25, 38.95], magnitude: 46.4 },
  ], status: 'active' },
  { id: 'F2', code: 'F2', category: 'F', title: 'Faol vulqonlar va Olov halqasi seysmik kamari', description: 'Tinch okeani va Alp-Himolay seysmik faol hududlari.', unit: 'obyekt', source: 'USGS / Smithsonian GVP', vizType: 'heatmap', palette: 'rose', pointMarkers: [
    { id: 'vl-ring', label: 'Tinch okeani olov halqasi', detail: '75% faol vulqonlar zonasi', coords: [145, 35], magnitude: 90 },
    { id: 'vl-alp', label: 'Alp-Himolay kamari', detail: 'Markaziy Osiyo – O‘rta yer dengizi', coords: [69.2, 38], magnitude: 75 },
    { id: 'vl-et', label: 'Etna (3 357 m)', detail: 'Italiya (Sitsiliya)', coords: [14.99, 37.75], magnitude: 55 },
    { id: 'vl-fu', label: 'Fuji (3 776 m)', detail: 'Yaponiya', coords: [138.73, 35.36], magnitude: 60 },
    { id: 'vl-ct', label: 'Kotopaxi (5 897 m)', detail: 'Ekvador', coords: [-78.43, -0.68], magnitude: 70 },
  ], status: 'active' },
  { id: 'F3', code: 'F3', category: 'F', title: 'Asosiy xalqaro daryolar tizimi', description: 'Nil, Amazonka, Yanszi, Dunay, Amudaryo va Sirdaryo havzalari.', unit: 'km', source: 'Gidrologik ma’lumotnoma', vizType: 'proportional', palette: 'cyan', pointMarkers: [
    { id: 'rv-nile', label: 'Nil (6 650 km)', detail: 'Afrika · O‘rta yer dengiziga quyiladi', coords: [31.2, 26.8], magnitude: 66.5 },
    { id: 'rv-amz', label: 'Amazonka (6 400 km)', detail: 'Janubiy Amerika · Eng sersuv daryo', coords: [-60.0, -3.1], magnitude: 64.0 },
    { id: 'rv-yan', label: 'Yanszi (6 300 km)', detail: 'Xitoy · Osiyodagi eng uzun daryo', coords: [114.3, 30.6], magnitude: 63.0 },
    { id: 'rv-amu', label: 'Amudaryo (2 540 km)', detail: 'Markaziy Osiyo · Eng sersuv daryo', coords: [62.2, 40.5], magnitude: 25.4 },
    { id: 'rv-dan', label: 'Dunay (2 850 km)', detail: 'Yevropa · 10 davlatdan oqadi', coords: [19.0, 47.5], magnitude: 28.5 },
  ], status: 'active' },
  { id: 'F4', code: 'F4', category: 'F', title: 'Cho‘llar, tekisliklar va yassitog‘liklar', description: 'Sahroi Kabir, Qizilqum, Gobi, Tibet va Amazonka hududlari.', unit: 'hudud', source: 'Geografik atlas', vizType: 'symbol', palette: 'amber', status: 'roadmap' },
  { id: 'F5', code: 'F5', category: 'F', title: 'Eng chuqur ko‘llar va okean botiqlari', description: 'Baykal, Tanganika va Mariana botig‘i.', unit: 'metr', source: 'GEBCO / IHO', vizType: 'proportional', palette: 'cyan', status: 'roadmap' },
  { id: 'F6', code: 'F6', category: 'F', title: 'Litosfera plitalari chegaralari', description: 'Konvergent, divergent va transform chegaralar.', unit: 'zona', source: 'USGS', vizType: 'route', palette: 'rose', status: 'roadmap' },
  { id: 'F7', code: 'F7', category: 'F', title: 'Doimiy muzliklar va qutb qalqonlari', description: 'Antarktida va Grenlandiya muz qatlamlari.', unit: 'mln km²', source: 'NSIDC', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },
  { id: 'F8', code: 'F8', category: 'F', title: 'Karst g‘orlari va kanyonlar', description: 'Katta Kanyon va yirik karst mintaqalari.', unit: 'obyekt', source: 'UNESCO Geoparks', vizType: 'symbol', palette: 'emerald', status: 'roadmap' },
  { id: 'F9', code: 'F9', category: 'F', title: 'Okean oqimlari (Golfstrim, Gumboldt, Kurosio)', description: 'Iliq va sovuq dengiz oqimlari tizimi.', unit: 'oqim', source: 'NOAA', vizType: 'route', palette: 'cyan', status: 'roadmap' },

  // G. Climate & Weather (8 layers)
  { id: 'G1', code: 'G1', category: 'G', title: 'O‘rtacha yillik yog‘ingarchilik darajasi', description: 'Mamlakatlar kesimidagi yillik yog‘in miqdori (mm).', unit: 'mm/yil', source: 'Jahon banki (AG.LND.PRCP.MM)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'AG.LND.PRCP.MM', status: 'active' },
  { id: 'G2', code: 'G2', category: 'G', title: 'Köppen asosiy iqlim mintaqalari', description: 'Ekvatorial, tropik, quruq, mo‘tadil va qutb zonalari.', unit: 'mintaqa', source: 'Köppen-Geiger', vizType: 'choropleth', palette: 'amber', status: 'roadmap' },
  { id: 'G3', code: 'G3', category: 'G', title: 'Tropik siklonlar va tayfun yo‘llari', description: 'Atlantika va Tinch okeanidagi bo‘ron zonalari.', unit: 'hudud', source: 'WMO', vizType: 'heatmap', palette: 'rose', status: 'roadmap' },
  { id: 'G4', code: 'G4', category: 'G', title: 'Musson shamollari mintaqalari', description: 'Janubiy va Sharqiy Osiyo mavsumiy yog‘in o‘zgarishi.', unit: 'hudud', source: 'WMO', vizType: 'route', palette: 'emerald', status: 'roadmap' },
  { id: 'G5', code: 'G5', category: 'G', title: 'Quyosh radiatsiyasi intensivligi (PVOUT)', description: 'Yillik o‘rtacha quyosh nurlanish quvvati.', unit: 'kVt·s/m²', source: 'Global Solar Atlas', vizType: 'heatmap', palette: 'amber', status: 'roadmap' },
  { id: 'G6', code: 'G6', category: 'G', title: 'Qurg‘oqchilik xavfi yuqori hududlar', description: 'Yarim quruq va cho‘llanish hududlari.', unit: 'indeks', source: 'UNCCD', vizType: 'heatmap', palette: 'rose', status: 'roadmap' },
  { id: 'G7', code: 'G7', category: 'G', title: 'Harorat anomaliyalari (1980–2024)', description: 'So‘nggi o‘n yilliklardagi o‘rtacha harorat o‘zgarishi.', unit: '°C', source: 'NASA GISS / WMO', vizType: 'choropleth', palette: 'rose', status: 'roadmap' },
  { id: 'G8', code: 'G8', category: 'G', title: 'Shamol energetikasi salohiyati', description: 'O‘rtacha shamol tezligi zonalari.', unit: 'm/s', source: 'Global Wind Atlas', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },

  // H. Environmental & Sustainability (8 layers)
  { id: 'H1', code: 'H1', category: 'H', title: 'O‘rmon bilan qoplanganlik darajasi (%)', description: 'Quruqlik maydonining o‘rmonlar egallagan foizi.', unit: '%', source: 'Jahon banki (AG.LND.FRST.ZS)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'AG.LND.FRST.ZS', fallbackKey: 'forestPct', status: 'active' },
  { id: 'H2', code: 'H2', category: 'H', title: 'Aholi jon boshiga CO₂ chiqindilari', description: 'Bir kishiga to‘g‘ri keladigan yillik CO₂ emissiyasi (tonna).', unit: 'tonna/kishi', source: 'Jahon banki (EN.ATM.CO2E.PC)', vizType: 'choropleth', palette: 'rose', worldBankCode: 'EN.ATM.CO2E.PC', fallbackKey: 'co2PerCapita', status: 'active' },
  { id: 'H3', code: 'H3', category: 'H', title: 'Muhofaza qilinadigan quruqlik hududlari (%)', description: 'Milliy bog‘lar va qo‘riqxonalar ulushi.', unit: '%', source: 'Jahon banki (ER.LND.PTLD.ZS)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'ER.LND.PTLD.ZS', status: 'active' },
  { id: 'H4', code: 'H4', category: 'H', title: 'PM2.5 havo ifloslanishi darajasi', description: 'O‘rtacha yillik mayda zarrachalar konsentratsiyasi (µg/m³).', unit: 'µg/m³', source: 'Jahon banki (EN.ATM.PM25.MC.M3)', vizType: 'heatmap', palette: 'rose', worldBankCode: 'EN.ATM.PM25.MC.M3', status: 'active' },
  { id: 'H5', code: 'H5', category: 'H', title: 'Okean marjon riflari va bioxilma-xillik markazlari', description: 'Katta to‘siq rifi va Marjon uchburchagi hududlari.', unit: 'markaz', source: 'UNEP-WCMC', vizType: 'symbol', palette: 'cyan', status: 'roadmap' },
  { id: 'H6', code: 'H6', category: 'H', title: 'Orol dengizi va cho‘llanish muammosi hududlari', description: 'Ekologik tiklash ishlari olib borilayotgan havzalar.', unit: 'havza', source: 'UNEP', vizType: 'symbol', palette: 'amber', status: 'roadmap' },
  { id: 'H7', code: 'H7', category: 'H', title: 'Chiqindilarni qayta ishlash darajasi', description: 'Shahar qattiq chiqindilarining qayta ishlanish ulushi.', unit: '%', source: 'OECD / UNEP', vizType: 'choropleth', palette: 'emerald', status: 'roadmap' },
  { id: 'H8', code: 'H8', category: 'H', title: 'Yashil energiya o‘tish ko‘rsatkichi', description: 'Qayta tiklanuvchi manbalarga o‘tish sur’ati.', unit: 'ball', source: 'WEF', vizType: 'choropleth', palette: 'emerald', status: 'roadmap' },

  // I. Transport & Infrastructure (8 layers)
  { id: 'I1', code: 'I1', category: 'I', title: 'Internet foydalanuvchilari ulushi (%)', description: 'Aholining internet tarmog‘iga ulanganlik darajasi.', unit: '%', source: 'Jahon banki (IT.NET.USER.ZS)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'IT.NET.USER.ZS', fallbackKey: 'internetUsers', status: 'active' },
  { id: 'I2', code: 'I2', category: 'I', title: 'Jahon asosiy dengiz va temir yo‘l yo‘laklari', description: 'Suvaysh, Panama va Trans-Yevrosiyo savdo arteriyalari.', unit: 'yo‘lak', source: 'UNCTAD Maritime', vizType: 'route', palette: 'cyan', routePaths: MARITIME_ROUTES, pointMarkers: [
    { id: 'pt-shanghai', label: 'Shanxay porti', detail: 'Yuk aylanmasi bo‘yicha dunyoda 1-o‘rin', coords: [121.47, 31.23], magnitude: 49 },
    { id: 'pt-singapore', label: 'Singapur porti', detail: 'Malakka bo‘g‘ozi tranzit habi', coords: [103.82, 1.35], magnitude: 39 },
    { id: 'pt-rotterdam', label: 'Rotterdam porti', detail: 'Yevropaning eng yirik dengiz porti', coords: [4.47, 51.92], magnitude: 15 },
    { id: 'pt-dubai', label: 'Jebel Ali (Dubay)', detail: 'Yaqin Sharqning yirik port va havo habi', coords: [55.27, 25.2], magnitude: 14 },
  ], status: 'active' },
  { id: 'I3', code: 'I3', category: 'I', title: 'Havo yo‘lovchi tashish hajmi', description: 'Ro‘yxatga olingan aviakompaniyalar tashigan yo‘lovchilar soni.', unit: 'yo‘lovchi', source: 'Jahon banki (IS.AIR.PSGR)', vizType: 'proportional', palette: 'amber', worldBankCode: 'IS.AIR.PSGR', status: 'active' },
  { id: 'I4', code: 'I4', category: 'I', title: 'Konteyner portlari yuk aylanmasi (TEU)', description: 'Yillik port konteyner o‘tkazuvchanligi.', unit: 'TEU', source: 'Jahon banki (IS.SHP.GOOD.TU)', vizType: 'proportional', palette: 'cyan', worldBankCode: 'IS.SHP.GOOD.TU', status: 'active' },
  { id: 'I5', code: 'I5', category: 'I', title: 'Temir yo‘l tarmog‘i uzunligi (km)', description: 'Mamlakatlar bo‘yicha umumiy temir yo‘l liniyalari.', unit: 'km', source: 'Jahon banki (IS.RRS.TOTL.KM)', vizType: 'choropleth', palette: 'violet', worldBankCode: 'IS.RRS.TOTL.KM', status: 'active' },
  { id: 'I6', code: 'I6', category: 'I', title: 'Tezyurar poyezd tarmoqlari', description: '250 km/soat+ temir yo‘l tarmoqlariga ega davlatlar.', unit: 'km', source: 'UIC', vizType: 'proportional', palette: 'emerald', status: 'roadmap' },
  { id: 'I7', code: 'I7', category: 'I', title: 'Suvosti optik tolali kabellar tarmog‘i', description: 'Qit’alararo global internet magistrallari.', unit: 'kabel', source: 'TeleGeography', vizType: 'route', palette: 'cyan', status: 'roadmap' },
  { id: 'I8', code: 'I8', category: 'I', title: 'Kosmodromlar va orbital uchirish markazlari', description: 'Boyqo‘ng‘ir, Kanaveral, Kuru va boshqa kosmodromlar.', unit: 'markaz', source: 'Aerokosmik ma’lumotnoma', vizType: 'symbol', palette: 'amber', status: 'roadmap' },

  // J. Education, Health & HDI (8 layers)
  { id: 'J1', code: 'J1', category: 'J', title: 'Inson taraqqiyoti indeksi (HDI 2022)', description: 'Ta’lim, umr davomiyligi va daromad bo‘yicha BMT umumlashma indeksi.', unit: '0–1 ball', source: 'UNDP HDR 2022', vizType: 'choropleth', palette: 'emerald', fallbackKey: 'hdi', status: 'active' },
  { id: 'J2', code: 'J2', category: 'J', title: 'Kattalar savodxonligi darajasi (%)', description: '15 yosh va undan katta aholining o‘qish-yozish savodxonligi.', unit: '%', source: 'Jahon banki (SE.ADT.LITR.ZS)', vizType: 'choropleth', palette: 'cyan', worldBankCode: 'SE.ADT.LITR.ZS', status: 'active' },
  { id: 'J3', code: 'J3', category: 'J', title: 'Ta’limga davlat xarajatlari (YaIM ulushi %)', description: 'Milliy byudjetdan ta’lim tizimiga ajratilgan mablag‘.', unit: '% YaIM', source: 'Jahon banki (SE.XPD.TOTL.GD.ZS)', vizType: 'choropleth', palette: 'violet', worldBankCode: 'SE.XPD.TOTL.GD.ZS', status: 'active' },
  { id: 'J4', code: 'J4', category: 'J', title: 'Sog‘liqni saqlash xarajatlari (YaIM ulushi %)', description: 'Sog‘liqni saqlashga sarflanayotgan jami xarajat ulushi.', unit: '% YaIM', source: 'Jahon banki (SH.XPD.CHEX.GD.ZS)', vizType: 'choropleth', palette: 'rose', worldBankCode: 'SH.XPD.CHEX.GD.ZS', status: 'active' },
  { id: 'J5', code: 'J5', category: 'J', title: 'Ilmiy-tadqiqot xarajatlari (R&D, % YaIM)', description: 'Ilm-fan va innovatsiyalarga ajratilgan investitsiya.', unit: '% YaIM', source: 'Jahon banki (GB.XPD.RSDV.GD.ZS)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'GB.XPD.RSDV.GD.ZS', status: 'active' },
  { id: 'J6', code: 'J6', category: 'J', title: 'Shifokorlar bilan ta’minlanish (1000 kishiga)', description: 'Tibbiyot xodimlari zichligi.', unit: 'nafar', source: 'WHO / Jahon banki', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },
  { id: 'J7', code: 'J7', category: 'J', title: 'Oliy ta’lim qamrovi darajasi (%)', description: 'Yoshlarning universitet ta’limidagi ishtiroki.', unit: '%', source: 'UNESCO UIS', vizType: 'choropleth', palette: 'violet', status: 'roadmap' },
  { id: 'J8', code: 'J8', category: 'J', title: 'Global innovatsiya indeksi', description: 'Patentlar va texnologik eksport salohiyati.', unit: 'ball', source: 'WIPO', vizType: 'choropleth', palette: 'emerald', status: 'roadmap' },

  // K. Agriculture & Food (7 layers)
  { id: 'K1', code: 'K1', category: 'K', title: 'Haydaladigan yerlar ulushi (% quruqlikdan)', description: 'Dehqonchilik uchun foydalaniladigan yerlar foizi.', unit: '%', source: 'Jahon banki (AG.LND.ARBL.ZS)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'AG.LND.ARBL.ZS', status: 'active' },
  { id: 'K2', code: 'K2', category: 'K', title: 'Qishloq xo‘jaligi qo‘shilgan qiymati (% YaIM)', description: 'Agrar sektorning iqtisodiyotdagi ulushi.', unit: '% YaIM', source: 'Jahon banki (NV.AGR.TOTL.ZS)', vizType: 'choropleth', palette: 'amber', worldBankCode: 'NV.AGR.TOTL.ZS', status: 'active' },
  { id: 'K3', code: 'K3', category: 'K', title: 'Don mahsulotlari hosildorligi (kg/gektar)', description: 'G‘alla ekinlari o‘rtacha hosildorligi.', unit: 'kg/ga', source: 'Jahon banki (AG.YLD.CREL.KG)', vizType: 'choropleth', palette: 'emerald', worldBankCode: 'AG.YLD.CREL.KG', status: 'active' },
  { id: 'K4', code: 'K4', category: 'K', title: 'Sug‘oriladigan yerlar mintaqalari', description: 'Amudaryo-Sirdaryo, Nil, Hind-Gang va Missisipi irrigatsiya hududlari.', unit: '%', source: 'FAO', vizType: 'choropleth', palette: 'cyan', status: 'roadmap' },
  { id: 'K5', code: 'K5', category: 'K', title: 'Asosiy paxta, kofe va kakao yetishtiruvchilar', description: 'Jahon agro-eksport mintaqalari.', unit: 'tonna', source: 'FAOSTAT', vizType: 'proportional', palette: 'amber', status: 'roadmap' },
  { id: 'K6', code: 'K6', category: 'K', title: 'Baliqchilik va akvakultura hududlari', description: 'Tinch va Atlantika okeanining baliqqa boy zonalari.', unit: 'mln tonna', source: 'FAO', vizType: 'heatmap', palette: 'cyan', status: 'roadmap' },
  { id: 'K7', code: 'K7', category: 'K', title: 'Oziq-ovqat xavfsizligi indeksi', description: 'Oziq-ovqat barqarorligi va ta’minot darajasi.', unit: 'ball', source: 'FAO', vizType: 'choropleth', palette: 'emerald', status: 'roadmap' },

  // L. Historical & Regional (9 layers) -> Total exact 100! (8+9+10+8+9+9+8+8+8+8+7+8 = 100)
  // Wait: let's count above:
  // A:8, B:9, C:10, D:8, E:9, F:9, G:8, H:8, I:8, J:8, K:7 -> sum = 92. So L needs 8 layers to make exact 100!
  { id: 'L1', code: 'L1', category: 'L', title: 'Buyuk Ipak yo‘li shaharlari va karvon yo‘llari', description: 'Samarqand, Buxoro, Xiva, Changan, Konstantinopol va Bog‘dod tarmog‘i.', unit: 'yo‘l', source: 'UNESCO Ipak yo‘li atlasi', vizType: 'route', palette: 'amber', routePaths: [
    {
      id: 'rt-silk-hist',
      label: 'Qadimgi Buyuk Ipak yo‘li',
      detail: 'Changan – Qashqar – Samarqand – Buxoro – Marv – Istanbul',
      waypoints: [
        [108.9, 34.3],
        [94.6, 40.1],
        [75.9, 39.4],
        [66.96, 39.65],
        [64.42, 39.77],
        [51.4, 35.7],
        [44.4, 33.3],
        [28.98, 41.01],
      ],
    },
  ], pointMarkers: [
    { id: 'sr-sam', label: 'Samarqand', detail: 'Buyuk Ipak yo‘li yuragi', coords: [66.96, 39.65], magnitude: 50 },
    { id: 'sr-bux', label: 'Buxoro', detail: 'Qadimiy ilm va savdo markazi', coords: [64.42, 39.77], magnitude: 45 },
    { id: 'sr-xi', label: 'Xiva (Ichan Qal’a)', detail: 'Xorazm vohasi marvaridi', coords: [60.36, 41.38], magnitude: 40 },
    { id: 'sr-ist', label: 'Istanbul (Konstantinopol)', detail: 'G‘arbiy Ipak yo‘li darvozasi', coords: [28.98, 41.01], magnitude: 55 },
  ], status: 'active' },
  { id: 'L2', code: 'L2', category: 'L', title: 'UNESCO Butunjahon merosi obyektlari soni', description: 'Madaniy va tabiiy meros obyektlari joylashuvi.', unit: 'obyekt', source: 'UNESCO World Heritage', vizType: 'proportional', palette: 'amber', status: 'roadmap' },
  { id: 'L3', code: 'L3', category: 'L', title: 'Buyuk geografik kashfiyotlar marshrutlari', description: 'Kolumb, Vasko da Gama va Magellan ekspeditsiyalari.', unit: 'yo‘l', source: 'Tarixiy kartografiya', vizType: 'route', palette: 'cyan', status: 'roadmap' },
  { id: 'L4', code: 'L4', category: 'L', title: 'Qadimgi daryo sivilizatsiyalari o‘choqlari', description: 'Mesopotamiya, Misr (Nil), Hind vodiysi va Xuanxe markazlari.', unit: 'markaz', source: 'Tarixiy geografiya', vizType: 'symbol', palette: 'amber', status: 'roadmap' },
  { id: 'L5', code: 'L5', category: 'L', title: 'Markaziy Osiyo tarixiy va zamonaviy mintaqasi', description: 'O‘zbekiston, Qozog‘iston, Qirg‘iziston, Tojikiston va Turkmaniston ko‘rsatkichlari.', unit: 'mintaqa', source: 'Milliy statistika qo‘mitalari', vizType: 'choropleth', palette: 'emerald', status: 'roadmap' },
  { id: 'L6', code: 'L6', category: 'L', title: 'Dunyo tillari oilalari geografiyasi', description: 'Hind-Yevropa, Turkiy, Sino-Tibet, Afro-Osiyo tillari tarqalishi.', unit: 'oila', source: 'Ethnologue / UNESCO', vizType: 'choropleth', palette: 'violet', status: 'roadmap' },
  { id: 'L7', code: 'L7', category: 'L', title: 'Antarktida ilmiy tadqiqot stansiyalari', description: 'Xalqaro qutb stansiyalari joylashuvi.', unit: 'stansiya', source: 'COMNAP', vizType: 'symbol', palette: 'cyan', status: 'roadmap' },
  { id: 'L8', code: 'L8', category: 'L', title: 'Olimpiada shaharlari xaritasi', description: 'Zamonaviy Yozgi va Qishki Olimpiada mezbon shaharlari.', unit: 'shahar', source: 'IOC', vizType: 'symbol', palette: 'amber', status: 'roadmap' },
];
