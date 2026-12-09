import { ContinentName, DifficultyTier } from '../../types/game';

export interface TrueFalseSeed {
  id: string;
  prompt: string;
  correct: boolean;
  tier: DifficultyTier;
  hint: string;
  explanation: string;
  fact: string;
  dataSource?: string;
  coords?: [number, number];
}

export interface ChoiceSeed {
  id: string;
  prompt: string;
  options: [string, string, string, string]; // index 0 is ALWAYS correct before shuffling
  tier: DifficultyTier;
  hint: string;
  explanation: string;
  fact: string;
  dataSource?: string;
  coords?: [number, number];
  countryIso2?: string;
}

export interface MatchGroupSeed {
  id: string;
  leftHeader: string;
  rightHeader: string;
  tier: DifficultyTier;
  pairs: [string, string][];
  explanation: string;
  fact: string;
}

export interface OrderSeed {
  id: string;
  prompt: string;
  directionLabel: string;
  tier: DifficultyTier;
  // Ordered from first (correct rank 0) to last (rank 3)
  orderedItems: { label: string; detail: string }[];
  explanation: string;
  fact: string;
  dataSource?: string;
}

export const EXTRA_FLAG_FACTS: ChoiceSeed[] = [
  {
    id: 'flag-fact-uz',
    prompt: 'O‘zbekiston bayrog‘idagi 12 ta yulduz nimani anglatadi?',
    options: ['12 oy va mukammallik ramzi (qadimgi burjlar an’anasi)', '12 ta okean oqimini', '12 ta tog‘ cho‘qqisini', '12 ta daryo havzasini'],
    tier: 1,
    hint: 'Bayroqning moviy qismida yarim oy yonida joylashgan.',
    explanation: 'O‘zbekiston davlat bayrog‘idagi 12 ta oq yulduz yilning 12 oyi, mukammallik va qadimgi astronomiya an’analari ramzidir.',
    fact: 'Moviy rang — musaffo osmon va suv, oq — tinchlik, yashil — tabiat uyg‘onishi, ikki qizil chiziq esa hayotiy quvvat ramzidir.',
    coords: [64.5, 41.3],
    countryIso2: 'uz',
  },
  {
    id: 'flag-fact-np',
    prompt: 'Dunyodagi to‘g‘ri to‘rtburchak shaklida bo‘lmagan yagona suveren davlat bayrog‘i qaysi?',
    options: ['Nepal', 'Shveysariya', 'Butan', 'Vatikan'],
    tier: 2,
    hint: 'Ikki uchburchak vimfeldan tashkil topgan Himolay davlati bayrog‘i.',
    explanation: 'Nepal bayrog‘i Himolay tog‘ cho‘qqilarini eslatuvchi qo‘shaloq uchburchak shaklida ishlangan yagona milliy bayroqdir.',
    fact: 'Shveysariya va Vatikan bayroqlari esa to‘g‘ri to‘rtburchakning alohida turi — kvadrat (1:1) shaklidadir.',
    coords: [84.1, 28.4],
    countryIso2: 'np',
  },
  {
    id: 'flag-fact-ch',
    prompt: 'Qaysi ikki davlatning rasmiy bayroqlari kvadrat (1:1) shaklda tasdiqlangan?',
    options: ['Shveysariya va Vatikan', 'Avstriya va Daniya', 'Monako va Indoneziya', 'Norvegiya va Islandiya'],
    tier: 3,
    hint: 'Ikkalasi ham Yevropada joylashgan (biri Alp tog‘larida, ikkinchisi Rim ichida).',
    explanation: 'Shveysariya va Vatikan dunyodagi rasmiy proporsiyasi 1:1 (kvadrat) bo‘lgan ikki davlatdir.',
    fact: 'Qizil Xoch (Red Cross) xalqaro tashkiloti ramzi ham Shveysariya bayrog‘i ranglarining teskari ko‘rinishidan olingan.',
    coords: [8.2, 46.8],
    countryIso2: 'ch',
  },
  {
    id: 'flag-fact-dk',
    prompt: 'Dunyoda hanuzgacha amalda bo‘lgan eng qadimgi uzluksiz davlat bayrog‘i («Dannebrog») qaysi davlatga tegishli?',
    options: ['Daniya', 'Buyuk Britaniya', 'Niderlandiya', 'Fransiya'],
    tier: 3,
    hint: 'Skandinaviya xochli qizil-oq bayroq (XIII asrdan beri).',
    explanation: 'Daniyaning «Dannebrog» bayrog‘i XIII–XIV asrlardan beri uzluksiz qo‘llanib kelinmoqda va boshqa Skandinaviya xochli bayroqlariga namuna bo‘lgan.',
    fact: 'Shvetsiya, Norvegiya, Finlyandiya va Islandiya bayroqlari ham markazdan chapga siljigan Skandinaviya xochiga ega.',
    coords: [9.5, 56.2],
    countryIso2: 'dk',
  },
  {
    id: 'flag-fact-ca',
    prompt: 'Kanada davlat bayrog‘ining markazida qaysi daraxt bargi tasvirlangan?',
    options: ['Zarang (klyon) bargi', 'Eman bargi', 'Qayin bargi', 'Kedr shoxi'],
    tier: 1,
    hint: '11 uchli qizil barg Kanada ramzi hisoblanadi.',
    explanation: '1965-yilda qabul qilingan Kanada bayrog‘i markazida mamlakat o‘rmonlari va milliy birligi ramzi bo‘lgan 11 uchli qizil zarang bargi joylashgan.',
    fact: 'Kanada zarang sharbati (maple syrup) ishlab chiqarish bo‘yicha ham dunyoda birinchi o‘rinda turadi.',
    coords: [-106.3, 56.1],
    countryIso2: 'ca',
  },
  {
    id: 'flag-fact-lb',
    prompt: 'Livan davlat bayrog‘ining oq tasmasida qanday o‘simlik tasvirlangan?',
    options: ['Yashil kedr daraxti', 'Zaytun novdasi', 'Xurmo palmasi', 'Lotuss guli'],
    tier: 2,
    hint: 'Qadimiy Finikiya kemasozligida ishlatilgan mashhur tog‘ daraxti.',
    explanation: 'Livan bayrog‘i markazida mamlakat tog‘larida o‘sadigan qadimiy Livan kedri barqarorlik va abadiylik ramzi sifatida joylashtirilgan.',
    fact: 'Livan kedri daraxti bir necha ming yilgacha yashay oladi.',
    coords: [35.8, 33.8],
    countryIso2: 'lb',
  },
  {
    id: 'flag-fact-cy',
    prompt: 'Qaysi davlat bayrog‘ida o‘z mamlakati xaritasining konturi tushirilgan?',
    options: ['Kipr', 'Malta', 'Gretsiya', 'Islandiya'],
    tier: 3,
    hint: 'O‘rta yer dengizining sharqida joylashgan orol davlat.',
    explanation: 'Kipr bayrog‘ida orolning misrang xaritasi (orol nomi mis — «cuprum» bilan bog‘liq) va ikki zaytun novdasi tasvirlangan.',
    fact: 'Zaytun novdalari orolda tinchlik ramzi sifatida tanlangan.',
    coords: [33.4, 35.1],
    countryIso2: 'cy',
  },
  {
    id: 'flag-fact-kz',
    prompt: 'Qozog‘iston bayrog‘ida oltin quyosh ostida parvoz qilayotgan qaysi qush tasvirlangan?',
    options: ['Dasht burguti (birkut)', 'Oq turna', 'Lochin', 'Oqqush'],
    tier: 1,
    hint: 'Erkinlik va keng dasht ufqlarini ifodalovchi yirtqich qush.',
    explanation: 'Qozog‘iston bayrog‘ida 32 nurlik oltin quyosh ostida qanot yozgan dasht burguti va chap tomonda milliy naqsh joylashgan.',
    fact: 'Moviy fon turkiy xalqlar an’anasida musaffo osmon va birlik ma’nosini beradi.',
    coords: [66.9, 48.0],
    countryIso2: 'kz',
  },
  {
    id: 'flag-fact-bt',
    prompt: 'Qaysi Himolay qirolligi bayrog‘ida oq ajdaho («Druk» — Momaqaldiroq ajdahosi) tasvirlangan?',
    options: ['Butan', 'Nepal', 'Mongoliya', 'Laos'],
    tier: 3,
    hint: 'O‘z tilida «Druk Yul» — Momaqaldiroq ajdahosi yurti deb ataladi.',
    explanation: 'Butan bayrog‘i sariq va zarg‘aldoq fonda panjasida qimmatbaho toshlarni tutgan oq ajdahoni tasvirlaydi.',
    fact: 'Butan dunyoda yalpi ichki mahsulot bilan birga «Yalpi milliy baxt» indeksini qo‘llashi bilan tanilgan.',
    coords: [90.4, 27.5],
    countryIso2: 'bt',
  },
  {
    id: 'flag-fact-br',
    prompt: 'Braziliya bayrog‘idagi moviy doira ichida nima tasvirlangan?',
    options: ['Rio-de-Janeyro osmonidagi yulduzli xarita (27 yulduz)', 'Amazonka daryosi xaritasi', 'Okean to‘lqinlari', 'Quyosh soati'],
    tier: 2,
    hint: '1889-yil 15-noyabrdagi Janubiy Xoch yulduz turkumi joylashuvi.',
    explanation: 'Braziliya bayrog‘idagi yashil fon o‘rmonlarni, sariq romb oltin va boyliklarni, moviy doira esa 26 shtat va Federal okrugni bildiruvchi 27 yulduzni aks ettiradi.',
    fact: 'Bayroqdagi oq lenta ustida «Ordem e Progresso» («Tartib va taraqqiyot») shiori yozilgan.',
    coords: [-51.9, -14.2],
    countryIso2: 'br',
  },
];

export const CURRENCY_AND_ECON_CENTERS: ChoiceSeed[] = [
  {
    id: 'econ-ecb',
    prompt: 'Yevrohudud pul-kredit siyosatini boshqaruvchi Yevropa Markaziy banki (ECB) qaysi shaharda joylashgan?',
    options: ['Frankfurt-Mayn (Germaniya)', 'Bryussel (Belgiya)', 'Parij (Fransiya)', 'Syurix (Shveysariya)'],
    tier: 3,
    hint: 'Germaniyaning Mayn daryosi bo‘yidagi bosh moliya poytaxti.',
    explanation: 'Yevropa Ittifoqining siyosiy markazi Bryussel bo‘lsa-da, Yevropa Markaziy banki Frankfurt-Mayn shahrida joylashgan.',
    fact: 'Frankfurt shuningdek Yevropadagi eng band havo yuk tashish va yo‘lovchi xablaridan biriga ega.',
    coords: [8.68, 50.11],
    countryIso2: 'de',
  },
  {
    id: 'econ-silicon-valley',
    prompt: 'Dunyo axborot texnologiyalari va mikroprotsessor sanoatining bosh markazi — «Kremniy vodiysi» qaysi shahar aglomeratsiyasida joylashgan?',
    options: ['San-Fransisko ko‘rfazi (Kaliforniya, AQSh)', 'Sietl (Vashington, AQSh)', 'Boston (Massachusets, AQSh)', 'Ostin (Texas, AQSh)'],
    tier: 2,
    hint: 'Stenford universiteti, Palo-Alto va San-Xose atrofidagi hudud.',
    explanation: 'Kremniy vodiysi Kaliforniyadagi San-Fransisko ko‘rfazining janubiy qismida joylashgan bo‘lib, Apple, Google, Meta va Nvidia kabi kompaniyalar vatani.',
    fact: 'Nomlanishi yarimo‘tkazgich mikrosxemalari ishlab chiqarishda qo‘llanadigan kremniy (silicon) elementidan kelib chiqqan.',
    coords: [-122.1, 37.4],
    countryIso2: 'us',
  },
  {
    id: 'econ-top-port',
    prompt: '2024-yilgi yuk aylanmasi bo‘yicha dunyodagi eng yirik dengiz konteyner porti qaysi shaharda joylashgan?',
    options: ['Shanxay (Xitoy)', 'Rotterdam (Niderlandiya)', 'Los-Anjeles (AQSh)', 'Gamburg (Germaniya)'],
    tier: 2,
    hint: 'Yanszi daryosi quyilishida joylashgan Xitoy moliya va port megapolisi.',
    explanation: 'Shanxay porti ketma-ket o‘n yildan ortiq vaqtdan beri yillik 49+ million TEU konteyner o‘tkazuvchanligi bilan dunyoda 1-o‘rinda turadi.',
    fact: 'Singapur dunyoda 2-o‘rinda (eng yirik tranzit porti), Rotterdam esa Yevropaning eng yirik porti sanaladi.',
    dataSource: '2024, Lloyd’s List / UNCTAD',
    coords: [121.47, 31.23],
    countryIso2: 'cn',
  },
  {
    id: 'econ-gdp-per-capita',
    prompt: '2024-yil XVJ ma’lumotlariga ko‘ra aholi jon boshiga nominal YaIM bo‘yicha dunyoda yetakchi uchlikka kiruvchi Yevropa mamlakati qaysi?',
    options: ['Lyuksemburg', 'Polsha', 'Portugaliya', 'Gretsiya'],
    tier: 3,
    hint: 'Germaniya, Fransiya va Belgiya o‘rtasidagi kichik xalqaro bank markazi.',
    explanation: 'Lyuksemburg, Irlandiya va Shveysariya 2024-yilda aholi jon boshiga nominal YaIM bo‘yicha dunyo reytingida eng yuqori o‘rinlarni egallaydi.',
    fact: 'Lyuksemburgda qo‘shni davlatlardan har kuni yuz minglab xodimlar ishga qatnab ishlaydi.',
    dataSource: '2024, XVJ (IMF World Economic Outlook)',
    coords: [6.13, 49.61],
    countryIso2: 'lu',
  },
  {
    id: 'econ-brics-gdp-size',
    prompt: '2024-yil XVJ ma’lumotlariga ko‘ra nominal YaIM hajmi bo‘yicha dunyodagi dastlabki uchta eng yirik iqtisodiyot qaysilar?',
    options: [
      'AQSh, Xitoy va Germaniya',
      'Xitoy, Rossiya va Braziliya',
      'AQSh, Buyuk Britaniya va Fransiya',
      'Yaponiya, Hindiston va Kanada',
    ],
    tier: 3,
    hint: 'Germaniya 2023–2024-yillarda nominal YaIM bo‘yicha Yaponiyadan o‘tib 3-o‘ringa ko‘tarildi.',
    explanation: '2024-yil XVJ hisob-kitobiga ko‘ra AQSh (~29 trln $), Xitoy (~18 trln $) va Germaniya (~4,7 trln $) nominal YaIM bo‘yicha yetakchi uchlikni tashkil etadi.',
    fact: 'Xarid qobiliyati pariteti (XQP) bo‘yicha esa Xitoy, AQSh va Hindiston eng yirik uchlikda turadi (2024, XVJ).',
    dataSource: '2024, XVJ (IMF)',
    coords: [10.4, 51.1],
  },
  {
    id: 'econ-opec-hq',
    prompt: 'Neft eksport qiluvchi mamlakatlar tashkiloti (OPEK)ning bosh qarorgohi qaysi Yevropa poytaxtida joylashgan?',
    options: ['Vena (Avstriya)', 'Jeneva (Shveysariya)', 'London (Buyuk Britaniya)', 'Oslo (Norvegiya)'],
    tier: 4,
    hint: 'Avstriya neft eksportchisi bo‘lmasa-da, betaraf diplomatik shahar sifatida tanlangan.',
    explanation: '1965-yildan beri OPEK bosh qarorgohi Avstriyaning Vena shahrida faoliyat yuritadi.',
    fact: 'Avstriyaning o‘zi OPEK a’zosi emas, ammo Vena ko‘plab xalqaro tashkilotlarga (MAGATE, UNIDO) mezbonlik qiladi.',
    coords: [16.37, 48.21],
    countryIso2: 'at',
  },
  {
    id: 'econ-shenzhen',
    prompt: '1980-yilda kichik baliqchilar qishlog‘idan maxsus iqtisodiy zona sifatida o‘sib, bugun «Xitoyning texnologiya va apparat ishlab chiqarish poytaxti»ga aylangan shahar qaysi?',
    options: ['Shenchjen', 'Urumchi', 'Lxasa', 'Xarbin'],
    tier: 4,
    hint: 'Gonkong bilan bevosita chegaradosh janubiy Xitoy megapolisi.',
    explanation: 'Shenchjen Gonkong yaqinida tashkil etilgan birinchi maxsus iqtisodiy zona bo‘lib, Huawei, Tencent, BYD va DJI kabi gigantlar qarorgohi hisoblanadi.',
    fact: '40 yil ichida shahar aholisi 300 mingdan 17 milliondan oshiqqa yetdi.',
    coords: [114.06, 22.54],
    countryIso2: 'cn',
  },
  {
    id: 'econ-panama-revenue',
    prompt: 'Qaysi Markaziy Amerika davlati iqtisodiyotida jahon dengiz savdosini bog‘lovchi kanal tranziti va xalqaro kemachilik reyestri asosiy rol o‘ynaydi?',
    options: ['Panama', 'Kosta-Rika', 'Gonduras', 'Gvatemala'],
    tier: 2,
    hint: 'Atlantika va Tinch okeanlarini bog‘laydigan mashhur kanal nomi shu davlat nomi bilan ataladi.',
    explanation: 'Panama kanali jahon dengiz savdosining qariyb 5% ga yaqinini o‘tkazadi va mamlakat YaIMning muhim qismini shakllantiradi.',
    fact: 'Global isish va qurg‘oqchilik tufayli Gatun ko‘lidagi suv sathi pasayganda kanalning kunlik kema o‘tkazish quvvati cheklanishi mumkin.',
    coords: [-79.9, 9.0],
    countryIso2: 'pa',
  },
];

export const COORD_AND_TIMEZONE_BANK: {
  choice: ChoiceSeed[];
  trueFalse: TrueFalseSeed[];
  reasoning: ChoiceSeed[];
  ordering: OrderSeed[];
  matching: MatchGroupSeed[];
} = {
  choice: [
    {
      id: 'coord-equator-length',
      prompt: 'Yer sharidagi eng uzun parallel chizig‘i qaysi?',
      options: ['Ekvator (0°)', 'Saraton tropigi (23,5° sh.k.)', 'Shimoliy qutb doirasi (66,5° sh.k.)', '45° shimoliy kenglik'],
      tier: 1,
      hint: 'Yer sharini Shimoliy va Janubiy yarimsharlarga teng bo‘ladigan markaziy aylana.',
      explanation: 'Ekvatorning uzunligi taxminan 40 075 km bo‘lib, qutblarga tomon parallellar aylana uzunligi kichrayib boradi.',
      fact: 'Qutblar (90° sh.k. va 90° j.k.) aylana emas, nuqta shaklidadir.',
      coords: [0, 0],
    },
    {
      id: 'coord-prime-meridian',
      prompt: '0° Bosh meridian (Grinvich meridiani) qaysi poytaxt hududidan o‘tadi?',
      options: ['London (Buyuk Britaniya)', 'Parij (Fransiya)', 'Madrid (Ispaniya)', 'Lissabon (Portugaliya)'],
      tier: 1,
      hint: '1884-yilgi xalqaro konferensiyada Buyuk Britaniyadagi qirollik observatoriyasi asos sifatida tanlangan.',
      explanation: 'Londondagi Grinvich observatoriyasi orqali o‘tuvchi 0° meridian Yer sharini Sharqiy va G‘arbiy yarimsharlarga bo‘ladi.',
      fact: 'Grinvich meridiani Yevropadan Buyuk Britaniya, Fransiya va Ispaniya, Afrikadan esa Jazoir, Mali, Burkina-Faso, Togo va Ganani kesib o‘tadi.',
      coords: [0, 51.48],
      countryIso2: 'gb',
    },
    {
      id: 'coord-all-four-hemispheres',
      prompt: 'Qaysi materik ham Shimoliy, ham Janubiy, ham Sharqiy, ham G‘arbiy yarimsharlarning barchasida joylashgan?',
      options: ['Afrika', 'Yevropa', 'Avstraliya', 'Janubiy Amerika'],
      tier: 2,
      hint: 'Uni ham Ekvator (0° kenglik), ham Bosh meridian (0° uzunlik) kesib o‘tadi.',
      explanation: 'Afrika qit’asi Ekvator chizig‘i bilan shimol-janubga, Grinvich meridiani bilan esa g‘arb-sharqqa bo‘lingani uchun barcha 4 yarimsharda joylashgan yagona materikdir.',
      fact: '0° kenglik va 0° uzunlik kesishgan nuqta («Null Island» deb hazilomuz nomlangan nuqta) Afrika g‘arbidagi Gvineya qo‘ltig‘ida joylashgan.',
      coords: [0, 0],
    },
    {
      id: 'coord-tropic-cancer',
      prompt: '21-iyun yozgi quyosh turishi kunida quyosh nurlari qaysi chiziq ustiga tik (90°) tushadi?',
      options: ['Shimoliy tropik — Saraton tropigi (23,5° sh.k.)', 'Janubiy tropik — Jadiy tropigi (23,5° j.k.)', 'Ekvator (0°)', 'Shimoliy qutb doirasi (66,5° sh.k.)'],
      tier: 3,
      hint: 'Shimoliy yarimsharda eng uzun kun bo‘ladigan sana.',
      explanation: 'Yer o‘qining 23,5° og‘maligi tufayli 21-iyunda quyosh zenitda 23,5° sh.k. (Saraton tropigi) ustida turadi.',
      fact: '21–22-dekabrda esa quyosh Janubiy tropik (23,5° j.k.) ustiga tik tushadi.',
      coords: [0, 23.5],
    },
    {
      id: 'coord-polar-day',
      prompt: 'Qaysi kenglikdan boshlab qutb kuni va qutb tuni (24 soat quyosh botmasligi yoki chiqmasligi) kuzatiladi?',
      options: ['66,5° shimoliy va janubiy qutb doiralaridan', '23,5° tropik chiziqlardan', '45° o‘rta kengliklardan', 'Faqat 90° qutb nuqtalarida'],
      tier: 2,
      hint: '90° − 23,5° = 66,5°.',
      explanation: '66,5° kengliklarda (Qutb doiralarida) yiliga kamida bir kun quyosh ufqqa botmaydi (qutb kuni) va bir kun chiqmaydi (qutb tuni).',
      fact: '90° qutblarda qutb kuni taxminan yarim yil (6 oy) davom etadi.',
      coords: [25.7, 66.5],
    },
    {
      id: 'coord-uzb-coords',
      prompt: 'O‘zbekiston poytaxti Toshkent shahri qaysi yarimsharlarda joylashgan?',
      options: ['Shimoliy va Sharqiy yarimsharlarda (~41° sh.k., 69° sh.u.)', 'Shimoliy va G‘arbiy yarimsharlarda', 'Janubiy va Sharqiy yarimsharlarda', 'Ekvator ustida'],
      tier: 1,
      hint: 'Ekvatordan shimolda va Grinvichdan sharqda joylashgan.',
      explanation: 'Toshkent 41°18′ shimoliy kenglik va 69°15′ sharqiy uzunlikda — Shimoliy va Sharqiy yarimsharlarda joylashgan.',
      fact: '41° shimoliy kenglik chizig‘i Toshkentdan tashqari Rim, Madrid, Istanbul va Nyu-York yaqinidan ham o‘tadi.',
      coords: [69.24, 41.3],
      countryIso2: 'uz',
    },
    {
      id: 'coord-ecuador-name',
      prompt: 'Nomi bevosita «Ekvator» so‘zidan kelib chiqqan va 0° kenglik chizig‘i kesib o‘tadigan Janubiy Amerika davlati qaysi?',
      options: ['Ekvador', 'Peru', 'Boliviya', 'Chili'],
      tier: 1,
      hint: 'Poytaxti Kito shahri ekvator yaqinida 2 850 m balandlikda joylashgan.',
      explanation: 'Ispancha «Ecuador» so‘zi «ekvator» degan ma’noni beradi; poytaxt Kito yaqinida «Mitad del Mundo» (Dunyo o‘rtasi) yodgorligi bor.',
      fact: 'Janubiy Amerikada Ekvador, Kolumbiya va Braziliya hududlaridan ekvator o‘tadi.',
      coords: [-78.5, -0.2],
      countryIso2: 'ec',
    },
    {
      id: 'tz-most-zones',
      prompt: 'Dengizorti hududlari bilan birga hisoblaganda dunyoda eng ko‘p — 12 ta vaqt mintaqasiga ega davlat qaysi?',
      options: ['Fransiya', 'Rossiya', 'AQSh', 'Kanada'],
      tier: 3,
      hint: 'Tinch, Atlantika va Hind okeanlaridagi dengizorti departamentlari hisobiga.',
      explanation: 'Fransiya Polineziyasi, Gvadelupa, Reyunon va boshqa hududlari tufayli Fransiya jami 12 ta vaqt mintaqasini qamrab oladi.',
      fact: 'Yaxlit quruqlik hududi bo‘yicha esa Rossiya 11 ta vaqt mintaqasi bilan 1-o‘rinda turadi.',
      coords: [2.2, 46.2],
      countryIso2: 'fr',
    },
    {
      id: 'tz-china-single',
      prompt: 'Kengligi jihatdan 5 ta geografik vaqt mintaqasini egallasa-da, butun mamlakat bo‘ylab yagona UTC+08:00 (Pekin) vaqtidan foydalanadigan davlat qaysi?',
      options: ['Xitoy', 'Rossiya', 'Kanada', 'Avstraliya'],
      tier: 2,
      hint: 'Sharqiy Osiyodagi 1,4 milliard aholili davlat.',
      explanation: 'Xitoy 1949-yildan beri g‘arbdagi Qashqardan sharqdagi Xarbingacha butun hududda yagona Pekin vaqtini (UTC+8) qo‘llaydi.',
      fact: 'Shu sababli Xitoy va qo‘shni Afg‘oniston (UTC+4:30) chegarasini kesib o‘tganda soat birdaniga 3,5 soatga o‘zgaradi.',
      coords: [116.4, 39.9],
      countryIso2: 'cn',
    },
    {
      id: 'tz-nepal-45',
      prompt: 'Dunyodagi noyob «chorak soatlik» UTC+05:45 vaqt mintaqasidan foydalanadigan davlat qaysi?',
      options: ['Nepal', 'Hindiston', 'Shri-Lanka', 'Myanma'],
      tier: 4,
      hint: 'Himolay tog‘larida joylashgan va poytaxti Katmandu bo‘lgan mamlakat.',
      explanation: 'Nepal Hindistonning UTC+05:30 vaqtidan farqlanish uchun mamlakat markazidagi Gaurishankar cho‘qqisi meridiani asosida UTC+05:45 vaqtini qabul qilgan.',
      fact: 'Hindiston (UTC+05:30) va Eron (UTC+03:30) esa yarim soatlik siljishga ega mintaqalardan foydalanadi.',
      coords: [85.3, 27.7],
      countryIso2: 'np',
    },
    {
      id: 'scale-large-vs-small',
      prompt: 'Quyidagi xarita masshtablaridan qaysi biri eng YIRIK masshtabli (hududni eng batafsil ko‘rsatadigan) hisoblanadi?',
      options: ['1 : 10 000', '1 : 100 000', '1 : 1 000 000', '1 : 25 000 000'],
      tier: 2,
      hint: 'Kasr son sifatida qarang: 1/10 000 kattami yoki 1/25 000 000?',
      explanation: 'Maxraj qanchalik kichik bo‘lsa, masshtab shunchalik yirik bo‘ladi: 1 : 10 000 xaritada 1 sm = 100 metrni bildirib, binolar va ko‘chalar aniq ko‘rinadi.',
      fact: '1 : 1 000 000 dan kichik masshtabli xaritalar mayda masshtabli (umumgeografik) xaritalar deyiladi.',
    },
    {
      id: 'scale-azimuth-direction',
      prompt: 'Agar sayyoh kompas yordamida 90° azimut bo‘ylab harakatlansa, u qaysi ufq tomoniga ketayotgan bo‘ladi?',
      options: ['Sharqqa', 'Shimolga', 'Janubga', 'G‘arbga'],
      tier: 2,
      hint: 'Shimol = 0° (360°), soat strelkasi bo‘yicha hisoblanadi.',
      explanation: 'Geografik azimut Shimoldan (0°) soat strelkasi bo‘yicha o‘lchanadi: 90° — Sharq, 180° — Janub, 270° — G‘arb.',
      fact: 'Janubi-sharqiy yo‘nalishning azimuti 135° ga teng.',
    },
  ],
  trueFalse: [
    {
      id: 'tf-coord-lat-max',
      prompt: 'Geografik kenglik qiymati 0° dan 180° gacha o‘lchanadi.',
      correct: false,
      tier: 2,
      hint: 'Ekvatordan qutbgacha necha gradus bor?',
      explanation: 'Noto‘g‘ri! Geografik kenglik 0° (ekvator) dan 90° (qutblar) gacha o‘lchanadi; 0° dan 180° gacha o‘lchanadigani esa geografik uzunlikdir.',
      fact: 'Eng katta kenglik — Shimoliy qutb (+90°) va Janubiy qutb (−90°).',
    },
    {
      id: 'tf-coord-meridian-equal',
      prompt: 'Yer sharidagi barcha meridian chiziqlarining uzunligi o‘zaro teng (~20 004 km) bo‘ladi.',
      correct: true,
      tier: 2,
      hint: 'Har bir meridian Shimoliy qutbdan Janubiy qutbgacha cho‘zilgan yarim aylanadir.',
      explanation: 'To‘g‘ri! Parallellardan farqli ravishda barcha meridianlar ikki qutbni bog‘lovchi bir xil uzunlikdagi yoylardir.',
      fact: '180° va 0° meridianlari birlashib Yer sharini ikkiga bo‘luvchi to‘liq katta aylana hosil qiladi.',
    },
    {
      id: 'tf-coord-tashkent-ny',
      prompt: 'Toshkent (41° sh.k.) va Nyu-York (40,7° sh.k.) deyarli bir xil geografik kenglikda joylashgan.',
      correct: true,
      tier: 3,
      hint: 'Ikkala shaharning shimoliy kengligini taqqoslang.',
      explanation: 'To‘g‘ri! Toshkent (~41,3° sh.k.), Istanbul (~41,0° sh.k.), Rim (~41,9° sh.k.) va Nyu-York (~40,7° sh.k.) deyarli bitta parallel mintaqasida joylashgan.',
      fact: 'Bir xil kenglikda bo‘lishiga qaramay, okean oqimlari va kontinental joylashuv tufayli ularning iqlimi sezilarli farq qiladi.',
      coords: [69.24, 41.3],
    },
    {
      id: 'tf-tz-east-ahead',
      prompt: 'Yer g‘arbdan sharqqa aylangani uchun sharqdagi shaharlarda quyosh ertaroq chiqadi va vaqt oldinda yuradi.',
      correct: true,
      tier: 1,
      hint: 'Tokio (UTC+9) va Toshkent (UTC+5) vaqtini solishtiring.',
      explanation: 'To‘g‘ri! Yer g‘arbdan sharqqa aylanadi, shuning uchun Tokio va Seul kabi sharqiy shaharlar Toshkent va Londonga nisbatan ertaroq tong ottiradi.',
      fact: 'O‘zbekistonda tong otganda Londonda (UTC+0) hali tun bo‘ladi (farq 5 soat).',
    },
    {
      id: 'tf-scale-topo',
      prompt: '1 : 5 000 000 masshtabli xarita 1 : 50 000 masshtabli xaritaga qaraganda yirikroq masshtabli hisoblanadi.',
      correct: false,
      tier: 3,
      hint: 'Qaysi birida 1 sm da ko‘proq kilometr siqilgan va tafsilotlar kamroq?',
      explanation: 'Noto‘g‘ri! 1 : 5 000 000 — mayda masshtab (1 sm = 50 km, butun mamlakatlar ko‘rinadi), 1 : 50 000 esa yirik masshtabli topografik xaritadir (1 sm = 500 m).',
      fact: 'Topografik xaritalarda 1 sm ga 250 m, 500 m yoki 1 km to‘g‘ri keladi.',
    },
    {
      id: 'tf-kiribati-utc14',
      prompt: 'Tinch okeanidagi Kiribati (Layn orollari) UTC+14:00 vaqt mintaqasida joylashib, Yangi yilni dunyoda eng birinchi kutib oladi.',
      correct: true,
      tier: 4,
      hint: 'Sana o‘zgarish chizig‘i Kiribati sharqini aylanib o‘tishi uchun egilgan.',
      explanation: 'To‘g‘ri! Kiribati o‘zining sharqiy orollarida ham G‘arbiy orollar bilan bir xil kalendar kuni bo‘lishi uchun UTC+14 mintaqasini joriy etgan.',
      fact: 'UTC+14 va UTC−12 orasidagi farq 26 soatga yetadi, ya’ni bir vaqtning o‘zida Yer yuzida uchta kalendar sanasi kuzatilishi mumkin.',
      coords: [-157.4, 1.9],
    },
  ],
  reasoning: [
    {
      id: 'calc-scale-1',
      prompt: '1 : 1 500 000 masshtabli xaritada Samarqanddan Buxorogacha bo‘lgan to‘g‘ri chiziqli masofa 14 sm chiqdi. Joydagi haqiqiy masofa necha kilometr?',
      options: ['210 km', '140 km', '105 km', '2 100 km'],
      tier: 3,
      hint: '1 500 000 sm = 15 km. 14 ni 15 ga ko‘paytiring.',
      explanation: '1 : 1 500 000 masshtabda 1 sm = 15 km. 14 sm × 15 km/sm = 210 km.',
      fact: 'Xaritada to‘g‘ri chiziq masofasi avtomobil yo‘lidan doimo qisqaroq bo‘ladi, chunki yo‘llar relyefni aylanib o‘tadi.',
      coords: [65.5, 39.7],
    },
    {
      id: 'calc-scale-find',
      prompt: 'Ikki shahar orasidagi haqiqiy masofa 360 km. Xaritada bu masofa 9 sm bilan tasvirlangan. Xaritaning sonli masshtabi qanday?',
      options: ['1 : 4 000 000', '1 : 400 000', '1 : 40 000', '1 : 3 600 000'],
      tier: 4,
      hint: '360 km ni 9 sm ga bo‘ling (1 sm = 40 km), so‘ngra santimetrga aylantiring (×100 000).',
      explanation: '360 km ÷ 9 sm = 40 km/sm. 40 km = 40 × 100 000 = 4 000 000 sm. Demak, masshtab 1 : 4 000 000.',
      fact: 'Maktab atlaslarida alohida mamlakatlar odatda 1 : 2 000 000 dan 1 : 10 000 000 gacha masshtabda beriladi.',
    },
    {
      id: 'calc-solar-time',
      prompt: 'London (0° meridian)da mahalliy quyosh vaqti bilan soat 12:00 bo‘lganda, 75° sharqiy uzunlikdagi nuqtada mahalliy quyosh vaqti nechchi bo‘ladi?',
      options: ['17:00', '07:00', '15:00', '19:00'],
      tier: 4,
      hint: 'Har 15° uzunlik = 1 soat. 75° ÷ 15° = ? soat sharqqa (+).',
      explanation: '75° ÷ 15° = 5 soat. Sharqiy uzunlikda vaqt oldinda bo‘lgani uchun 12:00 + 5 = 17:00.',
      fact: 'O‘zbekistonning sharqiy qismidagi Andijon (~72,3° sh.u.) Nukusdan (~59,6° sh.u.) quyosh vaqti bilan deyarli 51 daqiqa oldinda, lekin butun mamlakat yagona UTC+5 soatiga amal qiladi.',
    },
    {
      id: 'calc-longitude-from-time',
      prompt: 'Kemadagi xronometr Grinvichda (0°) soat 14:00 ekanini ko‘rsatmoqda, kemaning o‘zida esa mahalliy quyosh tushligi (12:00) qayd etildi. Kema qaysi uzunlikda turibdi?',
      options: ['30° g‘arbiy uzunlikda', '30° sharqiy uzunlikda', '60° g‘arbiy uzunlikda', '15° sharqiy uzunlikda'],
      tier: 5,
      hint: 'Kema vaqti Grinvichdan 2 soat ORQADA (12:00 < 14:00). 2 soat × 15° = ?° g‘arbda.',
      explanation: 'Mahalliy vaqt Grinvichdan 2 soat orqada bo‘lgani uchun kema G‘arbiy yarimsharda joylashgan: 2 × 15° = 30° g‘arbiy uzunlik.',
      fact: 'Dengizchilar XVIII asrda Jon Harrison tomonidan aniq xronometr ixtiro qilingandan so‘ng geografik uzunlikni xatosiz aniqlay boshlagan.',
    },
    {
      id: 'calc-ny-to-tashkent',
      prompt: 'Nyu-Yorkda (UTC−5) seshanba kuni soat 21:00 bo‘lganda, Toshkentda (UTC+5) qaysi kun va soat nechchi bo‘ladi?',
      options: ['Chorshanba, soat 07:00', 'Seshanba, soat 11:00', 'Chorshanba, soat 05:00', 'Dushanba, soat 23:00'],
      tier: 3,
      hint: 'Toshkent (UTC+5) Nyu-Yorkdan (UTC−5) 5 − (−5) = 10 soat oldinda.',
      explanation: 'Vaqt farqi 10 soat. Seshanba 21:00 + 10 soat = keyingi kun (Chorshanba) 07:00.',
      fact: 'Xalqaro muloqotda ko‘pincha barcha mintaqalarni muvofiqlashtirish uchun UTC (Coordinated Universal Time) asos qilib olinadi.',
      coords: [69.24, 41.3],
    },
  ],
  ordering: [
    {
      id: 'order-lat-north-to-south',
      prompt: 'Ushbu shaharlarni ENG SHIMOLDAN eng janubga (geografik kenglik kamayishi bo‘yicha) tartiblang:',
      directionLabel: 'Eng shimoldan eng janubga',
      tier: 3,
      orderedItems: [
        { label: 'Reykyavik (Islandiya)', detail: '64,1° sh.k.' },
        { label: 'London (Buyuk Britaniya)', detail: '51,5° sh.k.' },
        { label: 'Toshkent (O‘zbekiston)', detail: '41,3° sh.k.' },
        { label: 'Qohira (Misr)', detail: '30,0° sh.k.' },
      ],
      explanation: 'Reykyavik qutb doirasiga yaqin eng shimoliy poytaxt (64,1°), so‘ng London (51,5°), Toshkent (41,3°) va Qohira (30,0°).',
      fact: 'Kenglik qiymati 90° sh.k. dan 0° ga tushgan sari ekvatorga yaqinlashiladi.',
    },
    {
      id: 'order-scale-detail',
      prompt: 'Xarita masshtablarini ENG BATAFSIL (eng yirik masshtab)dan eng umumiy (eng mayda masshtab)ga tartiblang:',
      directionLabel: 'Eng yirikdan eng mayda masshtabga',
      tier: 3,
      orderedItems: [
        { label: '1 : 10 000', detail: '1 sm = 100 m (shahar rejasi)' },
        { label: '1 : 100 000', detail: '1 sm = 1 km (tuman xaritasi)' },
        { label: '1 : 1 000 000', detail: '1 sm = 10 km (viloyat/mamlakat)' },
        { label: '1 : 20 000 000', detail: '1 sm = 200 km (materik/dunyo)' },
      ],
      explanation: 'Masshtab maxraji oshgan sari xarita maydalashadi va bitta santimetrga katta hudud sig‘diriladi.',
      fact: '1 : 10 000 va undan yirik planlarda Yer egriligi deyarli sezilmaydi.',
    },
    {
      id: 'order-sunrise-east-to-west',
      prompt: 'Quyidagi shaharlarni quyosh ENG ERTA chiqishidan eng kech chiqishigacha (sharqdan g‘arbga) tartiblang:',
      directionLabel: 'Eng erta quyosh chiqishi → eng kech',
      tier: 2,
      orderedItems: [
        { label: 'Tokio (Yaponiya)', detail: 'UTC+9 (139,7° sh.u.)' },
        { label: 'Toshkent (O‘zbekiston)', detail: 'UTC+5 (69,2° sh.u.)' },
        { label: 'London (Buyuk Britaniya)', detail: 'UTC+0 (0,1° g‘.u.)' },
        { label: 'Nyu-York (AQSh)', detail: 'UTC−5 (74,0° g‘.u.)' },
      ],
      explanation: 'Sharqdan g‘arbga qarab vaqt mintaqalari pasayib boradi: UTC+9 → UTC+5 → UTC+0 → UTC−5.',
      fact: 'Tokioda tush payti (12:00) bo‘lganda Toshkentda 08:00, Londonda 03:00, Nyu-Yorkda esa o‘tgan kunning 22:00 i bo‘ladi.',
    },
  ],
  matching: [
    {
      id: 'match-geo-lines',
      leftHeader: 'Geografik chiziq',
      rightHeader: 'Kenglik / Uzunlik qiymati',
      tier: 1,
      pairs: [
        ['Ekvator', '0° kenglik'],
        ['Grinvich meridiani', '0° uzunlik'],
        ['Saraton tropigi', '23,5° sh.k.'],
        ['Shimoliy qutb doirasi', '66,5° sh.k.'],
      ],
      explanation: 'Asosiy parallel va meridianlar Yerning iqlim va yorug‘lik mintaqalarini belgilaydi.',
      fact: 'Tropiklar va qutb doiralari Yer aylanish o‘qining orbita tekisligiga 23,5° og‘maligi bilan bog‘liq.',
    },
    {
      id: 'match-utc-cities',
      leftHeader: 'Shahar',
      rightHeader: 'Standart vaqt mintaqasi',
      tier: 3,
      pairs: [
        ['Tokio', 'UTC+09:00'],
        ['Toshkent', 'UTC+05:00'],
        ['London', 'UTC+00:00'],
        ['Nyu-York', 'UTC−05:00'],
      ],
      explanation: 'Har 15° uzunlik 1 soatga teng bo‘lgani uchun Toshkent (69°), Tokio (140°) va Nyu-York (−74°) orasida aniq soat farqlari bor.',
      fact: 'Dehli (UTC+05:30) va Katmandu (UTC+05:45) yarim va chorak soatlik mintaqalardan foydalanadi.',
    },
    {
      id: 'match-scale-names',
      leftHeader: 'Sonli masshtab',
      rightHeader: 'Nomli masshtab',
      tier: 2,
      pairs: [
        ['1 : 50 000', '1 sm = 500 m'],
        ['1 : 200 000', '1 sm = 2 km'],
        ['1 : 1 000 000', '1 sm = 10 km'],
        ['1 : 5 000 000', '1 sm = 50 km'],
      ],
      explanation: 'Metrga aylantirish uchun 2 ta nolni (÷100), kilometrga aylantirish uchun 5 ta nolni (÷100 000) olib tashlaymiz.',
      fact: 'Chiziqli masshtab o‘lchovini sirkul-o‘lchagich bilan o‘lchash qulay.',
    },
  ],
};
