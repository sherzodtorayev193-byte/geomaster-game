import { COUNTRIES } from './countries';
import { COUNTRY_METRICS } from './geoFacts/countryMetrics';
import { ContinentName, CountryData } from '../types/game';

export type IncomeGroup =
  | 'Yuqori daromadli'
  | 'O‘rtadan yuqori'
  | 'O‘rtadan quyi'
  | 'Quyi daromadli';

export interface CountryEncyclopediaProfile {
  iso2: string;
  iso3: string;
  officialName: string;
  subregion: string;
  languages: string;
  currency: string;
  government: string;
  incomeGroup: IncomeGroup | null;
  climateZone: string;
  biomes: string;
  historyHighlight: string;
  landmarks: string[];
  // Verified baseline indicators (null means unavailable unless fetched live -> never invented)
  areaKm2: number | null;
  population2024M: number | null;
  gdpNominalBlnUsd2023: number | null;
  gdpPerCapitaUsd2023: number | null;
  hdi2022: number | null;
  urbanPct2023: number | null;
  lifeExpectancy2022: number | null;
  forestPct2021: number | null;
  co2PerCapitaTons2022: number | null;
  renewableElecPct2021: number | null;
  militarySpendingBlnUsd2023: number | null; // SIPRI 2024 report (2023 USD bn)
  activeMilitaryThousands2023: number | null; // IISS Military Balance (strictly active personnel only)
  internetUsersPct2022: number | null;
}

// Complete ISO-2 -> ISO-3 mapping for all 140+ countries in COUNTRIES
export const ISO2_TO_ISO3: Record<string, string> = {
  us: 'USA', ca: 'CAN', mx: 'MEX', br: 'BRA', ar: 'ARG', gb: 'GBR', fr: 'FRA', de: 'DEU',
  it: 'ITA', es: 'ESP', ru: 'RUS', cn: 'CHN', jp: 'JPN', in: 'IND', kr: 'KOR', uz: 'UZB',
  tr: 'TUR', sa: 'SAU', eg: 'EGY', za: 'ZAF', ng: 'NGA', au: 'AUS', nz: 'NZL', id: 'IDN',
  kz: 'KAZ', th: 'THA', vn: 'VNM', my: 'MYS', ph: 'PHL', pk: 'PAK', ir: 'IRN', ae: 'ARE',
  no: 'NOR', se: 'SWE', fi: 'FIN', dk: 'DNK', pl: 'POL', ua: 'UKR', gr: 'GRC', pt: 'PRT',
  nl: 'NLD', ch: 'CHE', ie: 'IRL', is: 'ISL', co: 'COL', pe: 'PER', cl: 'CHL', cu: 'CUB',
  ma: 'MAR', ke: 'KEN', et: 'ETH', dz: 'DZA', sg: 'SGP', be: 'BEL', at: 'AUT', cz: 'CZE',
  hu: 'HUN', ro: 'ROU', bg: 'BGR', hr: 'HRV', rs: 'SRB', sk: 'SVK', by: 'BLR', ee: 'EST',
  lv: 'LVA', lt: 'LTU', az: 'AZE', ge: 'GEO', am: 'ARM', kg: 'KGZ', tj: 'TJK', tm: 'TKM',
  mn: 'MNG', bd: 'BGD', np: 'NPL', lk: 'LKA', kh: 'KHM', iq: 'IRQ', jo: 'JOR', om: 'OMN',
  qa: 'QAT', ve: 'VEN', ec: 'ECU', bo: 'BOL', uy: 'URY', cr: 'CRI', pa: 'PAN', jm: 'JAM',
  tn: 'TUN', gh: 'GHA', sn: 'SEN', tz: 'TZA', mg: 'MDG', fj: 'FJI', af: 'AFG', mm: 'MMR',
  la: 'LAO', bt: 'BTN', bn: 'BRN', tl: 'TLS', kw: 'KWT', lb: 'LBN', il: 'ISR', sy: 'SYR',
  ye: 'YEM', kp: 'PRK', al: 'ALB', ba: 'BIH', md: 'MDA', me: 'MNE', mk: 'MKD', si: 'SVN',
  lu: 'LUX', cy: 'CYP', gt: 'GTM', hn: 'HND', ni: 'NIC', sv: 'SLV', do: 'DOM', ht: 'HTI',
  py: 'PRY', gy: 'GUY', sr: 'SUR', pg: 'PNG', ao: 'AGO', bw: 'BWA', na: 'NAM', zm: 'ZMB',
  zw: 'ZWE', ug: 'UGA', rw: 'RWA', ci: 'CIV', cm: 'CMR', ly: 'LBY', sd: 'SDN', bs: 'BHS',
  bz: 'BLZ', tt: 'TTO', cd: 'COD', cg: 'COG', ml: 'MLI', ne: 'NER', td: 'TCD', mr: 'MRT',
  bf: 'BFA', gn: 'GIN', gw: 'GNB', gm: 'GMB', sl: 'SLE', lr: 'LBR', tg: 'TGO', bj: 'BEN',
  cf: 'CAF', ga: 'GAB', gq: 'GNQ', ss: 'SSD', er: 'ERI', dj: 'DJI', so: 'SOM', bi: 'BDI',
  mw: 'MWI', mz: 'MOZ', sz: 'SWZ', ls: 'LSO', sb: 'SLB', vu: 'VUT', mv: 'MDV', bh: 'BHR',
  mt: 'MLT', mc: 'MCO', ad: 'AND', li: 'LIE', sm: 'SMR', mu: 'MUS', sc: 'SYC', bb: 'BRB',
};

export const ISO3_TO_COUNTRY: Record<string, CountryData> = COUNTRIES.reduce(
  (acc, c) => {
    const iso3 = ISO2_TO_ISO3[c.iso2] || c.iso2.toUpperCase();
    acc[iso3] = c;
    return acc;
  },
  {} as Record<string, CountryData>
);

// Curated verified country profiles (UN WPP 2024, World Bank 2023, UNDP HDR 2022, SIPRI 2023, IISS 2023)
interface CuratedExtra {
  officialName: string;
  subregion: string;
  languages: string;
  currency: string;
  government: string;
  incomeGroup: IncomeGroup;
  climateZone: string;
  biomes: string;
  historyHighlight: string;
  landmarks: string[];
  gdpNominalBlnUsd2023?: number;
  gdpPerCapitaUsd2023?: number;
  hdi2022?: number;
  urbanPct2023?: number;
  lifeExpectancy2022?: number;
  forestPct2021?: number;
  co2PerCapitaTons2022?: number;
  renewableElecPct2021?: number;
  militarySpendingBlnUsd2023?: number;
  activeMilitaryThousands2023?: number;
  internetUsersPct2022?: number;
}

const CURATED_EXTRAS: Record<string, CuratedExtra> = {
  uz: {
    officialName: 'O‘zbekiston Respublikasi',
    subregion: 'Markaziy Osiyo',
    languages: 'O‘zbek tili (davlat tili)',
    currency: 'O‘zbekiston so‘mi (UZS)',
    government: 'Prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan quyi',
    climateZone: 'Keskin kontinental va quruq cho‘l-dasht iqlimi',
    biomes: 'Qumli cho‘l, adir dashtlari va Tyan-Shan / Hisor tog‘ o‘rmonlari',
    historyHighlight: 'Buyuk Ipak yo‘li markazi; 1991-yil 1-sentabrda davlat mustaqilligini e’lon qilgan.',
    landmarks: ['Registon maydoni (Samarqand)', 'Ichan qal’a (Xiva)', 'Chimyontog‘lari'],
    gdpNominalBlnUsd2023: 90.9, gdpPerCapitaUsd2023: 2496, hdi2022: 0.727, urbanPct2023: 50.5,
    lifeExpectancy2022: 71.7, forestPct2021: 8.6, co2PerCapitaTons2022: 3.4, renewableElecPct2021: 7.4,
    internetUsersPct2022: 83.9,
  },
  us: {
    officialName: 'Amerika Qo‘shma Shtatlari',
    subregion: 'Shimoliy Amerika',
    languages: 'Ingliz tili (asosiy), Ispan tili',
    currency: 'AQSh dollari (USD)',
    government: 'Federativ prezidentlik respublikasi',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Arktik (Alyaska) dan subtropik va tropik (Gavayi) gacha barcha iqlim mintaqalari',
    biomes: 'Preriya dashtlari, mo‘tadil o‘rmonlar, tayga va cho‘llar',
    historyHighlight: '1776-yilda mustaqillik deklaratsiyasini qabul qilgan; 50 ta shtatdan iborat federatsiya.',
    landmarks: ['Katta Kanyon', 'Yelloustoun milliy bog‘i', 'Ozodlik haykali'],
    gdpNominalBlnUsd2023: 27360.9, gdpPerCapitaUsd2023: 81695, hdi2022: 0.927, urbanPct2023: 83.3,
    lifeExpectancy2022: 77.4, forestPct2021: 33.9, co2PerCapitaTons2022: 14.4, renewableElecPct2021: 20.1,
    militarySpendingBlnUsd2023: 916.0, activeMilitaryThousands2023: 1328, internetUsersPct2022: 97.1,
  },
  cn: {
    officialName: 'Xitoy Xalq Respublikasi',
    subregion: 'Sharqiy Osiyo',
    languages: 'Xitoy tili (Mandarin)',
    currency: 'Xitoy yuani (CNY)',
    government: 'Unitar sotsialistik respublika',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'Mussonli sharqiy iqlimdan Tibet baland tog‘ va Gobi cho‘l iqlimigacha',
    biomes: 'Subtropik o‘rmonlar, mo‘tadil dashtlar, alp yaylovlari',
    historyHighlight: 'Dunyodagi eng qadimiy sivilizatsiyalardan biri; 1949-yilda XXR tashkil topgan.',
    landmarks: ['Buyuk Xitoy devori', 'Tibet yassitog‘ligi', 'Uch dara to‘g‘oni'],
    gdpNominalBlnUsd2023: 17794.8, gdpPerCapitaUsd2023: 12614, hdi2022: 0.788, urbanPct2023: 64.6,
    lifeExpectancy2022: 78.6, forestPct2021: 23.8, co2PerCapitaTons2022: 8.9, renewableElecPct2021: 28.8,
    militarySpendingBlnUsd2023: 296.0, activeMilitaryThousands2023: 2035, internetUsersPct2022: 75.6,
  },
  in: {
    officialName: 'Hindiston Respublikasi',
    subregion: 'Janubiy Osiyo',
    languages: 'Hind va Ingliz tillari (22 rasmiy til)',
    currency: 'Hind rupiyasi (INR)',
    government: 'Federativ parlament respublikasi',
    incomeGroup: 'O‘rtadan quyi',
    climateZone: 'Tropik mussonli iqlim, shimolda Himolay tog‘ iqlimi',
    biomes: 'Tropik musson o‘rmonlari, savanna va Thar cho‘li',
    historyHighlight: 'Qadimgi Hind vodiysi sivilizatsiyasi vatani; 1947-yilda mustaqillikka erishgan.',
    landmarks: ['Toj Mahal', 'Himolay tizmasi', 'Sundarban deltasi'],
    gdpNominalBlnUsd2023: 3549.9, gdpPerCapitaUsd2023: 2485, hdi2022: 0.644, urbanPct2023: 36.4,
    lifeExpectancy2022: 67.7, forestPct2021: 24.4, co2PerCapitaTons2022: 2.0, renewableElecPct2021: 21.8,
    militarySpendingBlnUsd2023: 83.6, activeMilitaryThousands2023: 1455, internetUsersPct2022: 52.4,
  },
  de: {
    officialName: 'Germaniya Federativ Respublikasi',
    subregion: 'G‘arbiy va Markaziy Yevropa',
    languages: 'Nemis tili',
    currency: 'Yevro (EUR)',
    government: 'Federativ parlament respublikasi',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Mo‘tadil dengiz va kontinental o‘tish iqlimi',
    biomes: 'Aralash va keng bargli Yevropa o‘rmonlari',
    historyHighlight: '1990-yilda Sharqiy va G‘arbiy Germaniya birlashgan; Yevropa Ittifoqining yetakchi asoschilaridan.',
    landmarks: ['Brandenburg darvozasi', 'Reyn vodiysi', 'Bavariya Alplari'],
    gdpNominalBlnUsd2023: 4456.1, gdpPerCapitaUsd2023: 52746, hdi2022: 0.950, urbanPct2023: 77.8,
    lifeExpectancy2022: 80.7, forestPct2021: 32.7, co2PerCapitaTons2022: 8.0, renewableElecPct2021: 41.2,
    militarySpendingBlnUsd2023: 66.8, activeMilitaryThousands2023: 181, internetUsersPct2022: 91.6,
  },
  jp: {
    officialName: 'Yaponiya',
    subregion: 'Sharqiy Osiyo',
    languages: 'Yapon tili',
    currency: 'Yapon iyenasi (JPY)',
    government: 'Konstitutsiyaviy monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Shimolda salqin mo‘tadil, janubda nam subtropik musson iqlimi',
    biomes: 'Tog‘li mo‘tadil va subtropik o‘rmonlar (67% o‘rmonzor)',
    historyHighlight: 'Tinch okeani orol imperiyasi; XX asr ikkinchi yarmida dunyo texnologiya yetakchisiga aylangan.',
    landmarks: ['Fuji tog‘i', 'Kioto ibodatxonalari', 'Biva ko‘li'],
    gdpNominalBlnUsd2023: 4212.9, gdpPerCapitaUsd2023: 33834, hdi2022: 0.920, urbanPct2023: 92.0,
    lifeExpectancy2022: 84.0, forestPct2021: 68.4, co2PerCapitaTons2022: 8.5, renewableElecPct2021: 21.7,
    militarySpendingBlnUsd2023: 50.2, activeMilitaryThousands2023: 247, internetUsersPct2022: 84.9,
  },
  ru: {
    officialName: 'Rossiya Federatsiyasi',
    subregion: 'Sharqiy Yevropa va Shimoliy Osiyo',
    languages: 'Rus tili',
    currency: 'Rossiya rubli (RUB)',
    government: 'Federativ yarim prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'Arktik tundradan keskin kontinental Sibir va subtropik Qora dengiz sohiligacha',
    biomes: 'Tundra, ulkan tayga o‘rmonlari va dashtlar',
    historyHighlight: 'Yevrosiyo shimolidagi eng yirik davlat; 1991-yilda zamonaviy Rossiya Federatsiyasi tashkil topgan.',
    landmarks: ['Baykal ko‘li', 'Elbrus tog‘i', 'Kamchatka vulqonlari'],
    gdpNominalBlnUsd2023: 2021.4, gdpPerCapitaUsd2023: 13817, hdi2022: 0.821, urbanPct2023: 75.3,
    lifeExpectancy2022: 72.8, forestPct2021: 49.8, co2PerCapitaTons2022: 11.4, renewableElecPct2021: 19.6,
    militarySpendingBlnUsd2023: 109.0, activeMilitaryThousands2023: 1320, internetUsersPct2022: 90.4,
  },
  gb: {
    officialName: 'Buyuk Britaniya va Shimoliy Irlandiya Birlashgan Qirolligi',
    subregion: 'Shimoliy Yevropa',
    languages: 'Ingliz tili',
    currency: 'Funt sterling (GBP)',
    government: 'Parlamentar konstitutsiyaviy monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Mo‘tadil dengiz iqlimi (Golfstrim iliq oqimi ta’sirida)',
    biomes: 'Keng bargli o‘rmonlar va Shotlandiya tog‘ yaylovlari',
    historyHighlight: 'Sanoat inqilobi beshigi; 1707-yilda Angliya va Shotlandiya ittifoqi tuzilgan.',
    landmarks: ['Grinvich observatoriyasi', 'Stounhenj', 'Ben Nevis'],
    gdpNominalBlnUsd2023: 3340.0, gdpPerCapitaUsd2023: 48867, hdi2022: 0.940, urbanPct2023: 84.6,
    lifeExpectancy2022: 82.1, forestPct2021: 13.2, co2PerCapitaTons2022: 4.7, renewableElecPct2021: 40.2,
    militarySpendingBlnUsd2023: 74.9, activeMilitaryThousands2023: 141, internetUsersPct2022: 97.8,
  },
  fr: {
    officialName: 'Fransiya Respublikasi',
    subregion: 'G‘arbiy Yevropa',
    languages: 'Fransuz tili',
    currency: 'Yevro (EUR)',
    government: 'Unitar yarim prezidentlik respublikasi',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'G‘arbda Atlantika dengiz, janubda O‘rta yer dengizi va Alp tog‘ iqlimi',
    biomes: 'Mo‘tadil aralash o‘rmonlar va O‘rta yer dengizi butazorlari',
    historyHighlight: '1789-yilgi Buyuk Fransuz inqilobi va Yevropa integratsiyasining asoschilaridan.',
    landmarks: ['Eyfel minorasi', 'Monblan', 'Luara vodiysi'],
    gdpNominalBlnUsd2023: 3030.9, gdpPerCapitaUsd2023: 44461, hdi2022: 0.910, urbanPct2023: 81.8,
    lifeExpectancy2022: 82.2, forestPct2021: 31.6, co2PerCapitaTons2022: 4.6, renewableElecPct2021: 22.9,
    militarySpendingBlnUsd2023: 61.3, activeMilitaryThousands2023: 200, internetUsersPct2022: 85.3,
  },
  br: {
    officialName: 'Braziliya Federativ Respublikasi',
    subregion: 'Janubiy Amerika',
    languages: 'Portugal tili',
    currency: 'Braziliya reali (BRL)',
    government: 'Federativ prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'Ekvatorial va subekvatorial tropik iqlim, janubda subtropik',
    biomes: 'Amazonka selva o‘rmonlari, Serrado savannasi va Pantanal botqoqligi',
    historyHighlight: '1822-yilda mustaqillikka erishgan; 1960-yilda poytaxt Braziliya shahriga ko‘chirilgan.',
    landmarks: ['Amazonka havzasi', 'Iguasu sharsharalari', 'Pantanal'],
    gdpNominalBlnUsd2023: 2173.7, gdpPerCapitaUsd2023: 10044, hdi2022: 0.760, urbanPct2023: 87.8,
    lifeExpectancy2022: 73.4, forestPct2021: 59.4, co2PerCapitaTons2022: 2.2, renewableElecPct2021: 78.2,
    militarySpendingBlnUsd2023: 22.9, activeMilitaryThousands2023: 360, internetUsersPct2022: 80.5,
  },
  tr: {
    officialName: 'Turkiya Respublikasi',
    subregion: 'G‘arbiy Osiyo / Janubi-Sharqiy Yevropa',
    languages: 'Turk tili',
    currency: 'Turk lirasi (TRY)',
    government: 'Prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'Sohillarda O‘rta yer dengizi va Qora dengiz iqlimi, Onado‘lida kontinental',
    biomes: 'Makvis butazorlari, mo‘tadil o‘rmonlar va Onado‘li dashtlari',
    historyHighlight: '1923-yilda Mustafo Kamol Otaturk boshchiligida Respublika e’lon qilingan.',
    landmarks: ['Bosfor bo‘g‘ozi', 'Kappadokiya', 'Ararat tog‘i'],
    gdpNominalBlnUsd2023: 1108.0, gdpPerCapitaUsd2023: 12986, hdi2022: 0.855, urbanPct2023: 77.5,
    lifeExpectancy2022: 78.5, forestPct2021: 29.0, co2PerCapitaTons2022: 5.1, renewableElecPct2021: 35.4,
    militarySpendingBlnUsd2023: 15.8, activeMilitaryThousands2023: 355, internetUsersPct2022: 83.4,
  },
  kz: {
    officialName: 'Qozog‘iston Respublikasi',
    subregion: 'Markaziy Osiyo',
    languages: 'Qozoq tili (davlat), Rus tili (rasmiy)',
    currency: 'Qozoq tengesi (KZT)',
    government: 'Prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'Keskin kontinental cho‘l va dasht iqlimi',
    biomes: 'Yevrosiyo dashti, yarim cho‘l, Qizilqum va Oltoy tog‘ o‘rmonlari',
    historyHighlight: '1991-yil 16-dekabrda mustaqillikka erishgan; 1997-yilda poytaxt Ostonaga ko‘chirilgan.',
    landmarks: ['Chorin kanyoni', 'Boyqo‘ng‘ir kosmodromi', 'Balxash ko‘li'],
    gdpNominalBlnUsd2023: 261.4, gdpPerCapitaUsd2023: 13137, hdi2022: 0.802, urbanPct2023: 58.2,
    lifeExpectancy2022: 69.5, forestPct2021: 1.3, co2PerCapitaTons2022: 14.0, renewableElecPct2021: 10.7,
    internetUsersPct2022: 92.3,
  },
  kr: {
    officialName: 'Koreya Respublikasi',
    subregion: 'Sharqiy Osiyo',
    languages: 'Koreys tili',
    currency: 'Koreya voni (KRW)',
    government: 'Prezidentlik respublikasi',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'To‘rt faslli mo‘tadil musson iqlimi',
    biomes: 'Keng bargli va ignabargli tog‘ o‘rmonlari',
    historyHighlight: '1948-yilda tashkil topgan; «Xangan daryosi mo‘jizasi» orqali sanoatlashgan davlatga aylangan.',
    landmarks: ['Seorak-san milliy bog‘i', 'Jeju vulqon oroli', 'Xangan daryosi'],
    gdpNominalBlnUsd2023: 1712.8, gdpPerCapitaUsd2023: 33121, hdi2022: 0.929, urbanPct2023: 81.5,
    lifeExpectancy2022: 82.7, forestPct2021: 64.4, co2PerCapitaTons2022: 11.6, renewableElecPct2021: 8.2,
    militarySpendingBlnUsd2023: 47.9, activeMilitaryThousands2023: 500, internetUsersPct2022: 97.2,
  },
  sa: {
    officialName: 'Saudiya Arabistoni Podshohligi',
    subregion: 'G‘arbiy Osiyo (Yaqin Sharq)',
    languages: 'Arab tili',
    currency: 'Saudiya riyoli (SAR)',
    government: 'Unitar mutlaq monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Issiq va qurg‘oqchil subtropik-tropik cho‘l iqlimi',
    biomes: 'Qumli va toshloq Arabiston cho‘llari, janubda Asir tog‘lari',
    historyHighlight: '1932-yilda Abdulaziz ibn Saud tomonidan birlashtirilgan qirollik.',
    landmarks: ['Rub-al-Xoli cho‘li', 'Al-Ula qoyalari', 'Qizil dengiz marjon riflari'],
    gdpNominalBlnUsd2023: 1067.6, gdpPerCapitaUsd2023: 28895, hdi2022: 0.875, urbanPct2023: 85.0,
    lifeExpectancy2022: 77.9, forestPct2021: 0.5, co2PerCapitaTons2022: 18.2, renewableElecPct2021: 0.2,
    militarySpendingBlnUsd2023: 75.8, activeMilitaryThousands2023: 257, internetUsersPct2022: 100.0,
  },
  eg: {
    officialName: 'Misr Arab Respublikasi',
    subregion: 'Shimoliy Afrika',
    languages: 'Arab tili',
    currency: 'Misr funti (EGP)',
    government: 'Yarim prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan quyi',
    climateZone: 'Issiq cho‘l iqlimi, O‘rta yer dengizi sohilida yumshoqroq',
    biomes: 'Sahroi Kabir cho‘li va unumdor Nil daryosi vohasi',
    historyHighlight: 'Qadimgi Misr ehromlari sivilizatsiyasi vatani; 1869-yilda Suvaysh kanali ochilgan.',
    landmarks: ['Giza ehromlari', 'Nil daryosi deltasi', 'Suvaysh kanali'],
    gdpNominalBlnUsd2023: 395.9, gdpPerCapitaUsd2023: 3513, hdi2022: 0.728, urbanPct2023: 43.1,
    lifeExpectancy2022: 70.2, forestPct2021: 0.04, co2PerCapitaTons2022: 2.3, renewableElecPct2021: 11.9,
    activeMilitaryThousands2023: 438, internetUsersPct2022: 72.2,
  },
  au: {
    officialName: 'Avstraliya Hamdo‘stligi',
    subregion: 'Avstraliya va Okeaniya',
    languages: 'Ingliz tili',
    currency: 'Avstraliya dollari (AUD)',
    government: 'Federativ parlamentar konstitutsiyaviy monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Shimolda tropik musson, markazda cho‘l, janubda mo‘tadil',
    biomes: 'Evkalipt o‘rmonlari, savanna, Autbek cho‘li va marjon riflari',
    historyHighlight: '1901-yilda 6 ta mustamlakaning federatsiyaga birlashuvidan tashkil topgan.',
    landmarks: ['Katta to‘siq rifi', 'Uluru qoyasi', 'Sidney qo‘ltig‘i'],
    gdpNominalBlnUsd2023: 1723.8, gdpPerCapitaUsd2023: 64712, hdi2022: 0.946, urbanPct2023: 86.6,
    lifeExpectancy2022: 83.6, forestPct2021: 17.4, co2PerCapitaTons2022: 14.5, renewableElecPct2021: 29.1,
    militarySpendingBlnUsd2023: 32.3, activeMilitaryThousands2023: 57, internetUsersPct2022: 95.0,
  },
  id: {
    officialName: 'Indoneziya Respublikasi',
    subregion: 'Janubi-Sharqiy Osiyo',
    languages: 'Indonez tili (Bahasa Indonesia)',
    currency: 'Indoneziya rupiyasi (IDR)',
    government: 'Unitar prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'Nam ekvatorial tropik iqlim',
    biomes: 'Ekvatorial tropik yomg‘ir o‘rmonlari va mangrov qirg‘oqlari',
    historyHighlight: '1945-yil 17-avgustda mustaqillik e’lon qilingan dunyodagi eng yirik arxipelag davlat.',
    landmarks: ['Borobudur', 'Komodo oroli', 'Toba vulqon ko‘li'],
    gdpNominalBlnUsd2023: 1371.2, gdpPerCapitaUsd2023: 4941, hdi2022: 0.713, urbanPct2023: 58.6,
    lifeExpectancy2022: 68.3, forestPct2021: 48.7, co2PerCapitaTons2022: 2.6, renewableElecPct2021: 18.2,
    activeMilitaryThousands2023: 395, internetUsersPct2022: 66.5,
  },
  ca: {
    officialName: 'Kanada',
    subregion: 'Shimoliy Amerika',
    languages: 'Ingliz va Fransuz tillari',
    currency: 'Kanada dollari (CAD)',
    government: 'Federativ parlamentar konstitutsiyaviy monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Shimolda arktik, markazda subarktik tayga, janubda mo‘tadil',
    biomes: 'Boreal tayga o‘rmonlari, tundra va Qoyali tog‘lar',
    historyHighlight: '1867-yilda Konfederatsiya sifatida tashkil topgan; 10 ta viloyat va 3 hududdan iborat.',
    landmarks: ['Niagara sharsharasi', 'Banff milliy bog‘i', 'Buyuk ko‘llar'],
    gdpNominalBlnUsd2023: 2140.1, gdpPerCapitaUsd2023: 53372, hdi2022: 0.935, urbanPct2023: 81.9,
    lifeExpectancy2022: 81.3, forestPct2021: 38.7, co2PerCapitaTons2022: 14.2, renewableElecPct2021: 68.2,
    militarySpendingBlnUsd2023: 27.2, activeMilitaryThousands2023: 68, internetUsersPct2022: 94.0,
  },
  ng: {
    officialName: 'Nigeriya Federativ Respublikasi',
    subregion: 'G‘arbiy Afrika',
    languages: 'Ingliz tili (rasmiy), Xausa, Yoruba, Igbo',
    currency: 'Nayra (NGN)',
    government: 'Federativ prezidentlik respublikasi',
    incomeGroup: 'O‘rtadan quyi',
    climateZone: 'Janubda nam tropik, shimolda quruq savanna (Sahel) iqlimi',
    biomes: 'Niger deltasi mangrov o‘rmonlari va Sudan savannasi',
    historyHighlight: '1960-yilda mustaqillikka erishgan Afrikaning eng ko‘p aholili davlati.',
    landmarks: ['Zuma qoyasi', 'Niger daryosi deltasi', 'Yankari qo‘riqxonasi'],
    gdpNominalBlnUsd2023: 362.8, gdpPerCapitaUsd2023: 1621, hdi2022: 0.548, urbanPct2023: 54.3,
    lifeExpectancy2022: 53.6, forestPct2021: 23.5, co2PerCapitaTons2022: 0.6, renewableElecPct2021: 22.8,
    activeMilitaryThousands2023: 135, internetUsersPct2022: 39.2,
  },
  za: {
    officialName: 'Janubiy Afrika Respublikasi',
    subregion: 'Janubiy Afrika',
    languages: '12 rasmiy til (Zulu, Kosa, Afrikaans, Ingliz va b.)',
    currency: 'Janubiy Afrika rendi (ZAR)',
    government: 'Parlamentar respublika',
    incomeGroup: 'O‘rtadan yuqori',
    climateZone: 'G‘arbda yarim cho‘l, sharqda subtropik, Keyptaunda O‘rta yer dengizi tipidagi iqlim',
    biomes: 'Savanna, Velddashtlari, Fynbos butazorlari va Kalahari',
    historyHighlight: 'Uchta poytaxtli noyob davlat; 1994-yilda demokratik saylovlar o‘tkazilgan.',
    landmarks: ['Stol tog‘i (Keyptaun)', 'Kryuger milliy bog‘i', 'Drakensberg'],
    gdpNominalBlnUsd2023: 377.8, gdpPerCapitaUsd2023: 6253, hdi2022: 0.717, urbanPct2023: 68.8,
    lifeExpectancy2022: 61.5, forestPct2021: 14.0, co2PerCapitaTons2022: 6.7, renewableElecPct2021: 9.8,
    internetUsersPct2022: 74.7,
  },
  ae: {
    officialName: 'Birlashgan Arab Amirliklari',
    subregion: 'G‘arbiy Osiyo',
    languages: 'Arab tili',
    currency: 'BAA dirhami (AED)',
    government: '7 amirlikdan iborat federativ monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Issiq subtropik cho‘l iqlimi',
    biomes: 'Qumli cho‘l barxanlari va Fors qo‘ltig‘i sohillari',
    historyHighlight: '1971-yilda yetti amirlikning birlashuvi bilan tashkil topgan.',
    landmarks: ['Burj Xalifa', 'Liva vohasi', 'Xajar tog‘lari'],
    gdpNominalBlnUsd2023: 504.2, gdpPerCapitaUsd2023: 52976, hdi2022: 0.937, urbanPct2023: 87.8,
    lifeExpectancy2022: 79.2, forestPct2021: 4.5, co2PerCapitaTons2022: 21.8, renewableElecPct2021: 4.5,
    internetUsersPct2022: 100.0,
  },
  no: {
    officialName: 'Norvegiya Qirolligi',
    subregion: 'Shimoliy Yevropa',
    languages: 'Norveg tili',
    currency: 'Norvegiya kronasi (NOK)',
    government: 'Unitar parlamentar konstitutsiyaviy monarxiya',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Golfstrim tufayli yumshoq sohil dengiz iqlimi, ichki qismda subarktik',
    biomes: 'Boreal ignabargli o‘rmonlar, tog‘ tundrasi va chuqur fyordlar',
    historyHighlight: '1905-yilda mustaqil qirollik sifatida ajralib chiqqan; yashil gidroenergetika yetakchisi.',
    landmarks: ['Geyranger-fyord', 'Shpitsbergen', 'Prekestulen'],
    gdpNominalBlnUsd2023: 485.5, gdpPerCapitaUsd2023: 87925, hdi2022: 0.966, urbanPct2023: 84.0,
    lifeExpectancy2022: 83.4, forestPct2021: 33.4, co2PerCapitaTons2022: 7.5, renewableElecPct2021: 98.5,
    internetUsersPct2022: 99.0,
  },
  ch: {
    officialName: 'Shveysariya Konfederatsiyasi',
    subregion: 'G‘arbiy Yevropa',
    languages: 'Nemis, Fransuz, Italyan, Retoroman',
    currency: 'Shveysariya franki (CHF)',
    government: 'Federativ direktoriyaviy respublika',
    incomeGroup: 'Yuqori daromadli',
    climateZone: 'Mo‘tadil va Alp baland tog‘ iqlimi',
    biomes: 'Alp yaylovlari, ignabargli o‘rmonlar va muzliklar',
    historyHighlight: '1291-yildan boshlangan konfederatsiya an’anasi va xalqaro betaraflik siyosati.',
    landmarks: ['Matterhorn cho‘qqisi', 'Jeneva ko‘li', 'Yungfrau'],
    gdpNominalBlnUsd2023: 884.9, gdpPerCapitaUsd2023: 99995, hdi2022: 0.967, urbanPct2023: 74.2,
    lifeExpectancy2022: 84.3, forestPct2021: 32.1, co2PerCapitaTons2022: 4.0, renewableElecPct2021: 61.5,
    internetUsersPct2022: 96.6,
  },
};

function defaultSubregion(c: CountryData): string {
  switch (c.continent) {
    case 'Asia':
      return 'Osiyo mintaqasi';
    case 'Europe':
      return 'Yevropa mintaqasi';
    case 'Africa':
      return 'Afrika mintaqasi';
    case 'North America':
      return 'Shimoliy Amerika';
    case 'South America':
      return 'Janubiy Amerika';
    case 'Australia and Oceania':
      return 'Avstraliya va Okeaniya';
    default:
      return 'Antarktida';
  }
}

function defaultClimate(c: CountryData): string {
  const absLat = Math.abs(c.coords[1]);
  if (absLat < 12) return 'Ekvatorial va subekvatorial tropik iqlim';
  if (absLat < 26) return 'Tropik va subtropik iqlim';
  if (absLat < 52) return 'Mo‘tadil (dengiz yoki kontinental) iqlim';
  if (absLat < 66.5) return 'Salqin mo‘tadil va subarktik iqlim';
  return 'Qutb (arktik / antarktik) iqlimi';
}

export function getCountryEncyclopedia(country: CountryData): CountryEncyclopediaProfile {
  const extra = CURATED_EXTRAS[country.iso2];
  const metric = COUNTRY_METRICS[country.iso2];
  const iso3 = ISO2_TO_ISO3[country.iso2] || country.iso2.toUpperCase();

  return {
    iso2: country.iso2,
    iso3,
    officialName: extra?.officialName || country.name,
    subregion: extra?.subregion || defaultSubregion(country),
    languages: extra?.languages || 'Ma’lumot mavjud emas',
    currency: extra?.currency || 'Ma’lumot mavjud emas',
    government: extra?.government || 'Suveren davlat',
    incomeGroup: extra?.incomeGroup || null,
    climateZone: extra?.climateZone || defaultClimate(country),
    biomes: extra?.biomes || 'Mintaqaga xos tabiiy zona va o‘simlik qoplami',
    historyHighlight:
      extra?.historyHighlight ||
      `${country.name} geografik va madaniy merosi bilan mintaqasida muhim o‘rin tutadi.`,
    landmarks:
      extra?.landmarks ||
      (metric ? [metric.highestPoint.name, metric.majorRiverOrWater] : [country.capital]),
    areaKm2: metric ? metric.areaKm2 : null,
    population2024M: metric ? metric.popMillions2024 : null,
    gdpNominalBlnUsd2023: extra?.gdpNominalBlnUsd2023 ?? null,
    gdpPerCapitaUsd2023: extra?.gdpPerCapitaUsd2023 ?? null,
    hdi2022: extra?.hdi2022 ?? null,
    urbanPct2023: extra?.urbanPct2023 ?? null,
    lifeExpectancy2022: extra?.lifeExpectancy2022 ?? null,
    forestPct2021: extra?.forestPct2021 ?? null,
    co2PerCapitaTons2022: extra?.co2PerCapitaTons2022 ?? null,
    renewableElecPct2021: extra?.renewableElecPct2021 ?? null,
    militarySpendingBlnUsd2023: extra?.militarySpendingBlnUsd2023 ?? null,
    activeMilitaryThousands2023: extra?.activeMilitaryThousands2023 ?? null,
    internetUsersPct2022: extra?.internetUsersPct2022 ?? null,
  };
}

export const CONTINENT_LIST_FOR_FILTER: ContinentName[] = [
  'Asia',
  'Europe',
  'Africa',
  'North America',
  'South America',
  'Australia and Oceania',
  'Antarctica',
];
