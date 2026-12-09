import { ContinentName } from '../../types/game';

export interface OceanSeaRecord {
  id: string;
  name: string;
  kind: 'okean' | 'dengiz' | 'bo‘g‘oz' | 'kanal';
  areaOrWidth: string;
  maxDepthM?: number;
  coords: [number, number];
  fact: string;
}

export interface MountainRecord {
  id: string;
  name: string;
  elevationM: number;
  range: string;
  country: string;
  countryIso2?: string;
  continent: ContinentName;
  coords: [number, number];
  fact: string;
}

export interface WaterBodyRecord {
  id: string;
  name: string;
  kind: 'daryo' | 'ko‘l';
  metricValue: number; // length in km for river, area in km2 for lake
  metricLabel: string;
  maxDepthM?: number;
  continent: ContinentName;
  countries: string;
  coords: [number, number];
  fact: string;
}

export interface LandformRecord {
  id: string;
  name: string;
  kind: 'cho‘l' | 'tekislik' | 'yassitog‘lik';
  areaOrElevLabel: string;
  continent: ContinentName;
  region: string;
  coords: [number, number];
  fact: string;
}

export interface VolcanoSeismicRecord {
  id: string;
  name: string;
  kind: 'vulqon' | 'seysmik kamar';
  elevationM?: number;
  location: string;
  continent: ContinentName;
  coords: [number, number];
  fact: string;
}

export interface CityEconomicRecord {
  id: string;
  name: string;
  country: string;
  countryIso2: string;
  continent: ContinentName;
  metroPopMillions2024: number;
  utcOffset: number;
  economicRole: string;
  coords: [number, number];
  fact: string;
}

export const OCEANS_AND_SEAS: OceanSeaRecord[] = [
  {
    id: 'pacific',
    name: 'Tinch okeani',
    kind: 'okean',
    areaOrWidth: '165,2 mln km²',
    maxDepthM: 10984,
    coords: [-150, 0],
    fact: 'Yer yuzidagi eng katta va eng chuqur okean bo‘lib, barcha materiklar yig‘indisidan ham katta maydonni egallaydi.',
  },
  {
    id: 'atlantic',
    name: 'Atlantika okeani',
    kind: 'okean',
    areaOrWidth: '106,5 mln km²',
    maxDepthM: 8376,
    coords: [-35, 15],
    fact: 'Amerika va Yevropa-Afrikani ajratib turadi; tubidan eng uzun suvosti tog‘ tizmasi — O‘rta Atlantika tizmasi o‘tadi.',
  },
  {
    id: 'indian',
    name: 'Hind okeani',
    kind: 'okean',
    areaOrWidth: '70,6 mln km²',
    maxDepthM: 7290,
    coords: [75, -18],
    fact: 'Asosan Janubiy va Sharqiy yarimsharda joylashgan eng iliq okean; mavsumiy musson shamollari bilan ajralib turadi.',
  },
  {
    id: 'southern',
    name: 'Janubiy okean',
    kind: 'okean',
    areaOrWidth: '21,9 mln km²',
    maxDepthM: 7434,
    coords: [0, -65],
    fact: 'Antarktida qit’asini 60° janubiy kenglikdan janubda o‘rab turuvchi dunyoning beshinchi okeani.',
  },
  {
    id: 'arctic',
    name: 'Shimoliy Muz okeani',
    kind: 'okean',
    areaOrWidth: '15,5 mln km²',
    maxDepthM: 5450,
    coords: [0, 82],
    fact: 'Dunyodagi eng kichik va eng sayoz okean bo‘lib, katta qismi mavsumiy dengiz muzlari bilan qoplanadi.',
  },
  {
    id: 'mediterranean',
    name: 'O‘rta yer dengizi',
    kind: 'dengiz',
    areaOrWidth: '2,5 mln km²',
    maxDepthM: 5267,
    coords: [18, 35],
    fact: 'Yevropa, Afrika va Osiyo o‘rtasida joylashgan; Atlantikaga tor Gibraltar bo‘g‘ozi orqali tutashadi.',
  },
  {
    id: 'red-sea',
    name: 'Qizil dengiz',
    kind: 'dengiz',
    areaOrWidth: '438 ming km²',
    maxDepthM: 3040,
    coords: [38, 20],
    fact: 'Afrika va Arabiston yarimoroli o‘rtasidagi rift zonasida joylashgan eng sho‘r va iliq dengizlardan biri.',
  },
  {
    id: 'black-sea',
    name: 'Qora dengiz',
    kind: 'dengiz',
    areaOrWidth: '436 ming km²',
    maxDepthM: 2212,
    coords: [34, 43],
    fact: '200 metrdan chuqur qatlamida kislorod yo‘qligi sababli vodorod sulfidga boy o‘ziga xos ichki dengiz.',
  },
  {
    id: 'bering-strait',
    name: 'Bering bo‘g‘ozi',
    kind: 'bo‘g‘oz',
    areaOrWidth: 'kengligi ~85 km',
    coords: [-169, 66],
    fact: 'Osiyo (Rossiya) va Shimoliy Amerika (AQSh, Alyaska)ni ajratib, Tinch va Shimoliy Muz okeanlarini bog‘laydi.',
  },
  {
    id: 'gibraltar',
    name: 'Gibraltar bo‘g‘ozi',
    kind: 'bo‘g‘oz',
    areaOrWidth: 'eng tor joyi ~14 km',
    coords: [-5.6, 35.9],
    fact: 'Ispaniya va Marokash orasida joylashib, Atlantika okeani bilan O‘rta yer dengizini tutashtiradi.',
  },
  {
    id: 'malacca',
    name: 'Malakka bo‘g‘ozi',
    kind: 'bo‘g‘oz',
    areaOrWidth: 'uzunligi ~800 km',
    coords: [101, 2.5],
    fact: 'Malakka yarimoroli va Sumatra oroli o‘rtasida joylashgan; Hind va Tinch okeanlari orasidagi asosiy yuk yo‘li.',
  },
  {
    id: 'suez',
    name: 'Suvaysh kanali',
    kind: 'kanal',
    areaOrWidth: 'uzunligi 193 km',
    coords: [32.3, 30.6],
    fact: '1869-yilda Misrda ochilgan sun’iy suv yo‘li bo‘lib, O‘rta yer va Qizil dengizlarni shlyuzsiz bog‘laydi.',
  },
  {
    id: 'panama',
    name: 'Panama kanali',
    kind: 'kanal',
    areaOrWidth: 'uzunligi 82 km',
    coords: [-79.9, 9.1],
    fact: '1914-yilda ochilgan; Panama bo‘ynini kesib o‘tib, Atlantika va Tinch okeanlarini shlyuz tizimi bilan bog‘laydi.',
  },
  {
    id: 'hormuz',
    name: 'Xormuz bo‘g‘ozi',
    kind: 'bo‘g‘oz',
    areaOrWidth: 'eng tor joyi ~39 km',
    coords: [56.3, 26.6],
    fact: 'Fors ko‘rfazini Ummon ko‘rfazi va Hind okeani bilan bog‘laydigan jahon energetika tranzit yo‘lagi.',
  },
];

export const MOUNTAINS: MountainRecord[] = [
  { id: 'everest', name: 'Everest (Jomolungma)', elevationM: 8849, range: 'Himolay', country: 'Nepal va Xitoy', countryIso2: 'np', continent: 'Asia', coords: [86.92, 27.98], fact: 'Dengiz sathidan 8 848,86 metr balandlikdagi Yer yuzining eng baland cho‘qqisi.' },
  { id: 'k2', name: 'K2 (Chogori)', elevationM: 8611, range: 'Qoraqurum', country: 'Pokiston va Xitoy', countryIso2: 'pk', continent: 'Asia', coords: [76.51, 35.88], fact: 'Dunyoning ikkinchi eng baland cho‘qqisi bo‘lib, murakkab tik qoyalari bilan tanilgan.' },
  { id: 'kangchenjunga', name: 'Kangchenjunga', elevationM: 8586, range: 'Himolay', country: 'Nepal va Hindiston', countryIso2: 'in', continent: 'Asia', coords: [88.14, 27.70], fact: 'Hindistonning eng baland cho‘qqisi va dunyoda uchinchi o‘rinda turadi.' },
  { id: 'lhotse', name: 'Lxotse', elevationM: 8516, range: 'Himolay', country: 'Nepal va Xitoy', countryIso2: 'np', continent: 'Asia', coords: [86.93, 27.96], fact: 'Everest bilan Janubiy dovon orqali bevosita tutashgan to‘rtinchi eng baland cho‘qqi.' },
  { id: 'somoniy', name: 'Ismoil Somoniy cho‘qqisi', elevationM: 7495, range: 'Pomir', country: 'Tojikiston', countryIso2: 'tj', continent: 'Asia', coords: [72.01, 38.94], fact: 'Markaziy Osiyodagi va Pomir tog‘larining eng baland nuqtasi.' },
  { id: 'pobeda', name: 'G‘alaba cho‘qqisi (Jengish)', elevationM: 7439, range: 'Tyan-Shan', country: 'Qirg‘iziston va Xitoy', countryIso2: 'kg', continent: 'Asia', coords: [80.13, 42.03], fact: 'Tyan-Shan tog‘ tizmasining eng baland cho‘qqisi va dunyodagi eng shimoliy yetti minglik.' },
  { id: 'khantengri', name: 'Xon Tangri', elevationM: 7010, range: 'Tyan-Shan', country: 'Qozog‘iston va Qirg‘iziston', countryIso2: 'kz', continent: 'Asia', coords: [80.17, 42.21], fact: 'Qozog‘istonning eng baland nuqtasi bo‘lib, piramida shaklidagi marmar cho‘qqisi bilan mashhur.' },
  { id: 'aconcagua', name: 'Akonkagua', elevationM: 6961, range: 'And', country: 'Argentina', countryIso2: 'ar', continent: 'South America', coords: [-70.01, -32.65], fact: 'Janubiy Amerika va butun G‘arbiy yarimsharning eng baland cho‘qqisi.' },
  { id: 'ojos', name: 'Oxos-del-Salado', elevationM: 6893, range: 'And', country: 'Chili va Argentina', countryIso2: 'cl', continent: 'South America', coords: [-68.54, -27.11], fact: 'Dunyodagi eng baland vulqon cho‘qqisi hisoblanadi.' },
  { id: 'chimborazo', name: 'Chimboraso', elevationM: 6263, range: 'And', country: 'Ekvador', countryIso2: 'ec', continent: 'South America', coords: [-78.81, -1.46], fact: 'Yer ekvatorda biroz qavariq bo‘lgani uchun Yer markazidan eng uzoq nuqta sanaladi.' },
  { id: 'denali', name: 'Denali (Mak-Kinli)', elevationM: 6190, range: 'Alyaska tizmasi', country: 'AQSh (Alyaska)', countryIso2: 'us', continent: 'North America', coords: [-151.0, 63.07], fact: 'Shimoliy Amerikaning eng baland cho‘qqisi.' },
  { id: 'kilimanjaro', name: 'Kilimanjaro', elevationM: 5895, range: 'Sharqiy Afrika yorig‘i', country: 'Tanzaniya', countryIso2: 'tz', continent: 'Africa', coords: [37.35, -3.07], fact: 'Afrikaning eng baland cho‘qqisi va dunyodagi eng baland alohida turgan vulqon tog‘i.' },
  { id: 'elbrus', name: 'Elbrus', elevationM: 5642, range: 'Katta Kavkaz', country: 'Rossiya', countryIso2: 'ru', continent: 'Europe', coords: [42.44, 43.35], fact: 'Yevropaning geografik chegarasidagi eng baland cho‘qqi (ikki boshli so‘ngan vulqon).' },
  { id: 'damavand', name: 'Damovand', elevationM: 5610, range: 'Elburs', country: 'Eron', countryIso2: 'ir', continent: 'Asia', coords: [52.11, 35.95], fact: 'Osiyodagi eng baland vulqon va Eronning eng baland nuqtasi.' },
  { id: 'ararat', name: 'Ararat (Ag‘ri)', elevationM: 5137, range: 'Arman tog‘ligi', country: 'Turkiya', countryIso2: 'tr', continent: 'Asia', coords: [44.29, 39.70], fact: 'Turkiyaning eng baland cho‘qqisi bo‘lib, qorli konussimon vulqondir.' },
  { id: 'vinson', name: 'Vinson massivi', elevationM: 4892, range: 'Ellsvort tog‘lari', country: 'Antarktida', continent: 'Antarctica', coords: [-85.61, -78.52], fact: 'Antarktida materigining eng baland nuqtasi.' },
  { id: 'puncakjaya', name: 'Puncak Jaya (Karstens)', elevationM: 4884, range: 'Sudirman', country: 'Indoneziya', countryIso2: 'id', continent: 'Australia and Oceania', coords: [137.18, -4.08], fact: 'Okeaniya mintaqasidagi va dunyo orollaridagi eng baland cho‘qqi.' },
  { id: 'montblanc', name: 'Monblan', elevationM: 4808, range: 'Alp tog‘lari', country: 'Fransiya va Italiya', countryIso2: 'fr', continent: 'Europe', coords: [6.86, 45.83], fact: 'G‘arbiy Yevropa va Alp tog‘larining eng baland cho‘qqisi.' },
  { id: 'hazratisulton', name: 'Hazrati Sulton cho‘qqisi', elevationM: 4643, range: 'Hisor tizmasi', country: 'O‘zbekiston va Tojikiston', countryIso2: 'uz', continent: 'Asia', coords: [68.25, 38.95], fact: 'O‘zbekiston hududidagi eng baland nuqta (Surxondaryo viloyati chegarasida).' },
  { id: 'fuji', name: 'Fuji tog‘i', elevationM: 3776, range: 'Honshu', country: 'Yaponiya', countryIso2: 'jp', continent: 'Asia', coords: [138.73, 35.36], fact: 'Yaponiyaning eng baland cho‘qqisi va simmetrik stratovulqon ramzi.' },
  { id: 'kosciuszko', name: 'Kosyushko cho‘qqisi', elevationM: 2228, range: 'Avstraliya Alplari', country: 'Avstraliya', countryIso2: 'au', continent: 'Australia and Oceania', coords: [148.26, -36.45], fact: 'Avstraliya materigining eng baland cho‘qqisi.' },
];

export const RIVERS_AND_LAKES: WaterBodyRecord[] = [
  { id: 'nile', name: 'Nil daryosi', kind: 'daryo', metricValue: 6650, metricLabel: '6 650 km', continent: 'Africa', countries: 'Uganda, Sudan, Misr va b.', coords: [31.2, 26.8], fact: 'Afrikani janubdan shimolga kesib o‘tib O‘rta yer dengiziga quyiladigan dunyoning eng uzun daryolaridan biri.' },
  { id: 'amazon', name: 'Amazonka daryosi', kind: 'daryo', metricValue: 6400, metricLabel: '6 400 km', continent: 'South America', countries: 'Peru, Kolumbiya, Braziliya', coords: [-60.0, -3.1], fact: 'Suv sarfi va havza maydoni bo‘yicha dunyodagi mutlaq eng sersuv daryo.' },
  { id: 'yangtze', name: 'Yanszi daryosi', kind: 'daryo', metricValue: 6300, metricLabel: '6 300 km', continent: 'Asia', countries: 'Xitoy', coords: [114.3, 30.6], fact: 'Osiyodagi eng uzun daryo bo‘lib, faqat bitta davlat hududidan oqib o‘tadi.' },
  { id: 'mississippi', name: 'Missisipi-Missuri', kind: 'daryo', metricValue: 6275, metricLabel: '6 275 km', continent: 'North America', countries: 'AQSh', coords: [-90.2, 35.1], fact: 'Shimoliy Amerikaning eng yirik daryo tizimi bo‘lib, Meksika ko‘rfaziga quyiladi.' },
  { id: 'yenisei', name: 'Yenisey daryosi', kind: 'daryo', metricValue: 5539, metricLabel: '5 539 km', continent: 'Asia', countries: 'Mo‘g‘uliston va Rossiya', coords: [88.0, 62.0], fact: 'Shimoliy Muz okeani (Kara dengizi) havzasidagi eng sersuv daryo tizimi.' },
  { id: 'yellow', name: 'Xuanxe (Sariq daryo)', kind: 'daryo', metricValue: 5464, metricLabel: '5 464 km', continent: 'Asia', countries: 'Xitoy', coords: [113.6, 34.8], fact: 'Lyoss cho‘kindilari sababli sarg‘ish tusda oquvchi Xitoyning ikkinchi eng uzun daryosi.' },
  { id: 'congo', name: 'Kongo daryosi', kind: 'daryo', metricValue: 4700, metricLabel: '4 700 km', continent: 'Africa', countries: 'Kongo DR va Kongo Resp.', coords: [18.0, 0.5], fact: 'Ekvator chizig‘ini ikki marta kesib o‘tadigan dunyodagi yagona yirik daryo va eng chuqur daryo.' },
  { id: 'mekong', name: 'Mekong daryosi', kind: 'daryo', metricValue: 4350, metricLabel: '4 350 km', continent: 'Asia', countries: 'Xitoy, Myanma, Laos, Tailand, Kambodja, Vyetnam', coords: [105.5, 13.0], fact: 'Janubi-Sharqiy Osiyoning 6 davlatini suv va baliq resurslari bilan ta’minlovchi muhim daryo.' },
  { id: 'volga', name: 'Volga daryosi', kind: 'daryo', metricValue: 3530, metricLabel: '3 530 km', continent: 'Europe', countries: 'Rossiya', coords: [46.0, 51.5], fact: 'Yevropaning eng uzun va eng sersuv daryosi; oqimsiz Kaspiy dengiziga quyiladi.' },
  { id: 'indus', name: 'Hind daryosi', kind: 'daryo', metricValue: 3180, metricLabel: '3 180 km', continent: 'Asia', countries: 'Xitoy, Hindiston, Pokiston', coords: [68.4, 26.2], fact: 'Pokiston qishloq xo‘jaligining bosh tomiri bo‘lib, Arabiston dengiziga quyiladi.' },
  { id: 'danube', name: 'Dunay daryosi', kind: 'daryo', metricValue: 2850, metricLabel: '2 850 km', continent: 'Europe', countries: 'Germaniya, Avstriya, Vengriya, Serbiya, Ruminiya va b. (10 davlat)', coords: [19.0, 47.5], fact: 'Dunyodagi eng ko‘p — 10 ta davlat hududidan oqib o‘tadigan daryo (4 ta poytaxtdan o‘tadi).' },
  { id: 'zambezi', name: 'Zambezi daryosi', kind: 'daryo', metricValue: 2574, metricLabel: '2 574 km', continent: 'Africa', countries: 'Zambiya, Zimbabve, Mozambik va b.', coords: [25.8, -17.9], fact: 'Unda dunyoning eng mashhur sharsharalaridan biri — Viktoriya sharsharasi joylashgan.' },
  { id: 'amudarya', name: 'Amudaryo', kind: 'daryo', metricValue: 2540, metricLabel: '2 540 km', continent: 'Asia', countries: 'Tojikiston, Afg‘oniston, O‘zbekiston, Turkmaniston', coords: [62.2, 40.5], fact: 'Markaziy Osiyoning eng sersuv daryosi; Panj va Vaxsh daryolarining qo‘shilishidan hosil bo‘ladi.' },
  { id: 'syrdarya', name: 'Sirdaryo', kind: 'daryo', metricValue: 2212, metricLabel: '2 212 km', continent: 'Asia', countries: 'Qirg‘iziston, O‘zbekiston, Tojikiston, Qozog‘iston', coords: [68.7, 41.2], fact: 'Norin va Qoradaryo qo‘shilishidan boshlanib, Farg‘ona vodiysidan oqib o‘tuvchi Markaziy Osiyo daryosi.' },
  { id: 'caspian', name: 'Kaspiy dengizi (ko‘li)', kind: 'ko‘l', metricValue: 371000, metricLabel: '371 000 km²', maxDepthM: 1025, continent: 'Asia', countries: 'Qozog‘iston, Rossiya, Ozarbayjon, Eron, Turkmaniston', coords: [51.0, 42.0], fact: 'Yer yuzidagi maydoni eng katta yopiq suv havzasi (ko‘l); suvi kam sho‘r.' },
  { id: 'superior', name: 'Yuqori ko‘l (Superior)', kind: 'ko‘l', metricValue: 82100, metricLabel: '82 100 km²', maxDepthM: 406, continent: 'North America', countries: 'AQSh va Kanada', coords: [-87.5, 47.7], fact: 'Maydoni bo‘yicha dunyodagi eng katta chuchuk suvli ko‘l (Shimoliy Amerika Buyuk ko‘llaridan biri).' },
  { id: 'victoria-lake', name: 'Viktoriya ko‘li', kind: 'ko‘l', metricValue: 68800, metricLabel: '68 800 km²', maxDepthM: 84, continent: 'Africa', countries: 'Tanzaniya, Uganda, Keniya', coords: [33.0, -1.0], fact: 'Afrikadagi eng katta va dunyoda ikkinchi eng katta chuchuk suvli ko‘l.' },
  { id: 'baikal', name: 'Baykal ko‘li', kind: 'ko‘l', metricValue: 31722, metricLabel: '31 722 km²', maxDepthM: 1642, continent: 'Asia', countries: 'Rossiya (Sibir)', coords: [108.0, 53.5], fact: '1 642 m chuqurlikdagi dunyodagi eng chuqur ko‘l va suyuq chuchuk suv hajmi bo‘yicha 1-o‘rinda.' },
  { id: 'tanganyika', name: 'Tanganika ko‘li', kind: 'ko‘l', metricValue: 32900, metricLabel: '32 900 km²', maxDepthM: 1470, continent: 'Africa', countries: 'Tanzaniya, Kongo DR, Burundi, Zambiya', coords: [29.5, -6.2], fact: 'Dunyodagi eng uzun chuchuk suvli ko‘l va chuqurligi bo‘yicha Baykaldan keyin 2-o‘rinda.' },
  { id: 'issyk-kul', name: 'Issiqko‘l', kind: 'ko‘l', metricValue: 6236, metricLabel: '6 236 km²', maxDepthM: 668, continent: 'Asia', countries: 'Qirg‘iziston', coords: [77.3, 42.4], fact: 'Tyan-Shan tog‘larida 1 607 m balandlikda joylashgan, qishda muzlamaydigan yirik tog‘ ko‘li.' },
  { id: 'titicaca', name: 'Titikaka ko‘li', kind: 'ko‘l', metricValue: 8372, metricLabel: '8 372 km²', maxDepthM: 281, continent: 'South America', countries: 'Peru va Boliviya', coords: [-69.3, -15.8], fact: '3 812 m balandlikda joylashgan dunyodagi eng baland kemalar qatnaydigan yirik ko‘l.' },
  { id: 'dead-sea', name: 'O‘lik dengiz', kind: 'ko‘l', metricValue: 605, metricLabel: '605 km²', maxDepthM: 304, continent: 'Asia', countries: 'Iordaniya va Isroil/Falastin', coords: [35.5, 31.5], fact: 'Sohili dengiz sathidan qariyb 430 m pastda joylashgan quruqlikdagi eng past nuqta va sho‘rligi ~34%.' },
];

export const DESERTS_PLAINS_PLATEAUS: LandformRecord[] = [
  { id: 'sahara', name: 'Sahroi Kabir', kind: 'cho‘l', areaOrElevLabel: '9,2 mln km²', continent: 'Africa', region: 'Shimoliy Afrika', coords: [13.0, 23.0], fact: 'Dunyodagi eng katta issiq cho‘l bo‘lib, 10 dan ortiq Afrika davlati hududini qamrab oladi.' },
  { id: 'arabian', name: 'Arabiston cho‘li', kind: 'cho‘l', areaOrElevLabel: '2,3 mln km²', continent: 'Asia', region: 'Arabiston yarimoroli', coords: [47.0, 22.0], fact: 'Rub-al-Xoli dunyodagi eng yirik uzluksiz qumli cho‘l qismini tashkil etadi.' },
  { id: 'gobi', name: 'Gobi cho‘li', kind: 'cho‘l', areaOrElevLabel: '1,3 mln km²', continent: 'Asia', region: 'Mo‘g‘uliston va Xitoy', coords: [104.0, 43.0], fact: 'Himolayning yomg‘ir soyasi ta’sirida hosil bo‘lgan sovuq qishli kontinental cho‘l.' },
  { id: 'kalahari', name: 'Kalahari cho‘li', kind: 'cho‘l', areaOrElevLabel: '900 ming km²', continent: 'Africa', region: 'Botsvana, Namibiya, JAR', coords: [22.0, -23.5], fact: 'Janubiy Afrikaning yarim cho‘l va qumli havzasi; Okavango ichki deltasi shu hududda.' },
  { id: 'atacama', name: 'Atakama cho‘li', kind: 'cho‘l', areaOrElevLabel: '105 ming km²', continent: 'South America', region: 'Shimoliy Chili', coords: [-69.5, -24.5], fact: 'Gumboldt sovuq oqimi va And tog‘lari tufayli dunyodagi eng qurg‘oqchil qutbsiz cho‘l.' },
  { id: 'namib', name: 'Namib cho‘li', kind: 'cho‘l', areaOrElevLabel: '81 ming km²', continent: 'Africa', region: 'Namibiya sohili', coords: [15.2, -24.7], fact: 'Bengela sovuq oqimi ta’sirida paydo bo‘lgan qadimiy sohilbo‘yi tumanli cho‘li.' },
  { id: 'kyzylkum', name: 'Qizilqum cho‘li', kind: 'cho‘l', areaOrElevLabel: '298 ming km²', continent: 'Asia', region: 'O‘zbekiston, Qozog‘iston, Turkmaniston', coords: [63.5, 42.0], fact: 'Amudaryo va Sirdaryo oralig‘idagi ulkan qumli cho‘l; oltin va uran konlariga boy.' },
  { id: 'karakum', name: 'Qoraqum cho‘li', kind: 'cho‘l', areaOrElevLabel: '350 ming km²', continent: 'Asia', region: 'Turkmaniston', coords: [59.5, 39.5], fact: 'Turkmaniston hududining katta qismini egallagan va Darvaza gaz krateri joylashgan cho‘l.' },
  { id: 'taklamakan', name: 'Taklamakon cho‘li', kind: 'cho‘l', areaOrElevLabel: '337 ming km²', continent: 'Asia', region: 'Tarim havzasi (Xitoy)', coords: [83.0, 39.0], fact: 'Kunlun va Tyan-Shan tog‘lari orasida joylashgan ko‘chma barxanli cho‘l.' },
  { id: 'great-victoria', name: 'Katta Viktoriya cho‘li', kind: 'cho‘l', areaOrElevLabel: '348 ming km²', continent: 'Australia and Oceania', region: 'Avstraliya', coords: [129.0, -29.0], fact: 'Avstraliya materigidagi eng katta cho‘l.' },
  { id: 'amazon-basin', name: 'Amazonka pasttekisligi', kind: 'tekislik', areaOrElevLabel: '5,5 mln km²', continent: 'South America', region: 'Braziliya va Peru', coords: [-62.0, -4.0], fact: 'Dunyodagi eng katta tekislik va ekvatorial tropik o‘rmon hududi.' },
  { id: 'west-siberia', name: 'G‘arbiy Sibir tekisligi', kind: 'tekislik', areaOrElevLabel: '2,6 mln km²', continent: 'Asia', region: 'Ural va Yenisey oralig‘i', coords: [75.0, 60.0], fact: 'Dunyo bo‘yicha eng yassi va botqoqlashgan ulkan tekisliklardan biri; neft-gazga boy.' },
  { id: 'turan', name: 'Turon pasttekisligi', kind: 'tekislik', areaOrElevLabel: '1,9 mln km²', continent: 'Asia', region: 'O‘zbekiston, Qozog‘iston, Turkmaniston', coords: [62.0, 43.0], fact: 'Markaziy Osiyoning g‘arbiy qismida Orol havzasi va Qizilqum-Qoraqumni qamrab olgan pasttekislik.' },
  { id: 'great-plains', name: 'Buyuk tekisliklar', kind: 'tekislik', areaOrElevLabel: '1,3 mln km²', continent: 'North America', region: 'AQSh va Kanada', coords: [-101.0, 41.0], fact: 'Qoyali tog‘larning sharqidagi preriya (dasht) mintaqasi; yirik g‘alla va chorvachilik hududi.' },
  { id: 'indo-gangetic', name: 'Hind-Gang tekisligi', kind: 'tekislik', areaOrElevLabel: '700 ming km²', continent: 'Asia', region: 'Hindiston, Pokiston, Bangladesh', coords: [78.0, 27.0], fact: 'Himolay daryolari cho‘kindilaridan hosil bo‘lgan, dunyoda aholi eng zich yashaydigan tekisliklardan.' },
  { id: 'tibetan', name: 'Tibet yassitog‘ligi', kind: 'yassitog‘lik', areaOrElevLabel: 'o‘rtacha bal. >4 500 m', continent: 'Asia', region: 'Xitoy (Tibet)', coords: [88.0, 32.0], fact: '«Dunyo tomi» deb ataladi; dunyodagi eng baland va eng katta yassitog‘lik (2,5 mln km²).' },
  { id: 'deccan', name: 'Dekan yassitog‘ligi', kind: 'yassitog‘lik', areaOrElevLabel: '600 m o‘rtacha bal.', continent: 'Asia', region: 'Janubiy Hindiston', coords: [77.0, 17.0], fact: 'Hindiston yarimorolining markaziy va janubiy qismini egallagan qadimiy bazalt platosi.' },
  { id: 'ethiopian', name: 'Efiopiya yassitog‘ligi', kind: 'yassitog‘lik', areaOrElevLabel: '2 000–3 500 m', continent: 'Africa', region: 'Efiopiya', coords: [39.0, 9.0], fact: '«Afrika tomi» deb nomlanadi; Moviy Nil daryosi shu yerdan boshlanadi.' },
  { id: 'ustiurt', name: 'Ustyurt platosi', kind: 'yassitog‘lik', areaOrElevLabel: '200 ming km²', continent: 'Asia', region: 'O‘zbekiston (Qoraqalpog‘iston) va Qozog‘iston', coords: [57.5, 43.5], fact: 'Orol va Kaspiy oralig‘idagi chinklar (tik jarliklar) bilan o‘ralgan gipsli plato.' },
  { id: 'altiplano', name: 'Altiplano platosi', kind: 'yassitog‘lik', areaOrElevLabel: '~3 750 m', continent: 'South America', region: 'Boliviya va Peru (And)', coords: [-68.0, -18.5], fact: 'Tibetdan keyin dunyodagi ikkinchi eng baland keng yassitog‘lik; Titikaka ko‘li shu yerda.' },
];

export const VOLCANOES_AND_ZONES: VolcanoSeismicRecord[] = [
  { id: 'ring-of-fire', name: 'Tinch okeani olov halqasi', kind: 'seysmik kamar', location: 'Tinch okeani qirg‘oqlari', continent: 'Asia', coords: [145.0, 35.0], fact: 'Dunyodagi faol vulqonlarning qariyb 75% i va kuchli zilzilalarning 80–90% i shu subduksiya zonasiga to‘g‘ri keladi.' },
  { id: 'alpine-belt', name: 'Alp-Himolay seysmik kamari', kind: 'seysmik kamar', location: 'O‘rta yer dengizi – Kavkaz – Markaziy Osiyo – Himolay', continent: 'Asia', coords: [69.2, 38.0], fact: 'Afrika va Hindiston plitalarining Yevrosiyo bilan to‘qnashuvi natijasida hosil bo‘lgan zilzila mintaqasi.' },
  { id: 'san-andreas', name: 'San-Andreas yorig‘i', kind: 'seysmik kamar', location: 'Kaliforniya (AQSh)', continent: 'North America', coords: [-120.5, 35.8], fact: 'Tinch okeani va Shimoliy Amerika plitalarining transform (sirpanma) chegarasi.' },
  { id: 'mauna-loa', name: 'Mauna-Loa', kind: 'vulqon', elevationM: 4169, location: 'Gavayi orollari (AQSh)', continent: 'North America', coords: [-155.6, 19.47], fact: 'Hajmi bo‘yicha Yer yuzidagi eng katta faol qalqonsimon vulqon.' },
  { id: 'kilauea', name: 'Kilauea', kind: 'vulqon', elevationM: 1247, location: 'Gavayi (AQSh)', continent: 'North America', coords: [-155.28, 19.41], fact: 'Okean ichidagi issiq nuqta (hotspot) ustida joylashgan eng faol vulqonlardan biri.' },
  { id: 'etna', name: 'Etna vulqoni', kind: 'vulqon', elevationM: 3357, location: 'Sitsiliya (Italiya)', continent: 'Europe', coords: [14.99, 37.75], fact: 'Yevropadagi eng baland va eng faol stratovulqon.' },
  { id: 'vesuvius', name: 'Vezuviy vulqoni', kind: 'vulqon', elevationM: 1281, location: 'Neapol yaqini (Italiya)', continent: 'Europe', coords: [14.42, 40.82], fact: 'Milodiy 79-yilda Pompey va Gerkulanum shaharlarini kul ostida qoldirgan mashhur vulqon.' },
  { id: 'krakatoa', name: 'Krakatau', kind: 'vulqon', elevationM: 813, location: 'Zond bo‘g‘ozi (Indoneziya)', continent: 'Asia', coords: [105.42, -6.10], fact: '1883-yildagi halokatli otilishi tarixdagi eng kuchli tovush va ulkan sunami keltirib chiqargan.' },
  { id: 'cotopaxi', name: 'Kotopaxi', kind: 'vulqon', elevationM: 5897, location: 'Ekvador (And)', continent: 'South America', coords: [-78.43, -0.68], fact: 'Janubiy Amerikadagi eng baland faol vulqonlardan biri.' },
  { id: 'eyjafjallajokull', name: 'Eyafyadlayyokudl', kind: 'vulqon', elevationM: 1651, location: 'Islandiya', continent: 'Europe', coords: [-19.62, 63.63], fact: '2010-yilda otilgan vulqon kuli Yevropada havo qatnovini bir necha kun to‘xtatib qo‘ygan.' },
  { id: 'nyiragongo', name: 'Nyiragongo', kind: 'vulqon', elevationM: 3470, location: 'Kongo DR', continent: 'Africa', coords: [29.25, -1.52], fact: 'Sharqiy Afrika rift vodiysida joylashgan, kraterida doimiy lava ko‘li mavjud faol vulqon.' },
  { id: 'erebus', name: 'Erebus vulqoni', kind: 'vulqon', elevationM: 3794, location: 'Ross oroli (Antarktida)', continent: 'Antarctica', coords: [167.15, -77.53], fact: 'Yer yuzidagi eng janubiy faol vulqon.' },
  { id: 'merapi', name: 'Merapi vulqoni', kind: 'vulqon', elevationM: 2930, location: 'Yava oroli (Indoneziya)', continent: 'Asia', coords: [110.44, -7.54], fact: 'Indoneziyadagi aholi zich hudud yonida joylashgan eng faol vulqon.' },
];

// 2024 data: BMT (UN World Urbanization Prospects / WPP 2024) & Global Financial Centres Index / UNCTAD
export const MAJOR_CITIES: CityEconomicRecord[] = [
  { id: 'tokyo', name: 'Tokio', country: 'Yaponiya', countryIso2: 'jp', continent: 'Asia', metroPopMillions2024: 37.1, utcOffset: 9, economicRole: 'Dunyodagi eng yirik aglomeratsiya va Osiyoning yetakchi moliya-texnologiya markazi', coords: [139.69, 35.69], fact: '2024-yil BMT ma’lumotlariga ko‘ra 37 milliondan ortiq aholisi bilan dunyodagi eng yirik shahar aglomeratsiyasi.' },
  { id: 'delhi', name: 'Dehli', country: 'Hindiston', countryIso2: 'in', continent: 'Asia', metroPopMillions2024: 33.8, utcOffset: 5.5, economicRole: 'Janubiy Osiyoning bosh siyosiy, ta’lim va xizmatlar markazi', coords: [77.21, 28.61], fact: '2024-yilda BMT baholashicha aholisi 33 milliondan oshgan dunyodagi ikkinchi eng yirik aglomeratsiya.' },
  { id: 'shanghai', name: 'Shanxay', country: 'Xitoy', countryIso2: 'cn', continent: 'Asia', metroPopMillions2024: 29.9, utcOffset: 8, economicRole: 'Dunyodagi eng yirik konteyner porti va Xitoy moliya poytaxti', coords: [121.47, 31.23], fact: 'Yanszi daryosi quyilishida joylashgan; yuk aylanmasi bo‘yicha dunyodagi 1-raqamli dengiz porti (2024).' },
  { id: 'saopaulo', name: 'San-Paulu', country: 'Braziliya', countryIso2: 'br', continent: 'South America', metroPopMillions2024: 22.8, utcOffset: -3, economicRole: 'Janubiy Amerikaning eng yirik sanoat va moliya poytaxti', coords: [-46.63, -23.55], fact: 'Janubiy yarimsharning aholisi eng ko‘p shahri (2024, BMT).' },
  { id: 'cairo', name: 'Qohira', country: 'Misr', countryIso2: 'eg', continent: 'Africa', metroPopMillions2024: 22.6, utcOffset: 2, economicRole: 'Afrika va Yaqin Sharqning yirik madaniy va iqtisodiy markazi', coords: [31.24, 30.04], fact: 'Nil deltasi boshlanishida joylashgan Afrikaning eng yirik megapolislaridan biri (2024, BMT).' },
  { id: 'mexicocity', name: 'Mexiko', country: 'Meksika', countryIso2: 'mx', continent: 'North America', metroPopMillions2024: 22.5, utcOffset: -6, economicRole: 'Lotin Amerikasining yirik sanoat, madaniyat va moliya markazi', coords: [-99.13, 19.43], fact: 'Shimoliy Amerikadagi aholisi eng ko‘p shahar aglomeratsiyasi (2024, BMT).' },
  { id: 'newyork', name: 'Nyu-York', country: 'AQSh', countryIso2: 'us', continent: 'North America', metroPopMillions2024: 19.0, utcOffset: -5, economicRole: 'Uoll-strit fond birjasi, BMT qarorgohi va global moliya poytaxti', coords: [-74.01, 40.71], fact: 'Gudzon daryosi bo‘yida joylashgan; dunyoning birinchi raqamli global moliya markazi (GFCI 2024).' },
  { id: 'london', name: 'London', country: 'Buyuk Britaniya', countryIso2: 'gb', continent: 'Europe', metroPopMillions2024: 9.7, utcOffset: 0, economicRole: 'Yevropaning bosh bank, sug‘urta va valyuta savdosi markazi', coords: [-0.12, 51.51], fact: 'Temza daryosi bo‘yida joylashgan; xalqaro valyuta savdosida dunyoda yetakchi (2024).' },
  { id: 'singapore', name: 'Singapur', country: 'Singapur', countryIso2: 'sg', continent: 'Asia', metroPopMillions2024: 5.8, utcOffset: 8, economicRole: 'Janubi-Sharqiy Osiyo dengiz logistikasi va fintech markazi', coords: [103.82, 1.35], fact: 'Malakka bo‘g‘ozi chorrahasida joylashgan dunyodagi eng yirik qayta yuklash porti.' },
  { id: 'dubai', name: 'Dubay', country: 'BAA', countryIso2: 'ae', continent: 'Asia', metroPopMillions2024: 3.7, utcOffset: 4, economicRole: 'Yaqin Sharqning aviatsiya, savdo va erkin iqtisodiy zonasi', coords: [55.27, 25.20], fact: 'Osiyo, Yevropa va Afrikani bog‘lovchi global havo yo‘llari chorrahasida joylashgan.' },
  { id: 'frankfurt', name: 'Frankfurt-Mayn', country: 'Germaniya', countryIso2: 'de', continent: 'Europe', metroPopMillions2024: 2.4, utcOffset: 1, economicRole: 'Yevropa Markaziy banki qarorgohi va Yevrohudud moliya markazi', coords: [8.68, 50.11], fact: 'Yevro valyutasini boshqaruvchi Yevropa Markaziy banki aynan shu shaharda joylashgan.' },
  { id: 'rotterdam', name: 'Rotterdam', country: 'Niderlandiya', countryIso2: 'nl', continent: 'Europe', metroPopMillions2024: 1.2, utcOffset: 1, economicRole: 'Yevropaning eng yirik dengiz porti («Yevropa darvozasi»)', coords: [4.47, 51.92], fact: 'Reyn va Maas daryolari deltasida joylashgan Yevropa Ittifoqidagi eng yirik yuk porti.' },
  { id: 'istanbul', name: 'Istanbul', country: 'Turkiya', countryIso2: 'tr', continent: 'Europe', metroPopMillions2024: 16.0, utcOffset: 3, economicRole: 'Ikki qit’a chorrahasidagi savdo, logistika va madaniyat markazi', coords: [28.98, 41.01], fact: 'Yevropa va Osiyo qit’alarining har ikkalasida joylashgan dunyodagi yagona yirik megapolis.' },
  { id: 'tashkent', name: 'Toshkent', country: 'O‘zbekiston', countryIso2: 'uz', continent: 'Asia', metroPopMillions2024: 3.1, utcOffset: 5, economicRole: 'Markaziy Osiyoning eng yirik shahri va mintaqaviy iqtisodiy markazi', coords: [69.24, 41.30], fact: 'Chirchiq daryosi vodiysida joylashgan; aholisi 3 milliondan oshgan Markaziy Osiyodagi eng yirik shahar (2024).' },
  { id: 'lagos', name: 'Lagos', country: 'Nigeriya', countryIso2: 'ng', continent: 'Africa', metroPopMillions2024: 16.5, utcOffset: 1, economicRole: 'G‘arbiy Afrikaning eng yirik porti, texnologik va savdo markazi', coords: [3.39, 6.45], fact: 'Sahroi Kabirdan janubdagi Afrikaning aholisi eng tez o‘sayotgan megapolisi (2024, BMT).' },
  { id: 'zurich', name: 'Syurix', country: 'Shveysariya', countryIso2: 'ch', continent: 'Europe', metroPopMillions2024: 1.4, utcOffset: 1, economicRole: 'Xalqaro bank xizmatlari va sug‘urta markazi', coords: [8.54, 47.37], fact: 'Shveysariyaning eng yirik iqtisodiy markazi (lekin poytaxti Bern hisoblanadi).' },
];
