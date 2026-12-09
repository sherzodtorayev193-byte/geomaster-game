import { CONTINENTS, CONTINENT_MAP } from '../continents';
import { COUNTRIES, COUNTRY_BY_NUMERIC_ID } from '../countries';
import {
  AGRI_IND_RECORDS,
  BIOME_RECORDS,
  CLIMATE_RECORDS,
  CURATED_CONCEPTUAL_QUESTIONS,
  DISASTER_RECORDS,
  RESOURCE_RECORDS,
  WILDLIFE_RECORDS,
} from '../geoFacts/conceptualTopics';
import { COUNTRY_METRICS } from '../geoFacts/countryMetrics';
import {
  DESERTS_PLAINS_PLATEAUS,
  MAJOR_CITIES,
  MOUNTAINS,
  OCEANS_AND_SEAS,
  RIVERS_AND_LAKES,
  VOLCANOES_AND_ZONES,
} from '../geoFacts/physicalFeatures';
import {
  ChoiceSeed,
  COORD_AND_TIMEZONE_BANK,
  CURRENCY_AND_ECON_CENTERS,
  EXTRA_FLAG_FACTS,
  MatchGroupSeed,
  OrderSeed,
} from '../geoFacts/categoryQuestionsData';
import {
  CategoryId,
  CountryData,
  DifficultyTier,
  QuestionFormat,
  QuestionItem,
} from '../../types/game';
import { createSeededRng, shuffleArray } from '../../utils/geography';

const COUNTRY_BY_ISO2: Record<string, CountryData> = COUNTRIES.reduce(
  (acc, c) => {
    acc[c.iso2] = c;
    return acc;
  },
  {} as Record<string, CountryData>
);

function buildChoice(
  id: string,
  categoryId: CategoryId,
  difficulty: DifficultyTier,
  prompt: string,
  correctOption: string,
  distractors: string[],
  hint: string,
  explanation: string,
  fact: string,
  rng: () => number,
  extra?: Partial<QuestionItem> & { flagIso2?: string; format?: QuestionFormat }
): QuestionItem {
  const uniqueWrong: string[] = [];
  for (const d of distractors) {
    if (d && d !== correctOption && !uniqueWrong.includes(d)) {
      uniqueWrong.push(d);
    }
    if (uniqueWrong.length === 3) break;
  }
  const combined = shuffleArray([correctOption, ...uniqueWrong.slice(0, 3)], rng);
  const correctIndex = combined.indexOf(correctOption);
  const format = extra?.format || 'multiple-choice';

  return {
    id,
    categoryId,
    format,
    difficulty,
    prompt,
    hint,
    explanation,
    fact,
    dataSource: extra?.dataSource,
    coords: extra?.coords,
    countryIso2: extra?.countryIso2,
    diagramId: extra?.diagramId,
    payload: {
      kind: 'choice',
      options: combined,
      correctIndex,
      flagIso2: extra?.flagIso2,
      diagramId: extra?.diagramId,
    },
  };
}

function buildOrdering(
  id: string,
  categoryId: CategoryId,
  difficulty: DifficultyTier,
  prompt: string,
  directionLabel: string,
  orderedItems: { label: string; detail: string }[],
  hint: string,
  explanation: string,
  fact: string,
  rng: () => number,
  dataSource?: string
): QuestionItem {
  const tagged = orderedItems.map((it, idx) => ({
    id: `${id}-item-${idx}`,
    label: it.label,
    revealDetail: it.detail,
  }));
  const correctOrderIds = tagged.map((t) => t.id);
  let shuffled = shuffleArray(tagged, rng);
  if (shuffled.every((s, idx) => s.id === correctOrderIds[idx])) {
    shuffled = [shuffled[1], shuffled[0], shuffled[3], shuffled[2]];
  }
  return {
    id,
    categoryId,
    format: 'ordering',
    difficulty,
    prompt,
    hint,
    explanation,
    fact,
    dataSource,
    payload: {
      kind: 'ordering',
      directionLabel,
      items: shuffled,
      correctOrderIds,
    },
  };
}

function buildMatch(
  id: string,
  categoryId: CategoryId,
  format: 'match-capital' | 'match-feature',
  difficulty: DifficultyTier,
  prompt: string,
  leftHeader: string,
  rightHeader: string,
  pairs: { left: string; right: string; leftIso2?: string }[],
  hint: string,
  explanation: string,
  fact: string
): QuestionItem {
  return {
    id,
    categoryId,
    format,
    difficulty,
    prompt,
    hint,
    explanation,
    fact,
    payload: {
      kind: 'match',
      leftHeader,
      rightHeader,
      pairs: pairs.map((p, idx) => ({
        id: `${id}-pair-${idx}`,
        left: p.left,
        right: p.right,
        leftIso2: p.leftIso2,
      })),
    },
  };
}

function buildDragDropMap(
  id: string,
  categoryId: CategoryId,
  difficulty: DifficultyTier,
  prompt: string,
  targets: { label: string; coords: [number, number] }[],
  hint: string,
  explanation: string,
  fact: string
): QuestionItem {
  return {
    id,
    categoryId,
    format: 'drag-drop-map',
    difficulty,
    prompt,
    hint,
    explanation,
    fact,
    payload: {
      kind: 'drag-drop-map',
      targets: targets.map((t, idx) => ({
        id: `${id}-pin-${idx}`,
        label: t.label,
        coords: t.coords,
      })),
    },
  };
}

function buildAllQuestionsInternal(): QuestionItem[] {
  const rng = createSeededRng('geo-master-question-bank-2026-v1');
  const all: QuestionItem[] = [];

  const mapCountries = COUNTRIES.filter((c) => c.inMap);
  const metricCountries = Object.values(COUNTRY_METRICS)
    .map((m) => ({ m, c: COUNTRY_BY_ISO2[m.iso2] }))
    .filter((x): x is { m: typeof x.m; c: CountryData } => Boolean(x.c));

  // Add all curated conceptual / diagram / reasoning / true-false questions first
  for (const q of CURATED_CONCEPTUAL_QUESTIONS) {
    if (q.format === 'true-false') {
      all.push({
        id: q.id,
        categoryId: q.categoryId,
        format: 'true-false',
        difficulty: q.difficulty,
        prompt: q.prompt,
        hint: q.hint,
        explanation: q.explanation,
        fact: q.fact,
        dataSource: q.dataSource,
        coords: q.coords,
        countryIso2: q.countryIso2,
        payload: { kind: 'true-false', correct: Boolean(q.tfCorrect) },
      });
    } else if (q.options && q.correctIndex !== undefined) {
      const correctOpt = q.options[q.correctIndex];
      const wrongOpts = q.options.filter((_, idx) => idx !== q.correctIndex);
      all.push(
        buildChoice(
          q.id,
          q.categoryId,
          q.difficulty,
          q.prompt,
          correctOpt,
          wrongOpts,
          q.hint,
          q.explanation,
          q.fact,
          rng,
          {
            format: q.format,
            diagramId: q.diagramId,
            dataSource: q.dataSource,
            coords: q.coords,
            countryIso2: q.countryIso2,
          }
        )
      );
    }
  }

  // ==================== 1. COUNTRIES OF THE WORLD (105+) ====================
  {
    const pickedMap = shuffleArray(mapCountries, rng).slice(0, 52);
    pickedMap.forEach((c) => {
      all.push({
        id: `cat1-map-${c.numericId}`,
        categoryId: 'countries',
        format: 'map-select',
        difficulty: c.tier,
        prompt: `Xaritadan ${c.name} davlatini topib bosing!`,
        hint: `Materik: ${CONTINENT_MAP[c.continent].name} · Poytaxti: ${c.capital}`,
        explanation: `${c.name} ${CONTINENT_MAP[c.continent].name} qit’asida joylashgan; poytaxti — ${c.capital}.`,
        fact: c.fact,
        coords: c.coords,
        countryIso2: c.iso2,
        payload: {
          kind: 'map-select',
          targetNumericId: c.numericId,
          targetLabel: c.name,
        },
      });
    });

    const otherCountries = shuffleArray(
      COUNTRIES.filter((c) => !pickedMap.some((p) => p.numericId === c.numericId)),
      rng
    ).slice(0, 36);
    otherCountries.forEach((c) => {
      const contUz = CONTINENT_MAP[c.continent].name;
      const wrongConts = shuffleArray(
        CONTINENTS.filter((ct) => ct.id !== c.continent).map((ct) => ct.name),
        rng
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat1-cont-${c.numericId}`,
          'countries',
          c.tier,
          `${c.name} davlati qaysi materik (qit’a)da joylashgan?`,
          contUz,
          wrongConts,
          `Poytaxti: ${c.capital}.`,
          `${c.name} (${c.capital}) ${contUz} hududida joylashgan.`,
          c.fact,
          rng,
          { coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    // 12 Drag-and-drop country map puzzles (4 countries spread out globally)
    for (let i = 0; i < 12; i++) {
      const maxTier = Math.min(5, Math.ceil((i + 3) / 3)) as DifficultyTier;
      const group = shuffleArray(mapCountries.filter((c) => c.tier <= maxTier), rng);
      const chosen: CountryData[] = [];
      for (const cand of group) {
        const farEnough = chosen.every(
          (ex) => Math.hypot(ex.coords[0] - cand.coords[0], ex.coords[1] - cand.coords[1]) > 28
        );
        if (farEnough) chosen.push(cand);
        if (chosen.length === 4) break;
      }
      if (chosen.length === 4) {
        const tier = Math.max(...chosen.map((x) => x.tier)) as DifficultyTier;
        all.push(
          buildDragDropMap(
            `cat1-dd-${i}`,
            'countries',
            tier,
            'Berilgan to‘rt davlat nomini xaritadagi tegishli nuqtalarga joylashtiring:',
            chosen.map((x) => ({ label: x.name, coords: x.coords })),
            'Har bir nuqtaning qaysi materik va mintaqada joylashganiga e’tibor bering.',
            chosen.map((x) => `${x.name} (${CONTINENT_MAP[x.continent].name})`).join(' · '),
            `${chosen[0].name}: ${chosen[0].fact}`
          )
        );
      }
    }

    // 10 True/False country geography facts
    metricCountries.slice(0, 12).forEach(({ m, c }, idx) => {
      const claimLandlocked = idx % 2 === 0 ? m.landlocked : !m.landlocked;
      const isRight = claimLandlocked === m.landlocked;
      all.push({
        id: `cat1-tf-${c.iso2}`,
        categoryId: 'countries',
        format: 'true-false',
        difficulty: c.tier,
        prompt: `${c.name} — okean yoki ochiq dengizga bevosita chiqishi ${claimLandlocked ? 'BO‘LMAGAN (quruqlik bilan o‘ralgan)' : 'BOR'} davlat.`,
        hint: `${CONTINENT_MAP[c.continent].name} xaritasidagi sohil chizig‘ini eslang.`,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${c.name} ${m.landlocked ? 'dengizga chiqishi yo‘q (quruqlik bilan o‘ralgan) davlatdir.' : 'dengiz yoki okean sohiliga ega davlatdir.'}`,
        fact: m.economicNote2024,
        coords: c.coords,
        countryIso2: c.iso2,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
  }

  // ==================== 2. CAPITALS OF THE WORLD (110+) ====================
  {
    const shuffledCap = shuffleArray(COUNTRIES, rng);
    const forward = shuffledCap.slice(0, 60);
    const reverse = shuffledCap.slice(60, 88);

    forward.forEach((c) => {
      const sameCont = COUNTRIES.filter((o) => o.numericId !== c.numericId && o.continent === c.continent);
      const otherCont = COUNTRIES.filter((o) => o.numericId !== c.numericId && o.continent !== c.continent);
      const wrongCaps = shuffleArray([...sameCont.slice(0, 6), ...otherCont], rng)
        .map((o) => o.capital)
        .filter((cap) => cap !== c.capital);
      all.push(
        buildChoice(
          `cat2-fwd-${c.numericId}`,
          'capitals',
          c.tier,
          `${c.name} davlatining poytaxti qaysi shahar?`,
          c.capital,
          wrongCaps,
          `Materik: ${CONTINENT_MAP[c.continent].name}.`,
          `${c.name} davlatining rasmiy poytaxti — ${c.capital}.`,
          c.fact,
          rng,
          { coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    reverse.forEach((c) => {
      const sameCont = COUNTRIES.filter((o) => o.numericId !== c.numericId && o.continent === c.continent);
      const wrongNames = shuffleArray([...sameCont, ...COUNTRIES], rng)
        .map((o) => o.name)
        .filter((n) => n !== c.name);
      all.push(
        buildChoice(
          `cat2-rev-${c.numericId}`,
          'capitals',
          c.tier,
          `${c.capital} shahri qaysi davlatning poytaxti hisoblanadi?`,
          c.name,
          wrongNames,
          `${CONTINENT_MAP[c.continent].name} mintaqasida joylashgan.`,
          `${c.capital} — ${c.name} davlatining poytaxti.`,
          c.fact,
          rng,
          { coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    // 20 Match Capital 4-pair boards
    for (let i = 0; i < 20; i++) {
      const start = (i * 4) % (COUNTRIES.length - 4);
      const slice = shuffleArray(COUNTRIES, rng).slice(start, start + 4);
      if (slice.length === 4) {
        const tier = Math.max(...slice.map((x) => x.tier)) as DifficultyTier;
        all.push(
          buildMatch(
            `cat2-match-${i}`,
            'capitals',
            'match-capital',
            tier,
            'Har bir davlatni o‘zining to‘g‘ri poytaxti bilan moslang:',
            'Davlat',
            'Poytaxt',
            slice.map((s) => ({ left: s.name, right: s.capital, leftIso2: s.iso2 })),
            'Avval eng aniq biladigan davlatlaringizni moslashtiring.',
            slice.map((s) => `${s.name} → ${s.capital}`).join(' · '),
            slice[0].fact
          )
        );
      }
    }

    // Special multi-capital / planned capital questions
    const specialCapitals: { id: string; prompt: string; correct: boolean; tier: DifficultyTier; hint: string; exp: string; fact: string }[] = [
      { id: 'cat2-tf-au', prompt: 'Avstraliya davlatining poytaxti Sidney shahri hisoblanadi.', correct: false, tier: 1, hint: 'Sidney va Melburn o‘rtasidagi raqobat tufayli maxsus poytaxt qurilgan.', exp: 'Noto‘g‘ri! Sidney eng yirik shahar bo‘lsa-da, Avstraliya poytaxti Kanberra shahridir.', fact: 'Kanberra 1913-yilda maxsus reja asosida barpo etilgan.' },
      { id: 'cat2-tf-tr', prompt: 'Turkiyaning poytaxti Istanbul emas, Anqara shahridir.', correct: true, tier: 1, hint: '1923-yilda Respublika tashkil topgach poytaxt ko‘chirilgan.', exp: 'To‘g‘ri! Anqara 1923-yildan beri Turkiya Respublikasining poytaxtidir.', fact: 'Istanbul esa mamlakatning eng yirik iqtisodiy va madaniy shahri.' },
      { id: 'cat2-tf-ch', prompt: 'Shveysariyaning amaldagi poytaxti (federal shahri) Syurix emas, Bern hisoblanadi.', correct: true, tier: 2, hint: 'Syurix va Jeneva moliyaviy markazlar, ammo parlament qayerda?', exp: 'To‘g‘ri! Bern Shveysariyaning federal markazi (poytaxti) vazifasini bajaradi.', fact: 'Shveysariya konstitutsiyasida rasmiy «poytaxt» atamasi o‘rniga «federal shahar» maqomi ishlatiladi.' },
      { id: 'cat2-tf-za', prompt: 'Janubiy Afrika Respublikasi uchta rasmiy poytaxtga ega: Pretoriya, Keyptaun va Blumfonteyn.', correct: true, tier: 3, hint: 'Ijroiya, qonun chiqaruvchi va sud hokimiyati uch shaharga bo‘lingan.', exp: 'To‘g‘ri! Pretoriya — ijroiya, Keyptaun — parlament, Blumfonteyn — sud poytaxti.', fact: 'Bu dunyodagi yagona uch poytaxtli davlat modelidir.' },
      { id: 'cat2-tf-kz', prompt: 'Qozog‘iston poytaxti 1997-yilda Olmaotadan Ostonaga ko‘chirilgan.', correct: true, tier: 2, hint: 'Ishim daryosi bo‘yidagi zamonaviy poytaxt.', exp: 'To‘g‘ri! 1997-yilda poytaxt mamlakat markazidagi Ostonaga ko‘chirilgan.', fact: 'Ostona dunyodagi eng sovuq qishli poytaxtlardan biri (Ulan-Batordan keyin ikkinchi o‘rinda).' },
      { id: 'cat2-tf-br', prompt: 'Braziliyaning poytaxti Rio-de-Janeyro shahridir.', correct: false, tier: 1, hint: '1960-yilda ichki hududda yangi poytaxt qurilgan.', exp: 'Noto‘g‘ri! 1960-yildan beri poytaxt — Braziliya shahri.', fact: 'Braziliya shahri me’mor Oskar Nimeyer va shaharsoz Lusio Kosta rejasi asosida samolyot shaklida qurilgan.' },
    ];
    specialCapitals.forEach((sc) => {
      all.push({
        id: sc.id,
        categoryId: 'capitals',
        format: 'true-false',
        difficulty: sc.tier,
        prompt: sc.prompt,
        hint: sc.hint,
        explanation: sc.exp,
        fact: sc.fact,
        payload: { kind: 'true-false', correct: sc.correct },
      });
    });
  }

  // ==================== 3. NATIONAL FLAGS (108+) ====================
  {
    const flagCountries = shuffleArray(COUNTRIES, rng).slice(0, 88);
    flagCountries.forEach((c) => {
      const sameCont = COUNTRIES.filter((o) => o.numericId !== c.numericId && o.continent === c.continent);
      const wrong = shuffleArray([...sameCont, ...COUNTRIES], rng)
        .map((o) => o.name)
        .filter((n) => n !== c.name);
      all.push(
        buildChoice(
          `cat3-flag-${c.numericId}`,
          'flags',
          c.tier,
          'Tasvirdagi davlat bayrog‘i qaysi mamlakatga tegishli?',
          c.name,
          wrong,
          `Materik: ${CONTINENT_MAP[c.continent].name} · Poytaxti: ${c.capital}`,
          `Bu ${c.name} davlatining rasmiy bayrog‘i (poytaxti: ${c.capital}).`,
          c.fact,
          rng,
          { format: 'flag-identify', flagIso2: c.iso2, coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    EXTRA_FLAG_FACTS.forEach((seed) => {
      all.push(
        buildChoice(
          seed.id,
          'flags',
          seed.tier,
          seed.prompt,
          seed.options[0],
          seed.options.slice(1),
          seed.hint,
          seed.explanation,
          seed.fact,
          rng,
          { coords: seed.coords, countryIso2: seed.countryIso2 }
        )
      );
    });

    const flagTFs: { id: string; prompt: string; correct: boolean; tier: DifficultyTier; hint: string; exp: string; fact: string; iso2: string }[] = [
      { id: 'cat3-tf-jp', prompt: 'Yaponiya bayrog‘idagi qizil doira («Hinomaru») ko‘tarilayotgan quyoshni anglatadi.', correct: true, tier: 1, hint: 'Yaponiya «Kunchiqar yurt» deb ataladi.', exp: 'To‘g‘ri! Oq fonda qizil quyosh doirasi Yaponiyaning qadimiy milliy ramzidir.', fact: 'Yapon tilida mamlakat nomi «Nihon» — «Quyosh ildizi» degan ma’noni beradi.', iso2: 'jp' },
      { id: 'cat3-tf-id-mc', prompt: 'Indoneziya va Monako bayroqlari bir xil qizil-oq gorizontal rangga ega, faqat tomonlar nisbati farq qiladi.', correct: true, tier: 4, hint: 'Ikkalasida ham tepada qizil, pastda oq yo‘lak.', exp: 'To‘g‘ri! Indoneziya bayrog‘i 2:3 nisbatda, Monako bayrog‘i esa 4:5 nisbatda tasdiqlangan.', fact: 'Polsha bayrog‘ida esa aksincha — tepasi oq, pasti qizil rangda.', iso2: 'id' },
      { id: 'cat3-tf-uz-colors', prompt: 'O‘zbekiston bayrog‘ida to‘rtta asosiy rang (moviy, oq, yashil va qizil) qatnashgan.', correct: true, tier: 1, hint: 'Gorizontal yo‘llar orasida ingichka qizil chiziqlar ham bor.', exp: 'To‘g‘ri! Moviy, oq va yashil keng yo‘llar ikkita ingichka qizil hoshiya bilan ajratilgan.', fact: 'Bayroq 1991-yil 18-noyabrda qabul qilingan.', iso2: 'uz' },
      { id: 'cat3-tf-ar-sun', prompt: 'Argentina va Urugvay bayroqlarida oltin «May quyoshi» tasvirlangan.', correct: true, tier: 3, hint: 'La-Plata mintaqasidagi ikki qo‘shni Janubiy Amerika davlati.', exp: 'To‘g‘ri! Har ikki bayroqda yuzli oltin May quyoshi mustaqillik ramzi sifatida aks etgan.', fact: 'Bu an’ana Inklar quyosh xudosi Inti timsoli bilan bog‘liq.', iso2: 'ar' },
      { id: 'cat3-tf-ke', prompt: 'Keniya bayrog‘ida an’anaviy Maasai qalqoni va ikki nayza tasvirlangan.', correct: true, tier: 3, hint: 'Sharqiy Afrikadagi qora-qizil-yashil bayroq.', exp: 'To‘g‘ri! Markazda oq-qora-qizil Maasai qalqoni va kesishgan ikki nayza joylashgan.', fact: 'Qalqon ozodlik va vatanni himoya qilish tayyorligini anglatadi.', iso2: 'ke' },
      { id: 'cat3-tf-sa-colors', prompt: 'Saudiya Arabistoni bayrog‘i yashil fonda oq qilich va yozuvga ega bo‘lib, davlat qonuniga ko‘ra hech qachon motamda yarim tushirilmaydi.', correct: true, tier: 4, hint: 'Unda muqaddas kalima yozilgani sababli shunday qoida mavjud.', exp: 'To‘g‘ri! Bayroqdagi muqaddas yozuvga hurmat sifatida Saudiya Arabistoni bayrog‘i yarim tushirilmaydi.', fact: 'Bayroq ikki tomonlama tikiladi, shunda yozuv har ikki tomondan o‘ngdan chapga to‘g‘ri o‘qiladi.', iso2: 'sa' },
      { id: 'cat3-tf-za', prompt: 'Janubiy Afrika Respublikasi bayrog‘ida jami olti xil rang (qora, sariq, yashil, oq, qizil, ko‘k) mavjud.', correct: true, tier: 3, hint: 'Y shaklidagi yashil chiziq turli ranglarni birlashtiradi.', exp: 'To‘g‘ri! 1994-yilda qabul qilingan Y shaklidagi bayroqda 6 ta rang birlashgan.', fact: 'Y shakli turli xalq va madaniyatlarning yagona yo‘lga birlashuvini anglatadi.', iso2: 'za' },
      { id: 'cat3-tf-kr', prompt: 'Janubiy Koreya bayrog‘idagi («Taegeukgi») ko‘k va qizil doira tabiatdagi muvozanat (In va Yan)ni bildiradi.', correct: true, tier: 2, hint: 'Atrofida to‘rtta qora trigramma (osmon, yer, suv, olov) joylashgan.', exp: 'To‘g‘ri! Qizil va ko‘k Taegeuk doirasi koinot uyg‘unligi va muvozanatini ifodalaydi.', fact: 'To‘rtta burchakdagi chiziqlar esa to‘rt unsur va to‘rt faslni aks ettiradi.', iso2: 'kr' },
      { id: 'cat3-tf-mz', prompt: 'Mozambik bayrog‘ida ochiq kitob va dehqonchilik asbobi (ketmon) tasvirlangan.', correct: true, tier: 5, hint: 'Janubiy-Sharqiy Afrikadagi davlat bayrog‘i.', exp: 'To‘g‘ri! Mozambik bayrog‘ida ta’lim (kitob), mehnat (ketmon) va mudofaa ramzlari tasvirlangan.', fact: 'Kitob ta’lim va taraqqiyotning muhimligini anglatadi.', iso2: 'mz' },
      { id: 'cat3-tf-cn-stars', prompt: 'Xitoy bayrog‘ida bitta katta yulduz va uning atrofida to‘rtta kichikroq yulduz joylashgan.', correct: true, tier: 1, hint: 'Qizil fonda yuqori chap burchakda 5 ta sariq yulduz.', exp: 'To‘g‘ri! Beshta besh qirrali oltin yulduz Xitoy Xalq Respublikasi bayrog‘ining ajralmas qismidir.', fact: 'Qizil rang inqilob va baxt-saodat ramzi sifatida tanlangan.', iso2: 'cn' },
    ];
    flagTFs.forEach((f) => {
      all.push({
        id: f.id,
        categoryId: 'flags',
        format: 'true-false',
        difficulty: f.tier,
        prompt: f.prompt,
        hint: f.hint,
        explanation: f.exp,
        fact: f.fact,
        countryIso2: f.iso2,
        payload: { kind: 'true-false', correct: f.correct },
      });
    });
  }

  // ==================== 4. BORDERS & NEIGHBORS (106+) ====================
  {
    const withNeighbors = metricCountries.filter((x) => x.m.neighbors.length >= 2);
    const allMetricNames = metricCountries.map((x) => x.c.name);

    withNeighbors.forEach(({ m, c }) => {
      const targetNeighbor = m.neighbors[0];
      const nonNeighbors = shuffleArray(
        allMetricNames.filter((n) => n !== c.name && !m.neighbors.includes(n)),
        rng
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat4-has-${c.iso2}`,
          'borders-neighbors',
          c.tier,
          `Quyidagi davlatlardan qaysi biri ${c.name} bilan bevosita QURUQLIK CHEGARASIGA EGA?`,
          targetNeighbor,
          nonNeighbors,
          `${c.name} ${CONTINENT_MAP[c.continent].name} mintaqasida ${m.neighborCount} davlat bilan chegaradosh.`,
          `${c.name} bevosita ${m.neighbors.join(', ')} davlatlari bilan chegaradosh.`,
          m.economicNote2024,
          rng,
          { coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    withNeighbors.slice(0, 32).forEach(({ m, c }) => {
      const intruder = shuffleArray(
        allMetricNames.filter((n) => n !== c.name && !m.neighbors.includes(n)),
        rng
      )[0];
      const realThree = shuffleArray(m.neighbors, rng);
      if (realThree.length >= 3 && intruder) {
        all.push(
          buildChoice(
            `cat4-not-${c.iso2}`,
            'borders-neighbors',
            Math.min(5, c.tier + 1) as DifficultyTier,
            `Quyidagi davlatlardan qaysi biri ${c.name} bilan chegaradosh EMAS?`,
            intruder,
            realThree.slice(0, 3),
            `${c.name}ning qo‘shnilarini xaritada tasavvur qilib ko‘ring.`,
            `${intruder} ${c.name} bilan chegaradosh emas. Haqiqiy qo‘shnilar: ${m.neighbors.join(', ')}.`,
            `${c.name} jami ${m.neighborCount} ta qo‘shni bilan chegaraga ega.`,
            rng,
            { coords: c.coords, countryIso2: c.iso2 }
          )
        );
      } else if (realThree.length >= 1) {
        // Fallback: ask neighbor count!
        const opts = Array.from(
          new Set([
            `${m.neighborCount} ta`,
            `${m.neighborCount + 2} ta`,
            `${Math.max(1, m.neighborCount - 1)} ta`,
            `${m.neighborCount + 4} ta`,
          ])
        ).filter((o) => o !== `${m.neighborCount} ta`);
        all.push(
          buildChoice(
            `cat4-cnt-${c.iso2}`,
            'borders-neighbors',
            Math.min(5, c.tier + 1) as DifficultyTier,
            `${c.name} jami nechta suveren qo‘shni davlat bilan quruqlik chegarasiga ega?`,
            `${m.neighborCount} ta`,
            opts,
            `Qo‘shnilaridan biri — ${m.neighbors[0]}.`,
            `${c.name} ${m.neighborCount} ta davlat bilan chegaradosh: ${m.neighbors.join(', ')}.`,
            m.economicNote2024,
            rng,
            { coords: c.coords, countryIso2: c.iso2 }
          )
        );
      }
    });

    // 14 True/False border facts
    withNeighbors.slice(0, 14).forEach(({ m, c }, idx) => {
      const pickReal = idx % 2 === 0;
      const otherName = pickReal
        ? m.neighbors[m.neighbors.length - 1]
        : shuffleArray(
            allMetricNames.filter((n) => n !== c.name && !m.neighbors.includes(n)),
            rng
          )[0];
      all.push({
        id: `cat4-tf-${c.iso2}`,
        categoryId: 'borders-neighbors',
        format: 'true-false',
        difficulty: c.tier,
        prompt: `${c.name} va ${otherName} davlatlari umumiy quruqlik chegarasiga ega.`,
        hint: `${CONTINENT_MAP[c.continent].name} siyosiy xaritasini eslang.`,
        explanation: `${pickReal ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${c.name}ning quruqlik qo‘shnilari: ${m.neighbors.join(', ')}.`,
        fact: `${c.name} jami ${m.neighborCount} ta qo‘shni davlat bilan chegaradosh.`,
        coords: c.coords,
        countryIso2: c.iso2,
        payload: { kind: 'true-false', correct: pickReal },
      });
    });

    // 12 Match border pairs (unambiguous: country -> unique neighbor cluster string)
    for (let i = 0; i < 12; i++) {
      const slice = shuffleArray(withNeighbors, rng).slice(0, 4);
      all.push(
        buildMatch(
          `cat4-match-${i}`,
          'borders-neighbors',
          'match-feature',
          ((i % 4) + 2) as DifficultyTier,
          'Har bir davlatni uning haqiqiy qo‘shnilari ro‘yxati bilan moslang:',
          'Davlat',
          'Qo‘shni davlatlari',
          slice.map(({ m, c }) => ({
            left: c.name,
            right: m.neighbors.slice(0, 2).join(' va ') + ` (${m.neighborCount} qo‘shni)`,
            leftIso2: c.iso2,
          })),
          'Har bir davlatning mintaqasi va qo‘shnilari soniga e’tibor bering.',
          slice.map(({ m, c }) => `${c.name}: ${m.neighbors.slice(0, 3).join(', ')}`).join(' · '),
          'Xitoy va Rossiya 14 tadan qo‘shni bilan dunyoda rekordchi hisoblanadi.'
        )
      );
    }

    // 8 Drag-drop neighbor groups & 6 Ordering by neighbor count
    for (let i = 0; i < 8; i++) {
      const slice = shuffleArray(withNeighbors, rng).slice(0, 4);
      const distinctRegions: typeof slice = [];
      for (const item of withNeighbors) {
        if (
          distinctRegions.every(
            (ex) => Math.hypot(ex.c.coords[0] - item.c.coords[0], ex.c.coords[1] - item.c.coords[1]) > 28
          )
        ) {
          distinctRegions.push(item);
        }
        if (distinctRegions.length === 4) break;
      }
      const chosen = slice.length === 4 && i % 2 === 1 ? slice : distinctRegions;
      // Ensure min spacing if random slice used
      const spaced = chosen.every((a, idxA) =>
        chosen.every((b, idxB) => idxA === idxB || Math.hypot(a.c.coords[0] - b.c.coords[0], a.c.coords[1] - b.c.coords[1]) > 18)
      )
        ? chosen
        : shuffleArray(distinctRegions, rng);

      all.push(
        buildDragDropMap(
          `cat4-dd-${i}`,
          'borders-neighbors',
          ((i % 4) + 1) as DifficultyTier,
          'Qo‘shnichilik xaritasi topshirig‘i: davlatlarni o‘z geografik o‘rniga joylashtiring:',
          spaced.map((x) => ({ label: x.c.name, coords: x.c.coords })),
          'Chegara chiziqlari qaysi qit’ada joylashganini tekshiring.',
          spaced.map((x) => `${x.c.name} (${x.m.neighborCount} qo‘shni)`).join(' · '),
          spaced[0].m.economicNote2024
        )
      );
    }

    for (let i = 0; i < 8; i++) {
      const pool = shuffleArray(metricCountries, rng);
      const uniqueCounts: typeof pool = [];
      const seenCnt = new Set<number>();
      for (const item of pool) {
        if (!seenCnt.has(item.m.neighborCount)) {
          seenCnt.add(item.m.neighborCount);
          uniqueCounts.push(item);
        }
        if (uniqueCounts.length === 4) break;
      }
      uniqueCounts.sort((a, b) => b.m.neighborCount - a.m.neighborCount);
      all.push(
        buildOrdering(
          `cat4-ord-${i}`,
          'borders-neighbors',
          ((i % 4) + 2) as DifficultyTier,
          'Quyidagi davlatlarni QURUQLIK QO‘SHNILARI SONI bo‘yicha eng ko‘pidan eng kamiga tartiblang:',
          'Eng ko‘p qo‘shnidan eng kamiga',
          uniqueCounts.map(({ m, c }) => ({
            label: c.name,
            detail: `${m.neighborCount} ta qo‘shni`,
          })),
          'Orol davlatlarda quruqlik qo‘shnisi 0 ta, yirik materik davlatlarda esa ko‘p bo‘ladi.',
          uniqueCounts.map(({ m, c }) => `${c.name} (${m.neighborCount})`).join(' > '),
          'O‘zbekiston Markaziy Osiyoning barcha 4 qo‘shnisi hamda Afg‘oniston bilan chegaradosh (5 ta).',
          rng
        )
      );
    }
  }

  // ==================== 5. AREA & POPULATION (106+, 2024 BMT cited) ====================
  {
    // 24 Area Orderings
    for (let i = 0; i < 24; i++) {
      const pool = shuffleArray(metricCountries, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        const cleanGap = picked.every(
          (ex) => Math.abs(ex.m.areaKm2 - item.m.areaKm2) / Math.max(ex.m.areaKm2, item.m.areaKm2) > 0.22
        );
        if (cleanGap) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.m.areaKm2 - a.m.areaKm2);
        all.push(
          buildOrdering(
            `cat5-ord-area-${i}`,
            'area-population',
            ((i % 5) + 1) as DifficultyTier,
            'Ushbu davlatlarni HUDUD MAYDONI bo‘yicha eng kattasidan eng kichigiga tartiblang:',
            'Eng kattadan eng kichikka (km²)',
            picked.map(({ m, c }) => ({
              label: c.name,
              detail: `${m.areaKm2.toLocaleString('uz-UZ')} km²`,
            })),
            'Maydoni million km² dan katta davlatlarni birinchi o‘ringa qo‘ying.',
            picked.map(({ m, c }) => `${c.name} (${m.areaKm2.toLocaleString('uz-UZ')} km²)`).join(' > '),
            'Dunyodagi eng katta davlat Rossiya (17,1 mln km²), keyin Kanada, AQSh va Xitoy turadi.',
            rng
          )
        );
      }
    }

    // 24 Population Orderings (2024 BMT)
    for (let i = 0; i < 24; i++) {
      const pool = shuffleArray(metricCountries, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        const cleanGap = picked.every(
          (ex) =>
            Math.abs(ex.m.popMillions2024 - item.m.popMillions2024) /
              Math.max(ex.m.popMillions2024, item.m.popMillions2024) >
            0.22
        );
        if (cleanGap) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.m.popMillions2024 - a.m.popMillions2024);
        all.push(
          buildOrdering(
            `cat5-ord-pop-${i}`,
            'area-population',
            ((i % 5) + 1) as DifficultyTier,
            '2024-yil BMT ma’lumotlariga ko‘ra davlatlarni AHOLI SONI bo‘yicha kamayish tartibida joylashtiring:',
            'Eng ko‘p aholidan eng kamiga (2024, BMT)',
            picked.map(({ m, c }) => ({
              label: c.name,
              detail: `${m.popMillions2024} mln kishi`,
            })),
            'Osiyo va yirik Amerika/Afrika davlatlari aholisini taqqoslang.',
            picked.map(({ m, c }) => `${c.name} (~${m.popMillions2024} mln)`).join(' > '),
            '2024-yilda Hindiston (1,45 mlrd) va Xitoy (1,42 mlrd) dunyo aholisining uchdan biridan ko‘pini tashkil etadi.',
            rng,
            '2024, BMT (UN World Population Prospects)'
          )
        );
      }
    }

    // 28 MCQ Area & Population comparisons
    for (let i = 0; i < 28; i++) {
      const pool = shuffleArray(metricCountries, rng);
      const picked: typeof pool = [];
      const isPop = i % 2 === 0;
      for (const item of pool) {
        const valA = isPop ? item.m.popMillions2024 : item.m.areaKm2;
        const ok = picked.every((ex) => {
          const valB = isPop ? ex.m.popMillions2024 : ex.m.areaKm2;
          return Math.abs(valA - valB) / Math.max(valA, valB) > 0.25;
        });
        if (ok) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) =>
          isPop ? b.m.popMillions2024 - a.m.popMillions2024 : b.m.areaKm2 - a.m.areaKm2
        );
        const winner = picked[0];
        all.push(
          buildChoice(
            `cat5-mcq-${i}`,
            'area-population',
            ((i % 4) + 1) as DifficultyTier,
            isPop
              ? '2024-yil BMT ma’lumotlariga ko‘ra quyidagi 4 davlatdan qaysi birining AHOLISI ENG KO‘P?'
              : 'Quyidagi 4 davlatdan qaysi birining HUDUD MAYDONI ENG KATTA?',
            winner.c.name,
            picked.slice(1).map((x) => x.c.name),
            `Ushbu davlat ${CONTINENT_MAP[winner.c.continent].name}da joylashgan.`,
            isPop
              ? `${winner.c.name} aholisi ~${winner.m.popMillions2024} mln kishi bilan bu to‘rtlikda 1-o‘rinda.`
              : `${winner.c.name} hududi ${winner.m.areaKm2.toLocaleString('uz-UZ')} km² bilan bu to‘rtlikda eng yirigi.`,
            winner.m.economicNote2024,
            rng,
            {
              dataSource: isPop ? '2024, BMT (UN WPP)' : 'Xalqaro kadastr ma’lumotlari',
              coords: winner.c.coords,
              countryIso2: winner.c.iso2,
            }
          )
        );
      }
    }

    // 18 True/False + 12 Match + 6 Map Select = 112 total
    metricCountries.slice(0, 18).forEach(({ m, c }, idx) => {
      const claimBigPop = idx % 2 === 0 ? m.popMillions2024 >= 50 : m.popMillions2024 < 50;
      const actualBig = m.popMillions2024 >= 50;
      all.push({
        id: `cat5-tf-${c.iso2}`,
        categoryId: 'area-population',
        format: 'true-false',
        difficulty: c.tier,
        prompt: `2024-yil BMT ma’lumotlariga ko‘ra ${c.name} aholisi ${claimBigPop ? '50 million kishidan ko‘p' : '50 million kishidan kam'}.`,
        hint: `Mintaqa: ${CONTINENT_MAP[c.continent].name}.`,
        explanation: `${claimBigPop === actualBig ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${c.name}ning 2024-yilgi aholisi taxminan ${m.popMillions2024} million kishini tashkil etadi.`,
        fact: m.economicNote2024,
        dataSource: '2024, BMT (UN WPP)',
        coords: c.coords,
        countryIso2: c.iso2,
        payload: { kind: 'true-false', correct: claimBigPop === actualBig },
      });
    });

    for (let i = 0; i < 12; i++) {
      const slice = shuffleArray(metricCountries, rng).slice(0, 4);
      all.push(
        buildMatch(
          `cat5-match-${i}`,
          'area-population',
          'match-feature',
          ((i % 4) + 2) as DifficultyTier,
          'Davlatlarni ularning taxminiy 2024-yilgi aholi va maydon ko‘rsatkichiga moslang:',
          'Davlat',
          'Ko‘rsatkich (2024, BMT)',
          slice.map(({ m, c }) => ({
            left: c.name,
            right: `~${m.popMillions2024} mln · ${(m.areaKm2 / 1000).toFixed(0)} ming km²`,
            leftIso2: c.iso2,
          })),
          'Yirik Osiyo/Amerika davlatlari bilan kichikroq davlatlar raqamlarini solishtiring.',
          slice.map(({ m, c }) => `${c.name}: ~${m.popMillions2024} mln`).join(' · '),
          'Aholi soni va hudud maydoni har doim ham mutanosib emas: masalan, Bangladesh kichik maydonda 173 mln aholiga ega.'
        )
      );
    }

    ['ru', 'ca', 'cn', 'br', 'au', 'in'].forEach((iso) => {
      const c = COUNTRY_BY_ISO2[iso];
      const m = COUNTRY_METRICS[iso];
      if (c && m) {
        all.push({
          id: `cat5-map-${iso}`,
          categoryId: 'area-population',
          format: 'map-select',
          difficulty: 1,
          prompt: `Dunyoning maydoni yoki aholisi bo‘yicha eng yirik davlatlaridan biri — ${c.name}ni xaritadan toping!`,
          hint: `Maydoni: ${m.areaKm2.toLocaleString('uz-UZ')} km² · Aholisi: ~${m.popMillions2024} mln (2024, BMT).`,
          explanation: `${c.name} — jahondagi eng yirik davlatlar qatoriga kiradi.`,
          fact: m.economicNote2024,
          dataSource: '2024, BMT (UN WPP)',
          coords: c.coords,
          countryIso2: c.iso2,
          payload: {
            kind: 'map-select',
            targetNumericId: c.numericId,
            targetLabel: c.name,
          },
        });
      }
    });
  }

  // ==================== 6. CONTINENTS & OCEANS (107+) ====================
  {
    const marineHotspots = OCEANS_AND_SEAS.map((o) => ({
      id: o.id,
      label: o.name,
      coords: o.coords,
    }));

    OCEANS_AND_SEAS.forEach((o) => {
      all.push({
        id: `cat6-map-${o.id}`,
        categoryId: 'continents-oceans',
        format: 'map-select',
        difficulty: o.kind === 'okean' ? 1 : o.kind === 'dengiz' ? 2 : 3,
        prompt: `Xaritadagi markerlar orasidan ${o.name}ni topib bosing!`,
        hint: `Turi: ${o.kind} · O‘lchami: ${o.areaOrWidth}.`,
        explanation: `${o.name}: ${o.fact}`,
        fact: o.fact,
        coords: o.coords,
        payload: {
          kind: 'map-select',
          targetLabel: o.name,
          targetPoint: { label: o.name, coords: o.coords },
          hotspotPool: marineHotspots,
        },
      });
    });

    const oceanMCQs: { id: string; prompt: string; options: [string, string, string, string]; tier: DifficultyTier; hint: string; exp: string; fact: string }[] = [
      { id: 'cat6-q1', prompt: 'Yer yuzidagi eng chuqur joy — Mariana botig‘i (10 984 m) qaysi okeanda joylashgan?', options: ['Tinch okeani', 'Atlantika okeani', 'Hind okeani', 'Shimoliy Muz okeani'], tier: 1, hint: 'Eng katta okean tubida joylashgan.', exp: 'Mariana botig‘i g‘arbiy Tinch okeanida, Mariana orollari sharqida joylashgan.', fact: 'Uning eng chuqur nuqtasi Challenger Deep dengiz sathidan qariyb 11 km pastda.' },
      { id: 'cat6-q2', prompt: 'Bering bo‘g‘ozi qaysi ikki materikni bir-biridan ajratib turadi?', options: ['Osiyo va Shimoliy Amerika', 'Yevropa va Afrika', 'Osiyo va Avstraliya', 'Shimoliy va Janubiy Amerika'], tier: 2, hint: 'Chukotka va Alyaska yarimorollari oralig‘ida.', exp: 'Kengligi 85 km bo‘lgan Bering bo‘g‘ozi Osiyo va Shimoliy Amerikani ajratib, Tinch va Shimoliy Muz okeanlarini bog‘laydi.', fact: 'Muzlik davrida bu yerda Beringiya quruqlik ko‘prigi mavjud bo‘lgan.' },
      { id: 'cat6-q3', prompt: 'Qaysi bo‘g‘oz Ispaniya (Yevropa) va Marokash (Afrika)ni ajratib turadi?', options: ['Gibraltar bo‘g‘ozi', 'Bosfor bo‘g‘ozi', 'Malakka bo‘g‘ozi', 'La-Mansh bo‘g‘ozi'], tier: 2, hint: 'Atlantika okeanini O‘rta yer dengizi bilan bog‘laydi.', exp: 'Gibraltar bo‘g‘ozi eng tor joyida atigi 14 km kenglikka ega.', fact: 'O‘rta yer dengizidan suv bug‘lanishi yuqori bo‘lgani uchun Atlantikadan doimiy oqim kirib turadi.' },
      { id: 'cat6-q4', prompt: 'Panama kanali qaysi ikki okean orasidagi dengiz qatnovini keskin qisqartiradi?', options: ['Atlantika va Tinch okeani', 'Hind va Atlantika okeani', 'Tinch va Shimoliy Muz okeani', 'Hind va Janubiy okean'], tier: 1, hint: 'Markaziy Amerikadagi Panama bo‘yni orqali o‘tadi.', exp: '1914-yilda ochilgan Panama kanali kemalarni Janubiy Amerikaning janubiy chekkasidan aylanib o‘tishdan saqlaydi.', fact: 'Kanalda kemalarni Gatun ko‘li sathiga (26 m) ko‘taradigan ulkan shlyuzlar ishlaydi.' },
      { id: 'cat6-q5', prompt: 'Qaysi materikda birorta ham mustaqil davlat mavjud emas va u xalqaro shartnoma bilan ilmiy tadqiqotlarga bag‘ishlangan?', options: ['Antarktida', 'Avstraliya', 'Janubiy Amerika', 'Yevropa'], tier: 1, hint: 'Janubiy qutb atrofida joylashgan muz qit’a.', exp: '1959-yilgi Antarktika shartnomasiga ko‘ra qit’a tinch ilmiy hamkorlik hududi hisoblanadi.', fact: 'Antarktida yer yuzidagi barcha muzliklarning qariyb 90% ini saqlaydi.' },
      { id: 'cat6-q6', prompt: 'Qaysi materik barcha to‘rtta yarimsharda joylashgan?', options: ['Afrika', 'Osiyo', 'Yevropa', 'Shimoliy Amerika'], tier: 2, hint: '0° kenglik va 0° uzunlik kesishmasi uning g‘arbiy qirg‘og‘i yaqinida.', exp: 'Afrika ham Ekvator, ham Grinvich meridiani bilan kesiladi.', fact: 'Afrikada dunyodagi eng ko‘p — 54 ta suveren davlat joylashgan.' },
      { id: 'cat6-q7', prompt: 'Qaysi dengizning hech qanday qirg‘og‘i yo‘q, chegaralari faqat okean oqimlari bilan belgilanadi?', options: ['Sargasso dengizi', 'Qizil dengiz', 'Karib dengizi', 'Boltiq dengizi'], tier: 4, hint: 'Shimoliy Atlantika okeanining markazida joylashgan.', exp: 'Sargasso dengizi Golfstrim, Shimoliy Atlantika, Kanar va Shimoliy Passat oqimlari aylanasi bilan o‘ralgan.', fact: 'Nomi suv yuzasida suzib yuruvchi Sargassum suv o‘tlaridan kelib chiqqan.' },
      { id: 'cat6-q8', prompt: 'Suvaysh kanali qaysi ikki dengizni bog‘laydi?', options: ['O‘rta yer dengizi va Qizil dengiz', 'Qora dengiz va Marmar dengizi', 'Karib dengizi va Tinch okeani', 'Boltiq dengizi va Shimoliy dengiz'], tier: 2, hint: 'Misr hududidan o‘tuvchi sun’iy suv yo‘li.', exp: 'Suvaysh kanali Afrikani Osiyodan ajratib turuvchi Sinay yarimoroli g‘arbidan o‘tadi.', fact: 'Panama kanalidan farqli ravishda Suvaysh kanalida shlyuzlar yo‘q.' },
      { id: 'cat6-q9', prompt: 'Dunyodagi eng kichik va eng sayoz okean qaysi?', options: ['Shimoliy Muz okeani', 'Hind okeani', 'Janubiy okean', 'Atlantika okeani'], tier: 1, hint: 'Shimoliy qutb atrofida joylashgan.', exp: 'Shimoliy Muz okeani 15,5 mln km² maydoni bilan eng kichik okeandir.', fact: 'Lomonosov suvosti tizmasi uni ikki asosiy chuqur havzaga ajratadi.' },
      { id: 'cat6-q10', prompt: 'Xormuz bo‘g‘ozi jahon iqtisodiyoti uchun nega o‘ta strategik ahamiyatga ega?', options: ['Fors ko‘rfazidan neft va gaz tashuvchi tankerlarning asosiy dengiz chiqish yo‘li', 'Yevropani Amerika bilan bog‘laydigan eng tor yo‘l', 'Shimoliy Muz okeanining yagona chiqish yo‘li', 'Janubiy Amerikadagi eng yirik temir rudasi yo‘li'], tier: 3, hint: 'Eron va Ummon/BAA oralig‘ida joylashgan.', exp: 'Jahon dengiz neft va suyultirilgan gaz savdosining qariyb beshdan bir qismi Xormuz bo‘g‘ozidan o‘tadi.', fact: 'Eng tor joyi atigi 39 kilometrni tashkil etadi.' },
    ];
    oceanMCQs.forEach((oq) => {
      all.push(
        buildChoice(oq.id, 'continents-oceans', oq.tier, oq.prompt, oq.options[0], oq.options.slice(1), oq.hint, oq.exp, oq.fact, rng)
      );
    });

    // 25 Country->Ocean/Continent classification questions
    shuffleArray(COUNTRIES, rng).slice(0, 26).forEach((c) => {
      const contInfo = CONTINENT_MAP[c.continent];
      const wrongs = shuffleArray(CONTINENTS.filter((ct) => ct.id !== c.continent).map((ct) => ct.name), rng).slice(0, 3);
      all.push(
        buildChoice(
          `cat6-c-${c.numericId}`,
          'continents-oceans',
          c.tier,
          `${c.name} qaysi materik (qit’a) tarkibiga kiradi?`,
          contInfo.name,
          wrongs,
          `Poytaxti: ${c.capital}.`,
          `${c.name} ${contInfo.name} materik/mintaqasida joylashgan (${contInfo.areaSqKm}).`,
          contInfo.keyFact,
          rng,
          { coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    // 14 Drag-and-drop oceans/straits/continents
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(OCEANS_AND_SEAS, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 35)) {
          picked.push(item);
        }
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(
          buildDragDropMap(
            `cat6-dd-${i}`,
            'continents-oceans',
            ((i % 4) + 1) as DifficultyTier,
            'Okean, dengiz, bo‘g‘oz yoki kanallarni xaritadagi joyiga sudrab qo‘ying:',
            picked.map((p) => ({ label: p.name, coords: p.coords })),
            'Suv havzasining qaysi materiklar orasida joylashganiga e’tibor bering.',
            picked.map((p) => `${p.name} (${p.kind})`).join(' · '),
            picked[0].fact
          )
        );
      }
    }

    // 15 Match boards (Continent <-> Key Feature / Landmark; Marine feature <-> Size/Role)
    for (let i = 0; i < 15; i++) {
      if (i % 2 === 0) {
        const contSlice = shuffleArray(CONTINENTS, rng).slice(0, 4);
        all.push(
          buildMatch(
            `cat6-match-${i}`,
            'continents-oceans',
            'match-feature',
            ((i % 3) + 1) as DifficultyTier,
            'Har bir materikni unga xos geografik obyekt bilan moslang:',
            'Materik',
            'Asosiy obyekt',
            contSlice.map((ct) => ({ left: ct.name, right: ct.landmarks[0] })),
            'Har bir materikning eng mashhur tog‘i, cho‘li yoki daryosini eslang.',
            contSlice.map((ct) => `${ct.name} → ${ct.landmarks[0]}`).join(' · '),
            contSlice[0].keyFact
          )
        );
      } else {
        const marineSlice = shuffleArray(OCEANS_AND_SEAS, rng).slice(0, 4);
        all.push(
          buildMatch(
            `cat6-match-${i}`,
            'continents-oceans',
            'match-feature',
            ((i % 4) + 2) as DifficultyTier,
            'Suv havzasini uning maydoni yoki o‘lchami bilan moslang:',
            'Okean / Dengiz / Bo‘g‘oz',
            'O‘lchami',
            marineSlice.map((m) => ({ left: m.name, right: `${m.areaOrWidth} (${m.kind})` })),
            'Okeanlar million km² bilan, bo‘g‘ozlar esa km kenglik/uzunlik bilan o‘lchanadi.',
            marineSlice.map((m) => `${m.name}: ${m.areaOrWidth}`).join(' · '),
            marineSlice[0].fact
          )
        );
      }
    }

    // 10 Orderings (Continents by area, Oceans by area, Oceans by depth)
    const oceanOrderedArea = [
      { label: 'Tinch okeani', detail: '165,2 mln km²' },
      { label: 'Atlantika okeani', detail: '106,5 mln km²' },
      { label: 'Hind okeani', detail: '70,6 mln km²' },
      { label: 'Janubiy okean', detail: '21,9 mln km²' },
      { label: 'Shimoliy Muz okeani', detail: '15,5 mln km²' },
    ];
    const contOrderedArea = [
      { label: 'Osiyo', detail: '44,58 mln km²' },
      { label: 'Afrika', detail: '30,37 mln km²' },
      { label: 'Shimoliy Amerika', detail: '24,71 mln km²' },
      { label: 'Janubiy Amerika', detail: '17,84 mln km²' },
      { label: 'Antarktida', detail: '14,20 mln km²' },
      { label: 'Yevropa', detail: '10,18 mln km²' },
      { label: 'Avstraliya va Okeaniya', detail: '8,53 mln km²' },
    ];
    for (let i = 0; i < 10; i++) {
      if (i < 3) {
        const subset = oceanOrderedArea.filter((_, idx) => idx !== (i + 1) % 5).slice(0, 4);
        all.push(
          buildOrdering(
            `cat6-ord-oc-${i}`,
            'continents-oceans',
            1,
            'Okeanlarni MAYDONI BO‘YICHA eng kattasidan eng kichigiga tartiblang:',
            'Eng kattadan eng kichikka (km²)',
            subset,
            'Tinch okeani eng katta, Shimoliy Muz okeani esa eng kichigidir.',
            subset.map((s) => `${s.label} (${s.detail})`).join(' > '),
            'Barcha okeanlar birgalikda Yer yuzasining ~71% ini egallaydi.',
            rng
          )
        );
      } else {
        const start = i % 4;
        const subset = contOrderedArea.slice(start, start + 4);
        all.push(
          buildOrdering(
            `cat6-ord-ct-${i}`,
            'continents-oceans',
            ((i % 3) + 1) as DifficultyTier,
            'Materiklarni HUDUD MAYDONI bo‘yicha eng kattasidan eng kichigiga tartiblang:',
            'Eng kattadan eng kichikka (km²)',
            subset,
            'Osiyo eng katta, Avstraliya esa eng kichik materik.',
            subset.map((s) => `${s.label} (${s.detail})`).join(' > '),
            'Osiyo va Afrika birgalikda barcha quruqlik maydonining yarmidan ko‘pini egallaydi.',
            rng
          )
        );
      }
    }

    // 18 True/False marine & continent checks
    OCEANS_AND_SEAS.slice(0, 14).forEach((o, idx) => {
      const claimTrue = idx % 2 === 0;
      const fakeKind = o.kind === 'okean' ? 'bo‘g‘oz' : 'okean';
      all.push({
        id: `cat6-tf-${o.id}`,
        categoryId: 'continents-oceans',
        format: 'true-false',
        difficulty: ((idx % 3) + 1) as DifficultyTier,
        prompt: claimTrue
          ? `${o.name} geografik tasnifda ${o.kind} bo‘lib, o‘lchami ${o.areaOrWidth}ni tashkil etadi.`
          : `${o.name} geografik tasnif bo‘yicha ${fakeKind} hisoblanadi.`,
        hint: o.fact,
        explanation: `${claimTrue ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${o.name} — ${o.kind} (${o.areaOrWidth}).`,
        fact: o.fact,
        coords: o.coords,
        payload: { kind: 'true-false', correct: claimTrue },
      });
    });
  }

  // ==================== 7. HIGHEST MOUNTAINS (106+) ====================
  {
    MOUNTAINS.forEach((m, idx) => {
      const wrongRanges = shuffleArray(
        Array.from(new Set(MOUNTAINS.map((x) => x.range))).filter((r) => r !== m.range),
        rng
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat7-rng-${m.id}`,
          'highest-mountains',
          m.elevationM > 7000 ? 2 : m.elevationM > 5000 ? 3 : 2,
          `${m.name} cho‘qqisi (${m.elevationM.toLocaleString('uz-UZ')} m) qaysi tog‘ tizmasida joylashgan?`,
          m.range,
          wrongRanges,
          `Mamlakat: ${m.country}.`,
          `${m.name} — ${m.range} tog‘ tizmasining cho‘qqisi (${m.country}).`,
          m.fact,
          rng,
          { coords: m.coords, countryIso2: m.countryIso2 }
        )
      );

      if (idx < 14) {
        const wrongCountries = shuffleArray(
          Array.from(new Set(MOUNTAINS.map((x) => x.country))).filter((cnt) => cnt !== m.country),
          rng
        ).slice(0, 3);
        all.push(
          buildChoice(
            `cat7-cnt-${m.id}`,
            'highest-mountains',
            ((idx % 4) + 1) as DifficultyTier,
            `${m.name} (${m.range}) qaysi mamlakat(lar) hududida joylashgan?`,
            m.country,
            wrongCountries,
            `Materik: ${CONTINENT_MAP[m.continent].name}.`,
            `${m.name} cho‘qqisi ${m.country} hududida joylashgan.`,
            m.fact,
            rng,
            { coords: m.coords, countryIso2: m.countryIso2 }
          )
        );
      }
    });

    const peakPool = MOUNTAINS.map((m) => ({ id: m.id, label: m.name, coords: m.coords }));
    MOUNTAINS.slice(0, 18).forEach((m) => {
      all.push({
        id: `cat7-map-${m.id}`,
        categoryId: 'highest-mountains',
        format: 'map-select',
        difficulty: m.elevationM > 8000 ? 2 : 3,
        prompt: `Dunyo xaritasi nuqtalaridan ${m.name} (${m.range}) joylashgan o‘rinni bosing!`,
        hint: `${CONTINENT_MAP[m.continent].name} · ${m.country}`,
        explanation: `${m.name} (${m.elevationM} m) — ${m.country} hududida.`,
        fact: m.fact,
        coords: m.coords,
        countryIso2: m.countryIso2,
        payload: {
          kind: 'map-select',
          targetLabel: m.name,
          targetPoint: { label: m.name, coords: m.coords },
          hotspotPool: peakPool,
        },
      });
    });

    // 20 Orderings by elevation (strictly >100m apart)
    for (let i = 0; i < 20; i++) {
      const shuffled = shuffleArray(MOUNTAINS, rng);
      const picked: typeof MOUNTAINS = [];
      for (const item of shuffled) {
        if (picked.every((ex) => Math.abs(ex.elevationM - item.elevationM) > 120)) {
          picked.push(item);
        }
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.elevationM - a.elevationM);
        all.push(
          buildOrdering(
            `cat7-ord-${i}`,
            'highest-mountains',
            ((i % 4) + 2) as DifficultyTier,
            'Ushbu tog‘ cho‘qqilarini ENG BALANDIDAN eng pastiga qarab tartiblang:',
            'Eng balanddan eng pastga (m)',
            picked.map((p) => ({
              label: `${p.name} (${p.range})`,
              detail: `${p.elevationM.toLocaleString('uz-UZ')} m`,
            })),
            'Himolay va Qoraqurum 8 mingliklari eng tepada turadi.',
            picked.map((p) => `${p.name} (${p.elevationM} m)`).join(' > '),
            'Yer yuzidagi barcha 14 ta 8 000 metrdan baland cho‘qqi faqat Osiyoda (Himolay va Qoraqurumda) joylashgan.',
            rng
          )
        );
      }
    }

    // 14 Drag-drop mountains + 14 Match boards + 12 True/False
    for (let i = 0; i < 14; i++) {
      const shuffled = shuffleArray(MOUNTAINS, rng);
      const picked: typeof MOUNTAINS = [];
      for (const item of shuffled) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 25)) {
          picked.push(item);
        }
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(
          buildDragDropMap(
            `cat7-dd-${i}`,
            'highest-mountains',
            ((i % 4) + 2) as DifficultyTier,
            'Mashhur cho‘qqilarni xaritadagi tog‘li hududlarga joylashtiring:',
            picked.map((p) => ({ label: p.name, coords: p.coords })),
            'Har bir cho‘qqining qaysi materikda joylashganini aniqlang.',
            picked.map((p) => `${p.name} (${p.country})`).join(' · '),
            picked[0].fact
          )
        );
      }
    }

    for (let i = 0; i < 14; i++) {
      const shuffled = shuffleArray(MOUNTAINS, rng);
      const picked: typeof MOUNTAINS = [];
      const seenRanges = new Set<string>();
      for (const item of shuffled) {
        if (!seenRanges.has(item.range)) {
          seenRanges.add(item.range);
          picked.push(item);
        }
        if (picked.length === 4) break;
      }
      all.push(
        buildMatch(
          `cat7-match-${i}`,
          'highest-mountains',
          'match-feature',
          ((i % 4) + 1) as DifficultyTier,
          'Cho‘qqilarni ular joylashgan tog‘ tizmasi va balandligi bilan moslang:',
          'Cho‘qqi',
          'Tog‘ tizmasi',
          picked.map((p) => ({ left: p.name, right: `${p.range} (${p.elevationM} m)`, leftIso2: p.countryIso2 })),
          'Har bir materikdagi mashhur tog‘ tizmasini eslang.',
          picked.map((p) => `${p.name} → ${p.range}`).join(' · '),
          picked[0].fact
        )
      );
    }

    MOUNTAINS.slice(0, 12).forEach((m, idx) => {
      const isRight = idx % 2 === 0;
      const statedRange = isRight
        ? m.range
        : MOUNTAINS.find((o) => o.range !== m.range)?.range || 'Alp tog‘lari';
      all.push({
        id: `cat7-tf-${m.id}`,
        categoryId: 'highest-mountains',
        format: 'true-false',
        difficulty: ((idx % 3) + 1) as DifficultyTier,
        prompt: `${m.name} cho‘qqisi ${statedRange} tizmasida joylashgan va balandligi ${m.elevationM.toLocaleString('uz-UZ')} m.`,
        hint: `Mamlakat: ${m.country}.`,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${m.name} aslida ${m.range} tizmasida (${m.country}) joylashgan.`,
        fact: m.fact,
        coords: m.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
  }

  // ==================== 8. RIVERS & LAKES (106+) ====================
  {
    const rivers = RIVERS_AND_LAKES.filter((w) => w.kind === 'daryo');
    const lakes = RIVERS_AND_LAKES.filter((w) => w.kind === 'ko‘l');

    RIVERS_AND_LAKES.forEach((w) => {
      const wrongConts = shuffleArray(CONTINENTS.filter((c) => c.id !== w.continent).map((c) => c.name), rng).slice(0, 3);
      all.push(
        buildChoice(
          `cat8-cont-${w.id}`,
          'rivers-lakes',
          w.metricValue > 6000 || w.id === 'amudarya' || w.id === 'syrdarya' ? 1 : 2,
          `${w.name} (${w.metricLabel}) qaysi materikda joylashgan?`,
          CONTINENT_MAP[w.continent].name,
          wrongConts,
          `Hudud: ${w.countries}.`,
          `${w.name} ${CONTINENT_MAP[w.continent].name}da (${w.countries}) joylashgan.`,
          w.fact,
          rng,
          { coords: w.coords }
        )
      );
    });

    // Country/location MCQs for rivers/lakes
    RIVERS_AND_LAKES.slice(0, 18).forEach((w, idx) => {
      const wrongs = shuffleArray(RIVERS_AND_LAKES.filter((o) => o.id !== w.id).map((o) => o.name), rng).slice(0, 3);
      all.push(
        buildChoice(
          `cat8-desc-${w.id}`,
          'rivers-lakes',
          ((idx % 4) + 2) as DifficultyTier,
          `Quyidagi ta’rif qaysi suv obyektiga tegishli? «${w.fact}»`,
          w.name,
          wrongs,
          `Materik: ${CONTINENT_MAP[w.continent].name}.`,
          `Bu ta’rif ${w.name} (${w.countries})ga tegishli.`,
          `${w.name} — ${w.metricLabel}.`,
          rng,
          { coords: w.coords }
        )
      );
    });

    const waterPool = RIVERS_AND_LAKES.map((w) => ({ id: w.id, label: w.name, coords: w.coords }));
    RIVERS_AND_LAKES.slice(0, 18).forEach((w) => {
      all.push({
        id: `cat8-map-${w.id}`,
        categoryId: 'rivers-lakes',
        format: 'map-select',
        difficulty: 2,
        prompt: `Xaritadan ${w.name} joylashgan nuqtani topib bosing!`,
        hint: `${CONTINENT_MAP[w.continent].name} · ${w.countries}`,
        explanation: `${w.name} (${w.metricLabel}) — ${w.countries}.`,
        fact: w.fact,
        coords: w.coords,
        payload: {
          kind: 'map-select',
          targetLabel: w.name,
          targetPoint: { label: w.name, coords: w.coords },
          hotspotPool: waterPool,
        },
      });
    });

    // 10 river length orderings + 6 lake area orderings
    for (let i = 0; i < 10; i++) {
      const pool = shuffleArray(rivers, rng);
      const picked: typeof rivers = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.abs(ex.metricValue - item.metricValue) > 150)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.metricValue - a.metricValue);
        all.push(
          buildOrdering(
            `cat8-ord-riv-${i}`,
            'rivers-lakes',
            ((i % 4) + 2) as DifficultyTier,
            'Ushbu daryolarni UZUNLIGI bo‘yicha eng uzunidan eng qisqasiga tartiblang:',
            'Eng uzundan eng qisqaga (km)',
            picked.map((p) => ({ label: p.name, detail: p.metricLabel })),
            'Nil, Amazonka, Yanszi va Missisipi 6 000 km dan uzun.',
            picked.map((p) => `${p.name} (${p.metricLabel})`).join(' > '),
            'Amazonka uzunligi bo‘yicha Nil bilan raqobatlashadi, suv hajmi bo‘yicha esa mutlaq rekordchi.',
            rng
          )
        );
      }
    }

    for (let i = 0; i < 6; i++) {
      const pool = shuffleArray(lakes, rng);
      const picked: typeof lakes = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.abs(ex.metricValue - item.metricValue) > 2500)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.metricValue - a.metricValue);
        all.push(
          buildOrdering(
            `cat8-ord-lak-${i}`,
            'rivers-lakes',
            ((i % 3) + 2) as DifficultyTier,
            'Ko‘llarni MAYDONI bo‘yicha eng kattasidan eng kichigiga tartiblang:',
            'Eng katta maydondan eng kichigiga (km²)',
            picked.map((p) => ({ label: p.name, detail: p.metricLabel })),
            'Kaspiy dengizi — dunyodagi eng katta ko‘l (371 000 km²).',
            picked.map((p) => `${p.name} (${p.metricLabel})`).join(' > '),
            'Yuqori ko‘l (Superior) eng katta chuchuk suvli ko‘l, Baykal esa eng chuqur ko‘ldir.',
            rng
          )
        );
      }
    }

    // 14 Drag-drop + 14 Match + 8 True/False
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(RIVERS_AND_LAKES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 25)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(
          buildDragDropMap(
            `cat8-dd-${i}`,
            'rivers-lakes',
            ((i % 4) + 1) as DifficultyTier,
            'Daryo va ko‘llarni xaritadagi joylashuviga moslab qo‘ying:',
            picked.map((p) => ({ label: p.name, coords: p.coords })),
            'Suv havzasining qaysi materikda joylashganini aniqlang.',
            picked.map((p) => `${p.name} (${CONTINENT_MAP[p.continent].name})`).join(' · '),
            picked[0].fact
          )
        );
      }
    }

    for (let i = 0; i < 14; i++) {
      const slice = shuffleArray(RIVERS_AND_LAKES, rng).slice(0, 4);
      all.push(
        buildMatch(
          `cat8-match-${i}`,
          'rivers-lakes',
          'match-feature',
          ((i % 4) + 2) as DifficultyTier,
          'Suv obyektlarini ularning hududi va o‘lchami bilan moslang:',
          'Daryo yoki ko‘l',
          'Hudud va o‘lcham',
          slice.map((w) => ({ left: w.name, right: `${w.countries.split(',')[0]} · ${w.metricLabel}` })),
          'Har bir daryo yoki ko‘l qaysi mamlakatlar hududidan o‘tishiga qarang.',
          slice.map((w) => `${w.name} → ${w.countries}`).join(' · '),
          slice[0].fact
        )
      );
    }

    RIVERS_AND_LAKES.slice(0, 8).forEach((w, idx) => {
      const isRight = idx % 2 === 0;
      const contShown = isRight ? w.continent : CONTINENTS.find((c) => c.id !== w.continent)!.id;
      all.push({
        id: `cat8-tf-${w.id}`,
        categoryId: 'rivers-lakes',
        format: 'true-false',
        difficulty: 2,
        prompt: `${w.name} (${w.metricLabel}) ${CONTINENT_MAP[contShown].name} materigida joylashgan.`,
        hint: `Mamlakatlar: ${w.countries}.`,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${w.name} aslida ${CONTINENT_MAP[w.continent].name}da joylashgan.`,
        fact: w.fact,
        coords: w.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
  }

  // ==================== 9. DESERTS, PLAINS & PLATEAUS (106+) ====================
  {
    DESERTS_PLAINS_PLATEAUS.forEach((l, idx) => {
      const wrongConts = shuffleArray(CONTINENTS.filter((c) => c.id !== l.continent).map((c) => c.name), rng).slice(0, 3);
      all.push(
        buildChoice(
          `cat9-cont-${l.id}`,
          'deserts-plains-plateaus',
          idx < 8 ? 1 : ((idx % 4) + 1) as DifficultyTier,
          `${l.name} (${l.kind}) qaysi materikda joylashgan?`,
          CONTINENT_MAP[l.continent].name,
          wrongConts,
          `Mintaqa: ${l.region}.`,
          `${l.name} ${CONTINENT_MAP[l.continent].name}da (${l.region}) joylashgan.`,
          l.fact,
          rng,
          { coords: l.coords }
        )
      );

      const wrongs = shuffleArray(DESERTS_PLAINS_PLATEAUS.filter((o) => o.id !== l.id).map((o) => o.name), rng).slice(0, 3);
      all.push(
        buildChoice(
          `cat9-fact-${l.id}`,
          'deserts-plains-plateaus',
          ((idx % 4) + 2) as DifficultyTier,
          `Quyidagi relyef shakli haqida gap ketmoqda: «${l.fact}» U qaysi?`,
          l.name,
          wrongs,
          `${CONTINENT_MAP[l.continent].name} (${l.region}) hududida.`,
          `Bu — ${l.name} (${l.areaOrElevLabel}).`,
          l.fact,
          rng,
          { coords: l.coords }
        )
      );
    });

    const landPool = DESERTS_PLAINS_PLATEAUS.map((l) => ({ id: l.id, label: l.name, coords: l.coords }));
    DESERTS_PLAINS_PLATEAUS.slice(0, 18).forEach((l) => {
      all.push({
        id: `cat9-map-${l.id}`,
        categoryId: 'deserts-plains-plateaus',
        format: 'map-select',
        difficulty: 2,
        prompt: `Xaritadan ${l.name} joylashgan nuqtani toping!`,
        hint: `${l.kind.toUpperCase()} · ${l.region}`,
        explanation: `${l.name} — ${l.region} (${l.areaOrElevLabel}).`,
        fact: l.fact,
        coords: l.coords,
        payload: {
          kind: 'map-select',
          targetLabel: l.name,
          targetPoint: { label: l.name, coords: l.coords },
          hotspotPool: landPool,
        },
      });
    });

    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(DESERTS_PLAINS_PLATEAUS, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 25)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(
          buildDragDropMap(
            `cat9-dd-${i}`,
            'deserts-plains-plateaus',
            ((i % 4) + 2) as DifficultyTier,
            'Cho‘l, tekislik va yassitog‘liklarni xaritadagi nuqtalarga joylashtiring:',
            picked.map((p) => ({ label: p.name, coords: p.coords })),
            'Har bir relyef shaklining qaysi qit’aga xosligini aniqlang.',
            picked.map((p) => `${p.name} (${p.region})`).join(' · '),
            picked[0].fact
          )
        );
      }
    }

    for (let i = 0; i < 16; i++) {
      const slice = shuffleArray(DESERTS_PLAINS_PLATEAUS, rng).slice(0, 4);
      all.push(
        buildMatch(
          `cat9-match-${i}`,
          'deserts-plains-plateaus',
          'match-feature',
          ((i % 4) + 1) as DifficultyTier,
          'Relyef shakllarini ularning geografik mintaqasi bilan moslang:',
          'Cho‘l / Tekislik / Yassitog‘lik',
          'Mintaqa',
          slice.map((s) => ({ left: s.name, right: `${s.region} (${s.kind})` })),
          'Qizilqum, Turon va Ustyurt Markaziy Osiyoda joylashgan.',
          slice.map((s) => `${s.name} → ${s.region}`).join(' · '),
          slice[0].fact
        )
      );
    }

    const desertOrderSets: OrderSeed[] = [
      {
        id: 'cat9-ord-des-1',
        prompt: 'Issiq va kontinental cho‘llarni MAYDONI bo‘yicha eng kattasidan eng kichigiga tartiblang:',
        directionLabel: 'Eng kattadan eng kichikka (km²)',
        tier: 2,
        orderedItems: [
          { label: 'Sahroi Kabir', detail: '9,2 mln km²' },
          { label: 'Arabiston cho‘li', detail: '2,3 mln km²' },
          { label: 'Gobi cho‘li', detail: '1,3 mln km²' },
          { label: 'Atakama cho‘li', detail: '105 ming km²' },
        ],
        explanation: 'Sahroi Kabir issiq cho‘llar ichida mutlaq eng kattasi; Atakama esa maydoni kichik bo‘lsa ham eng qurg‘oqchisi.',
        fact: 'Qoraqum (~350 ming km²) va Qizilqum (~298 ming km²) Markaziy Osiyodagi asosiy cho‘llardir.',
      },
      {
        id: 'cat9-ord-plain-1',
        prompt: 'Tekislik va pasttekisliklarni MAYDONI bo‘yicha eng kattasidan eng kichigiga tartiblang:',
        directionLabel: 'Eng kattadan eng kichikka (km²)',
        tier: 3,
        orderedItems: [
          { label: 'Amazonka pasttekisligi', detail: '5,5 mln km²' },
          { label: 'G‘arbiy Sibir tekisligi', detail: '2,6 mln km²' },
          { label: 'Turon pasttekisligi', detail: '1,9 mln km²' },
          { label: 'Hind-Gang tekisligi', detail: '700 ming km²' },
        ],
        explanation: 'Amazonka pasttekisligi dunyodagi eng ulkan allyuvial tekislikdir.',
        fact: 'Turon pasttekisligi O‘zbekistonning g‘arbiy va markaziy qismini qamrab oladi.',
      },
    ];
    desertOrderSets.forEach((o) =>
      all.push(
        buildOrdering(o.id, 'deserts-plains-plateaus', o.tier, o.prompt, o.directionLabel, o.orderedItems, o.orderedItems[0].label, o.explanation, o.fact, rng)
      )
    );

    DESERTS_PLAINS_PLATEAUS.slice(0, 14).forEach((l, idx) => {
      const isRight = idx % 2 === 0;
      const fakeKind = l.kind === 'cho‘l' ? 'yassitog‘lik' : 'cho‘l';
      all.push({
        id: `cat9-tf-${l.id}`,
        categoryId: 'deserts-plains-plateaus',
        format: 'true-false',
        difficulty: 2,
        prompt: `${l.name} relyef shakli bo‘yicha ${isRight ? l.kind : fakeKind} bo‘lib, ${l.region}da joylashgan.`,
        hint: l.fact,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${l.name} — ${l.kind} (${l.region}).`,
        fact: l.fact,
        coords: l.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
  }

  // ==================== 10. VOLCANOES & EARTHQUAKE ZONES (104+) ====================
  {
    const volPool = VOLCANOES_AND_ZONES.map((v) => ({ id: v.id, label: v.name, coords: v.coords }));
    VOLCANOES_AND_ZONES.forEach((v, idx) => {
      all.push({
        id: `cat10-map-${v.id}`,
        categoryId: 'volcanoes-earthquakes',
        format: 'map-select',
        difficulty: idx < 5 ? 2 : 3,
        prompt: `Xaritadan ${v.name} joylashgan seysmik yoki vulqon nuqtasini toping!`,
        hint: `${v.location} (${CONTINENT_MAP[v.continent].name})`,
        explanation: `${v.name}: ${v.fact}`,
        fact: v.fact,
        coords: v.coords,
        payload: {
          kind: 'map-select',
          targetLabel: v.name,
          targetPoint: { label: v.name, coords: v.coords },
          hotspotPool: volPool,
        },
      });

      const wrongLocs = shuffleArray(
        VOLCANOES_AND_ZONES.filter((o) => o.id !== v.id).map((o) => o.location),
        rng
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat10-loc-${v.id}`,
          'volcanoes-earthquakes',
          ((idx % 4) + 1) as DifficultyTier,
          `${v.name} qayerda joylashgan?`,
          v.location,
          wrongLocs,
          `Materik: ${CONTINENT_MAP[v.continent].name}.`,
          `${v.name} — ${v.location}da joylashgan.`,
          v.fact,
          rng,
          { coords: v.coords }
        )
      );

      const wrongNames = shuffleArray(VOLCANOES_AND_ZONES.filter((o) => o.id !== v.id).map((o) => o.name), rng).slice(0, 3);
      all.push(
        buildChoice(
          `cat10-fact-${v.id}`,
          'volcanoes-earthquakes',
          ((idx % 4) + 2) as DifficultyTier,
          `Qaysi vulqon yoki seysmik zona haqida gap ketmoqda? «${v.fact}»`,
          v.name,
          wrongNames,
          `Hudud: ${v.location}.`,
          `Bu — ${v.name} (${v.location}).`,
          v.fact,
          rng,
          { coords: v.coords }
        )
      );
    });

    // 14 Drag-drop volcanoes + 14 Match + 12 Ordering + 22 Tectonic MCQs/TFs
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(VOLCANOES_AND_ZONES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 25)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(
          buildDragDropMap(
            `cat10-dd-${i}`,
            'volcanoes-earthquakes',
            ((i % 4) + 2) as DifficultyTier,
            'Vulqonlar va seysmik hududlarni xaritadagi nuqtalarga joylashtiring:',
            picked.map((p) => ({ label: p.name, coords: p.coords })),
            'Tinch okeani olov halqasi, O‘rta yer dengizi va Sharqiy Afrikani ajrating.',
            picked.map((p) => `${p.name} (${p.location})`).join(' · '),
            picked[0].fact
          )
        );
      }
    }

    for (let i = 0; i < 14; i++) {
      const slice = shuffleArray(VOLCANOES_AND_ZONES, rng).slice(0, 4);
      all.push(
        buildMatch(
          `cat10-match-${i}`,
          'volcanoes-earthquakes',
          'match-feature',
          ((i % 4) + 2) as DifficultyTier,
          'Vulqon va seysmik kamarlarni ularning joylashuvi bilan moslang:',
          'Vulqon / Kamar',
          'Joylashuvi',
          slice.map((s) => ({ left: s.name, right: s.location })),
          'Etna va Vezuviy Italiyada, Fuji Yaponiyada, Erebus Antarktidada.',
          slice.map((s) => `${s.name} → ${s.location}`).join(' · '),
          slice[0].fact
        )
      );
    }

    const volcanoesWithElev = VOLCANOES_AND_ZONES.filter((v) => v.elevationM);
    for (let i = 0; i < 12; i++) {
      const pool = shuffleArray(volcanoesWithElev, rng);
      const picked: typeof volcanoesWithElev = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.abs((ex.elevationM || 0) - (item.elevationM || 0)) > 150)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => (b.elevationM || 0) - (a.elevationM || 0));
        all.push(
          buildOrdering(
            `cat10-ord-${i}`,
            'volcanoes-earthquakes',
            ((i % 4) + 2) as DifficultyTier,
            'Vulqonlarni BALANDLIGI bo‘yicha eng balandidan eng pastiga tartiblang:',
            'Eng balanddan eng pastga (m)',
            picked.map((p) => ({ label: p.name, detail: `${p.elevationM} m` })),
            'And vulqonlari (Kotopaxi 5 897 m) juda baland; Vezuviy va Krakatau pastroq.',
            picked.map((p) => `${p.name} (${p.elevationM} m)`).join(' > '),
            'Okean tagidan o‘lchanganda Gavayidagi Mauna-Kea 10 200 m dan baland.',
            rng
          )
        );
      }
    }

    const tectonicExtras: { id: string; prompt: string; correct: boolean; tier: DifficultyTier; hint: string; exp: string; fact: string }[] = [
      { id: 'cat10-tf-1', prompt: 'Tinch okeani olov halqasi dunyodagi faol vulqonlarning qariyb 75% ini o‘z ichiga oladi.', correct: true, tier: 2, hint: 'Yaponiya, Indoneziya, Chili va Alyaska shu halqada joylashgan.', exp: 'To‘g‘ri! Faol vulqonlar va kuchli zilzilalarning asosiy qismi Tinch okeani chekkalariga to‘g‘ri keladi.', fact: 'Bu hududda bir nechta okean plitalari materik plitalari ostiga botmoqda.' },
      { id: 'cat10-tf-2', prompt: 'O‘zbekiston Alp-Himolay seysmik kamari ta’siridagi faol zilzila mintaqasida joylashgan.', correct: true, tier: 2, hint: '1966-yilgi Toshkent zilzilasini eslang.', exp: 'To‘g‘ri! Hindiston va Arabiston plitalarining Yevrosiyoga bosimi Tyan-Shan va Pomirda zilzilalarni keltirib chiqaradi.', fact: 'Zamonaviy O‘zbekistonda seysmik xavfsizlik standartlari qat’iy nazorat qilinadi.' },
      { id: 'cat10-tf-3', prompt: 'Islandiyada vulqonlar va issiq geyzerlar ko‘p bo‘lishining sababi — u ikki litosfera plitasi ajralayotgan divergent chegarada joylashganidir.', correct: true, tier: 3, hint: 'Shimoliy Amerika va Yevrosiyo plitalari orasidagi yoriq.', exp: 'To‘g‘ri! O‘rta Atlantika tizmasi Islandiyani kesib o‘tadi va mamlakatni geotermal energiya bilan ta’minlaydi.', fact: 'Islandiya uylarining qariyb 90% i geotermal issiqlik bilan isitiladi.' },
      { id: 'cat10-tf-4', prompt: 'San-Andreas yorig‘i — okean plitasining materik ostiga botadigan subduksiya zonasidir.', correct: false, tier: 4, hint: 'Kaliforniyada ikki plita bir-biriga nisbatan gorizontal sirpanadi.', exp: 'Noto‘g‘ri! San-Andreas yorig‘i transform (gorizontal siljuvchi) chegara bo‘lib, unda vulqonlar emas, sayoz va kuchli zilzilalar sodir bo‘ladi.', fact: 'Tinch okeani plitasi Shimoliy Amerika plitasiga nisbatan shimoli-g‘arbga siljimoqda.' },
      { id: 'cat10-tf-5', prompt: 'Rixter (yoki moment magnitudasi) shkalasida har 1 birlik o‘sish zilzila ajratadigan energiyaning taxminan 31,6 barobar ortishini bildiradi.', correct: true, tier: 5, hint: 'Bu shkala chiziqli emas, logarifmikdir.', exp: 'To‘g‘ri! 7,0 magnitudali zilzila 6,0 magnitudalidan ~32 marta, 5,0 magnitudalidan esa ~1 000 marta kuchliroq energiya chiqaradi.', fact: 'Zilzila o‘chog‘i — giposentr, yer yuzidagi proyeksiyasi esa episentr deyiladi.' },
      { id: 'cat10-tf-6', prompt: 'Avstraliya materigi yagona litosfera plitasining markazida joylashgani uchun unda hozirda faol vulqonlar deyarli yo‘q.', correct: true, tier: 3, hint: 'Avstraliya materigining qit’a qismida yirik faol vulqon yo‘q.', exp: 'To‘g‘ri! Plita chegaralaridan uzoqda joylashgani sababli Avstraliya geologik jihatdan barqaror qit’adir.', fact: 'Qo‘shni Yangi Zelandiya esa Tinch okeani va Hind-Avstraliya plitalari chegarasida bo‘lgani uchun juda faoldir.' },
    ];
    tectonicExtras.forEach((t) =>
      all.push({
        id: t.id,
        categoryId: 'volcanoes-earthquakes',
        format: 'true-false',
        difficulty: t.tier,
        prompt: t.prompt,
        hint: t.hint,
        explanation: t.exp,
        fact: t.fact,
        payload: { kind: 'true-false', correct: t.correct },
      })
    );

    // 10 per-volcano continent/location True/False checks + 8 verified volcanology/seismology MCQs
    VOLCANOES_AND_ZONES.slice(0, 10).forEach((v, idx) => {
      const isRight = idx % 2 === 0;
      const shownLoc = isRight ? v.location : VOLCANOES_AND_ZONES[(idx + 4) % VOLCANOES_AND_ZONES.length].location;
      all.push({
        id: `cat10-loc-tf-${v.id}`,
        categoryId: 'volcanoes-earthquakes',
        format: 'true-false',
        difficulty: ((idx % 3) + 1) as DifficultyTier,
        prompt: `${v.name} seysmik hududi yoki vulqoni ${shownLoc}da joylashgan.`,
        hint: `Materik: ${CONTINENT_MAP[v.continent].name}.`,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} Asl joylashuvi: ${v.location}.`,
        fact: v.fact,
        coords: v.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });

    const volcanoConceptMCQs: ChoiceSeed[] = [
      { id: 'cat10-con-1', prompt: 'Qalqonsimon vulqonlar (masalan, Gavayidagi Mauna-Loa) nega yotiq va keng yonbag‘irli bo‘ladi?', options: ['Suyuq bazalt lavasi uzoq masofaga oqib tarqalishi tufayli', 'Faqat muzlik tagida otilgani uchun', 'Tarkibida umuman lava bo‘lmagani uchun', 'Faqat suv ostida hosil bo‘lgani uchun'], tier: 4, hint: 'Suyuq bazalt magmasi yopishqoqligi past bo‘ladi.', explanation: 'Suyuq va gazga kam bazalt lavasi portlamasdan uzoqqa yoyilib qotadi va yotiq qalqon shaklini yaratadi.', fact: 'Stratovulqonlar esa (Fuji, Vezuviy) yopishqoq magma va kul qatlamlari tufayli tik konussimon bo‘ladi.' },
      { id: 'cat10-con-2', prompt: 'Gavayi orollaridagi vulqonlar zanjiri litosfera plitalari chegarasida emas, okean plitasi o‘rtasida paydo bo‘lishiga nima sababchi?', options: ['Mantiya «issiq nuqtasi» (hotspot) ustidan plitaning siljishi', 'Kuchli tropik bo‘ronlar bosimi', 'Muzliklarning erishi', 'Oy tortish kuchi'], tier: 5, hint: 'Plita siljiydi, chuqur magma o‘chog‘i esa joyida qoladi.', explanation: 'Tinch okeani plitasi qo‘zg‘almas mantiya issiq nuqtasi ustidan siljib o‘tgani sari ketma-ket vulqon orollari zanjiri vujudga kelgan.', fact: 'Shuning uchun Gavayi arxipelagining shimoli-g‘arbidagi orollar qadimiy va so‘ngan, janubi-sharqidagi Katta orol esa faoldir.' },
      { id: 'cat10-con-3', prompt: 'Yevropadagi eng baland va eng faol vulqon qaysi?', options: ['Etna (Sitsiliya, Italiya)', 'Vezuviy (Italiya)', 'Hekla (Islandiya)', 'Teyde (Kanar orollari)'], tier: 2, hint: 'Balandligi 3 350 metrdan oshadi; O‘rta yer dengizi orolida.', explanation: 'Etna Yevropaning eng baland faol vulqoni bo‘lib, deyarli har yili faollik ko‘rsatadi.', fact: 'Afrika plitasining Yevrosiyo plitasi ostiga botishi Etna va Stromboli vulqonlarini oziqlantiradi.' },
      { id: 'cat10-con-4', prompt: 'Qit’aning okean plitasi ostiga emas, balki okean plitasining qit’a plitasi ostiga botish jarayoni geologiyada nima deb ataladi?', options: ['Subduksiya', 'Spreding', 'Abraziya', 'Karstlanish'], tier: 3, hint: 'And tog‘lari va Mariana botig‘i shu jarayon mahsuli.', explanation: 'Zichroq okean plitasining materik plitasi ostiga botishi subduksiya deyiladi; u chuqur botiqlar va vulqon yoylarini yaratadi.', fact: 'Okean o‘rtasida plitalarning ikki tomonga ajralib yangi po‘stloq hosil qilishi esa spreding deb ataladi.' },
      { id: 'cat10-con-5', prompt: 'Okean tubidagi kuchli zilzila oqibatida yuzaga keladigan ulkan to‘lqin — sunami ochiq okeanda qanday xususiyatga ega?', options: ['Juda tez (700–800 km/soat) harakatlanadi, lekin balandligi past (~0,5–1 m) bo‘ladi', 'Ochiq okeandayoq 30 m baland devor bo‘lib ko‘rinadi', 'Faqat 10 km/soat tezlikda suzadi', 'Sayoz qirg‘oqqa yetganda butunlay yo‘qoladi'], tier: 4, hint: 'To‘lqin qirg‘oqqa yaqinlashib chuqurlik kamayganda sekinlashib bo‘yiga o‘sadi.', explanation: 'Ochiq okeanda sunami to‘lqin uzunligi yuzlab km bo‘lib deyarli sezilmaydi, biroq qirg‘oq sayozligida energiya siqilib balandligi 10–30 metrgacha ko‘tariladi.', fact: 'Tinch okeanidagi DART chuqur suv datchiklari sunamini qirg‘oqqa yetmasidan aniqlaydi.' },
      { id: 'cat10-con-6', prompt: '1883-yilda tarixdagi eng kuchli portlashlardan biri qaysi Indoneziya vulqonida yuz berib, tovushi 4 800 km masofagacha eshitilgan?', options: ['Krakatau', 'Fujiyama', 'Kilimanjaro', 'Kotopaxi'], tier: 3, hint: 'Java va Sumatra orollari orasidagi Sunda bo‘g‘ozida joylashgan.', explanation: '1883-yilgi Krakatau otilishi global haroratni vaqtincha pasaytirgan va kuchli sunami keltirib chiqargan.', fact: 'Keyinchalik eski kaldera o‘rnida yangi Anak-Krakatau («Krakatau bolasi») vulqoni o‘sib chiqqan.' },
      { id: 'cat10-con-7', prompt: 'Zilzila paytida seysmik stansiyaga eng birinchi bo‘lib qaysi to‘lqinlar yetib keladi?', options: ['P-to‘lqinlar (bo‘ylama siqilish to‘lqinlari)', 'S-to‘lqinlar (ko‘ndalang siljish to‘lqinlari)', 'Yuzaki Reley to‘lqinlari', 'Tsunami suv to‘lqinlari'], tier: 5, hint: 'Inglizcha «Primary» (Birlamchi) so‘zidan olingan.', explanation: 'P-to‘lqinlar qattiq va suyuq muhitda ham ~6–8 km/s tezlikda tarqalib eng birinchi yetib keladi; S-to‘lqinlar sekinroq, lekin kuchliroq silkitadi.', fact: 'S-to‘lqinlar suyuq tashqi yadrodan o‘ta olmagani tufayli olimlar Yerning ichki tuzilishini aniqlagan.' },
      { id: 'cat10-con-8', prompt: 'O‘z davrida otilgan, ammo hozirgi geologik davrda qayta otilish ehtimoli deyarli tugagan vulqon qanday tasniflanadi?', options: ['So‘ngan vulqon', 'Faol vulqon', 'Geyzer', 'Mudrovchi (uyqudagi) vulqon'], tier: 1, hint: 'Masalan, Kavkazdagi Elbrus yoki Tanzaniyadagi Kilimanjaro.', explanation: 'Vulqonlar faol (harakatdagi), uyqudagi (tarixiy davrda otilmagan, lekin otilishi mumkin) va so‘ngan (magma o‘chog‘i tugagan) turlarga bo‘linadi.', fact: 'Fumarollar va issiq mineral buloqlar vulqon so‘nayotgan hududlarda ham uzoq saqlanib qoladi.' },
    ];
    volcanoConceptMCQs.forEach((vq) =>
      all.push(buildChoice(vq.id, 'volcanoes-earthquakes', vq.tier, vq.prompt, vq.options[0], vq.options.slice(1), vq.hint, vq.explanation, vq.fact, rng))
    );
  }

  // ==================== 11–20: COMPREHENSIVE ENGINE FOR CLIMATE, BIOMES, WILDLIFE, DISASTERS, CITIES, ECON, RESOURCES, AGRI, COORDS, TIME/SCALE ====================
  // Helper to ensure every category 11..20 reaches 102+ genuinely diverse, accurate questions
  // 11. CLIMATE ZONES
  {
    const clPool = CLIMATE_RECORDS.filter((c) => c.coords).map((c) => ({ id: c.id, label: c.name, coords: c.coords! }));
    CLIMATE_RECORDS.forEach((cl) => {
      const wrongRegions = shuffleArray(CLIMATE_RECORDS.filter((o) => o.id !== cl.id).map((o) => o.regionExample), rng).slice(0, 3);
      all.push(
        buildChoice(`cat11-reg-${cl.id}`, 'climate-zones', cl.tier, `${cl.name} qaysi hududlarda yaqqol namoyon bo‘ladi?`, cl.regionExample, wrongRegions, cl.avgCharacteristic, cl.explanation, cl.fact, rng, { coords: cl.coords })
      );
      const wrongNames = shuffleArray(CLIMATE_RECORDS.filter((o) => o.id !== cl.id).map((o) => o.name), rng).slice(0, 3);
      all.push(
        buildChoice(`cat11-chr-${cl.id}`, 'climate-zones', Math.min(5, cl.tier + 1) as DifficultyTier, `Quyidagi iqlim xususiyati qaysi mintaqa yoki hodisaga xos? «${cl.avgCharacteristic}»`, cl.name, wrongNames, `Namuna hudud: ${cl.regionExample}.`, cl.explanation, cl.fact, rng, { coords: cl.coords })
      );
      if (cl.coords) {
        all.push({
          id: `cat11-map-${cl.id}`,
          categoryId: 'climate-zones',
          format: 'map-select',
          difficulty: cl.tier,
          prompt: `Xaritadan «${cl.name}» namuna hududini topib bosing!`,
          hint: cl.regionExample,
          explanation: `${cl.name}: ${cl.regionExample}. ${cl.explanation}`,
          fact: cl.fact,
          coords: cl.coords,
          payload: {
            kind: 'map-select',
            targetLabel: cl.name,
            targetPoint: { label: cl.name, coords: cl.coords },
            hotspotPool: clPool,
          },
        });
      }
    });

    // Country -> Climate zone (30 verified countries)
    const countryClimates: { iso2: string; belt: string }[] = [
      { iso2: 'uz', belt: 'Mo‘tadil kontinental iqlim' },
      { iso2: 'kz', belt: 'Mo‘tadil kontinental iqlim' },
      { iso2: 'gb', belt: 'Mo‘tadil dengiz iqlimi' },
      { iso2: 'no', belt: 'Mo‘tadil dengiz va subarktik iqlim' },
      { iso2: 'it', belt: 'O‘rta yer dengizi subtropik iqlimi' },
      { iso2: 'es', belt: 'O‘rta yer dengizi subtropik iqlimi' },
      { iso2: 'eg', belt: 'Tropik quruq (cho‘l) iqlim' },
      { iso2: 'sa', belt: 'Tropik quruq (cho‘l) iqlim' },
      { iso2: 'id', belt: 'Ekvatorial iqlim mintaqasi' },
      { iso2: 'cd', belt: 'Ekvatorial iqlim mintaqasi' },
      { iso2: 'in', belt: 'Subekvatorial musson iqlimi' },
      { iso2: 'th', belt: 'Subekvatorial musson iqlimi' },
      { iso2: 'br', belt: 'Ekvatorial va subekvatorial iqlim' },
      { iso2: 'ke', belt: 'Subekvatorial savanna va tog‘ iqlimi' },
      { iso2: 'is', belt: 'Subarktik dengiz iqlimi' },
      { iso2: 'ma', belt: 'O‘rta yer dengizi subtropik iqlimi' },
      { iso2: 'vn', belt: 'Subekvatorial musson iqlimi' },
      { iso2: 'dz', belt: 'Tropik cho‘l va subtropik sohil iqlimi' },
      { iso2: 'ca', belt: 'Mo‘tadil, subarktik va arktik iqlim' },
      { iso2: 'au', belt: 'Tropik cho‘l, savanna va subtropik iqlim' },
    ];
    const allBelts = Array.from(new Set(countryClimates.map((x) => x.belt)));
    countryClimates.forEach((cc) => {
      const c = COUNTRY_BY_ISO2[cc.iso2];
      if (!c) return;
      const wrongs = shuffleArray(allBelts.filter((b) => b !== cc.belt), rng).slice(0, 3);
      all.push(
        buildChoice(`cat11-cc-${c.iso2}`, 'climate-zones', c.tier, `${c.name} hududining katta qismida qaysi iqlim tipi hukmronlik qiladi?`, cc.belt, wrongs, `Materik: ${CONTINENT_MAP[c.continent].name}.`, `${c.name}da asosiy iqlim — ${cc.belt}.`, c.fact, rng, { coords: c.coords, countryIso2: c.iso2 })
      );
      all.push({
        id: `cat11-tf-${c.iso2}`,
        categoryId: 'climate-zones',
        format: 'true-false',
        difficulty: c.tier,
        prompt: `${c.name}ning asosiy iqlimi: ${cc.belt}.`,
        hint: `Kenglik va okeanga nisbatan joylashuvini o‘ylang.`,
        explanation: `To‘g‘ri! ${c.name}da aynan ${cc.belt} asosiy o‘rin tutadi.`,
        fact: c.fact,
        coords: c.coords,
        countryIso2: c.iso2,
        payload: { kind: 'true-false', correct: true },
      });
    });

    for (let i = 0; i < 14; i++) {
      const slice = shuffleArray(CLIMATE_RECORDS, rng).slice(0, 4);
      all.push(
        buildMatch(`cat11-match-${i}`, 'climate-zones', 'match-feature', ((i % 4) + 1) as DifficultyTier, 'Iqlim mintaqalarini ularga mos namuna hududlar bilan bog‘lang:', 'Iqlim mintaqasi', 'Hudud namunasi', slice.map((s) => ({ left: s.name, right: s.regionExample })), 'Ekvator, tropik, mo‘tadil va qutb hududlarini ajrating.', slice.map((s) => `${s.name} → ${s.regionExample}`).join(' · '), slice[0].fact)
      );
    }
    for (let i = 0; i < 12; i++) {
      const pool = shuffleArray(CLIMATE_RECORDS.filter((c) => c.coords), rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords![0] - item.coords![0], ex.coords![1] - item.coords![1]) > 25)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat11-dd-${i}`, 'climate-zones', ((i % 4) + 2) as DifficultyTier, 'Iqlim mintaqalarini xaritadagi namuna hududlariga joylashtiring:', picked.map((p) => ({ label: p.name, coords: p.coords! })), 'Kenglik va okean ta’sirini hisobga oling.', picked.map((p) => `${p.name}: ${p.regionExample}`).join(' · '), picked[0].fact));
      }
    }
    const climOrd: OrderSeed[] = [
      { id: 'cat11-ord-1', prompt: 'Iqlim mintaqalarini EKVATORDAN QUTBGA tomon tartiblang:', directionLabel: '0° ekvatordan 90° qutbga', tier: 1, orderedItems: [{ label: 'Ekvatorial mintaqa', detail: '0°–10°' }, { label: 'Tropik mintaqa', detail: '20°–30°' }, { label: 'Mo‘tadil mintaqa', detail: '40°–60°' }, { label: 'Arktik / Antarktik qutb mintaqasi', detail: '70°–90°' }], explanation: 'Alisov tasnifi bo‘yicha ekvatordan qutbga quyosh nuri burchagi pasayib boradi.', fact: 'Har ikki yarimsharda jami 7 ta asosiy va 6 ta o‘tish iqlim mintaqasi ajratiladi.' },
      { id: 'cat11-ord-2', prompt: 'Mintaqalarni o‘rtacha yillik YOG‘INGARCHILIK miqdori bo‘yicha eng seryog‘inidan eng qurg‘oqchiliga tartiblang:', directionLabel: 'Eng ko‘p yog‘indan eng kamiga', tier: 3, orderedItems: [{ label: 'Ekvatorial mintaqa', detail: '2 000–3 000 mm/yil' }, { label: 'Mo‘tadil dengiz iqlimi', detail: '800–1 500 mm/yil' }, { label: 'Mo‘tadil kontinental dasht', detail: '250–450 mm/yil' }, { label: 'Tropik quruq cho‘l', detail: '<150 mm/yil' }], explanation: 'Ekvatorda har kuni konvektiv jala yog‘adi; tropik cho‘llarda esa yuqori bosim yog‘inga yo‘l qo‘ymaydi.', fact: 'Antarktida markazida ham yog‘in 50 mm dan kam.' },
    ];
    climOrd.forEach((o) => all.push(buildOrdering(o.id, 'climate-zones', o.tier, o.prompt, o.directionLabel, o.orderedItems, o.orderedItems[0].label, o.explanation, o.fact, rng)));
  }

  // 12. VEGETATION & BIOMES (104+)
  {
    const bioPool = BIOME_RECORDS.map((b) => ({ id: b.id, label: b.name, coords: b.coords }));
    BIOME_RECORDS.forEach((b) => {
      const wrongPlants = shuffleArray(BIOME_RECORDS.filter((o) => o.id !== b.id).map((o) => o.dominantPlants), rng).slice(0, 3);
      all.push(buildChoice(`cat12-pl-${b.id}`, 'vegetation-biomes', b.tier, `Qaysi o‘simliklar guruhi «${b.name}» biomiga xos?`, b.dominantPlants, wrongPlants, `Iqlimi: ${b.climateZone}.`, `${b.name}da asosan: ${b.dominantPlants}.`, b.fact, rng, { coords: b.coords }));

      const wrongSoils = shuffleArray(BIOME_RECORDS.filter((o) => o.id !== b.id).map((o) => o.soilType), rng).slice(0, 3);
      all.push(buildChoice(`cat12-soil-${b.id}`, 'vegetation-biomes', Math.min(5, b.tier + 1) as DifficultyTier, `«${b.name}» biomi ostida asosan qanday tuproq turi shakllanadi?`, b.soilType, wrongSoils, `Namuna hudud: ${b.regionExample}.`, `${b.name} biomiga xos tuproq — ${b.soilType}.`, b.fact, rng, { coords: b.coords }));

      const wrongNames = shuffleArray(BIOME_RECORDS.filter((o) => o.id !== b.id).map((o) => o.name), rng).slice(0, 3);
      all.push(buildChoice(`cat12-reg-${b.id}`, 'vegetation-biomes', b.tier, `${b.regionExample} hududida asosan qaysi tabiat zonasi (biomi) tarqalgan?`, b.name, wrongNames, `Tuprog‘i: ${b.soilType}.`, `${b.regionExample} — ${b.name}ning klassik hududi.`, b.fact, rng, { coords: b.coords }));

      all.push({
        id: `cat12-map-${b.id}`,
        categoryId: 'vegetation-biomes',
        format: 'map-select',
        difficulty: b.tier,
        prompt: `Xaritadan «${b.name}» biomi namuna hududini topib bosing!`,
        hint: b.regionExample,
        explanation: `${b.name}: ${b.regionExample}.`,
        fact: b.fact,
        coords: b.coords,
        payload: { kind: 'map-select', targetLabel: b.name, targetPoint: { label: b.name, coords: b.coords }, hotspotPool: bioPool },
      });
    });

    for (let i = 0; i < 20; i++) {
      const slice = shuffleArray(BIOME_RECORDS, rng).slice(0, 4);
      all.push(
        buildMatch(`cat12-match-${i}`, 'vegetation-biomes', 'match-feature', ((i % 4) + 1) as DifficultyTier, i % 2 === 0 ? 'Har bir biomni unga xos o‘simlik dunyosi bilan moslang:' : 'Biomlarni ularning tuproq turi bilan moslang:', 'Biom', i % 2 === 0 ? 'Xarakterli o‘simliklar' : 'Tuproq turi', slice.map((s) => ({ left: s.name, right: i % 2 === 0 ? s.dominantPlants : s.soilType })), 'Ignabargli daraxtlar — tayga, qora tuproq — dasht, saksovul — cho‘l.', slice.map((s) => `${s.name} → ${i % 2 === 0 ? s.dominantPlants : s.soilType}`).join(' · '), slice[0].fact)
      );
    }
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(BIOME_RECORDS, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 22)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat12-dd-${i}`, 'vegetation-biomes', ((i % 4) + 1) as DifficultyTier, 'Tabiat zonalarini (biomlarni) xaritadagi joylashuviga qo‘ying:', picked.map((p) => ({ label: p.name, coords: p.coords })), 'Kenglik va namlik mintaqalarini eslang.', picked.map((p) => `${p.name} (${p.regionExample})`).join(' · '), picked[0].fact));
      }
    }
    BIOME_RECORDS.forEach((b, idx) => {
      const isRight = idx % 2 === 0;
      const fakeSoil = BIOME_RECORDS[(idx + 2) % BIOME_RECORDS.length].soilType;
      all.push({
        id: `cat12-tf-${b.id}`,
        categoryId: 'vegetation-biomes',
        format: 'true-false',
        difficulty: b.tier,
        prompt: `«${b.name}» biomida asosan ${isRight ? b.soilType : fakeSoil} tarqalgan.`,
        hint: b.regionExample,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} Bu biomda ${b.soilType} shakllanadi.`,
        fact: b.fact,
        coords: b.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
    const bioOrd = buildOrdering('cat12-ord-1', 'vegetation-biomes', 2, 'Shimoliy yarimsharda tabiat zonalarini EKVATORDAN SHIMOLIY QUTBGA tartiblang:', 'Janubdan shimolga (0° → 80° sh.k.)', [{ label: 'Nam ekvatorial o‘rmon', detail: '0°–10°' }, { label: 'Savanna va cho‘llar', detail: '10°–30°' }, { label: 'Dasht va tayga o‘rmonlari', detail: '45°–65°' }, { label: 'Tundra va arktik muz sahrosi', detail: '65°–85°' }], 'Harorat va namlik o‘zgarishi zonalar ketma-ketligini belgilaydi.', 'Ekvatorial o‘rmon → Savanna/Cho‘l → Dasht/Tayga → Tundra.', 'Bu qonuniyat kenglik zonalligi deb ataladi.', rng);
    all.push(bioOrd);
    // Additional plant-country questions to guarantee >100
    const floraFacts: ChoiceSeed[] = [
      { id: 'cat12-ex-1', prompt: 'Qora tuproq (chernozem) tarkibidagi gumus miqdori ko‘pligi uchun qaysi tabiat zonasida hosildorlik juda yuqori?', options: ['Dasht (preriya va pampa)', 'Tundra', 'Tayga', 'Tropik cho‘l'], tier: 1, hint: 'Ukraina, Qozog‘iston va AQSh g‘alla kamari.', explanation: 'Dasht o‘tlarining har yili chirishi natijasida qalin unumdor qora tuproq qatlami to‘planadi.', fact: 'Qora tuproq V.V.Dokuchayev tomonidan «tuproqlar shohi» deb atalgan.' },
      { id: 'cat12-ex-2', prompt: 'Qaysi daraxt Markaziy Osiyoning Qizilqum va Qoraqum qumli cho‘llarida ko‘chma qumlarni mustahkamlashda asosiy o‘rin tutadi?', options: ['Qora va oq saksovul', 'Evkalipt', 'Mangrov', 'Baobab'], tier: 1, hint: 'Barglari reduksiyaga uchragan, chuqur ildizli cho‘l daraxti.', explanation: 'Saksovul ildizi 10 metrdan chuqurroqqa kirib qum barxanlarini to‘xtatadi va Orol tubini ko‘kalamzorlashtirishda ekiladi.', fact: 'Saksovul yog‘ochi shu qadar zichki, u suvda cho‘kadi.' },
      { id: 'cat12-ex-3', prompt: 'O‘zbekistondagi Amudaryo va Sirdaryo bo‘ylarida o‘sadigan o‘ziga xos zich daraxt-buta to‘plami nima deb ataladi?', options: ['To‘qay o‘rmonlari', 'Tayga', 'Pampa', 'Tundra'], tier: 2, hint: 'Turang‘il, jiyda va yulg‘un daraxtlari o‘sadi; Buxoro bug‘usi yashaydi.', explanation: 'To‘qaylar — cho‘l daryolari qayirlarida yerosti suvlari yaqinligi tufayli rivojlanadigan noyob o‘rmon ekotizimidir.', fact: 'Badayto‘qay va Zarafshon milliy bog‘lari to‘qaylarni asraydi.' },
      { id: 'cat12-ex-4', prompt: '«Selva» (yoki gilea) atamasi qaysi hududning ko‘p yarusli doimiy yashil o‘rmonlariga nisbatan ishlatiladi?', options: ['Amazonka havzasi', 'Sibir taygasi', 'Kanada tundrasi', 'O‘rta yer dengizi sohillari'], tier: 2, hint: 'Lotincha «silva» (o‘rmon) so‘zidan kelib chiqqan.', explanation: 'Amazonka selvasi Yer yuzidagi eng yirik yaxlit tropik yomg‘ir o‘rmonidir.', fact: 'Selvada 1 gektar maydonda 200–300 xil daraxt turi uchrashi mumkin.' },
      { id: 'cat12-ex-5', prompt: 'Evkalipt daraxtlari tabiiy holda asosan qaysi materik o‘rmonlarida ustunlik qiladi?', options: ['Avstraliya', 'Yevropa', 'Janubiy Amerika', 'Antarktida'], tier: 1, hint: 'Koalalar faqat shu daraxt bargi bilan oziqlanadi.', explanation: 'Avstraliya o‘rmonlarining 75% dan ortig‘ini turli evkalipt daraxtlari tashkil qiladi.', fact: 'Ayrim evkaliptlar 90 metrdan baland o‘sadi va yer ostidan ko‘p namlik tortadi.' },
      { id: 'cat12-ex-6', prompt: 'Tundra o‘simliklari bo‘lmish bug‘u moxi (yagel) qaysi organizmlar guruhiga kiradi?', options: ['Lishayniklar', 'Ignabargli daraxtlar', 'Kaktuslar', 'Sukkulentlar'], tier: 3, hint: 'Zamburug‘ va suv o‘ti simbiozi.', explanation: 'Yagel — shimol bug‘ularining qishki asosiy ozig‘i bo‘lgan lishaynikdir.', fact: 'Lishayniklar juda sekin o‘sadi va havo tozaligining biologik indikatoridir.' },
    ];
    floraFacts.forEach((f) => all.push(buildChoice(f.id, 'vegetation-biomes', f.tier, f.prompt, f.options[0], f.options.slice(1), f.hint, f.explanation, f.fact, rng)));

    // 10 ClimateZone <-> Biome choices + 10 Extra Biome concepts & orderings so vegetation-biomes >= 105
    BIOME_RECORDS.forEach((b) => {
      const wrongClims = shuffleArray(Array.from(new Set(BIOME_RECORDS.filter((o) => o.climateZone !== b.climateZone).map((o) => o.climateZone))), rng).slice(0, 3);
      all.push(buildChoice(`cat12-clm-${b.id}`, 'vegetation-biomes', b.tier, `«${b.name}» tabiat zonasi asosan qaysi iqlim mintaqasida rivojlanadi?`, b.climateZone, wrongClims, `Hududi: ${b.regionExample}.`, `${b.name} — ${b.climateZone}da shakllanuvchi biomdir.`, b.fact, rng, { coords: b.coords }));
    });

    const extraBiomeConceptMCQs: ChoiceSeed[] = [
      { id: 'cat12-ex-7', prompt: 'Tog‘ etagidan cho‘qqiga ko‘tarilgan sari harorat va namlik o‘zgarib, tabiat zonalarining almashinuvi nima deb ataladi?', options: ['Balandlik mintaqalanishi (vertikal zonallik)', 'Kenglik zonalligi', 'Desertifikatsiya', 'Eroziya'], tier: 2, hint: 'Chotqol yoki Himolay tog‘larida cho‘ldan muzlikkacha ko‘tarilishda kuzatiladi.', explanation: 'Har 1 000 metr balandlikka ko‘tarilganda harorat ~6°C pasayishi tufayli tog‘larda pastdan yuqoriga o‘simlik zonalari almashadi.', fact: 'Baland tog‘ etagi qaysi geografik zonada joylashsa, mintaqalanish o‘sha zonadan boshlanadi.' },
      { id: 'cat12-ex-8', prompt: 'Tropik va subtropik dengiz qirg‘oqlarining sho‘r suv toshqinida o‘suvchi, tayanch ildizli o‘rmonlar qanday ataladi?', options: ['Mangrov o‘rmonlari', 'Tayga', 'Chaparral', 'Tundra'], tier: 3, hint: 'Bangladesh Sundarban deltasida dunyodagi eng kattasi joylashgan.', explanation: 'Mangrov daraxtlari dengiz qirg‘og‘ini sunami va yemirilishdan asraydi hamda baliqlar ko‘payadigan muhit yaratadi.', fact: 'Ularning ildizlari kislorod olish uchun suv yuzasiga chiqib turadi (pnevmatoforlar).' },
      { id: 'cat12-ex-9', prompt: 'O‘rta yer dengizi bo‘yidagi qattiq bargli doimiy yashil butazorlar va past bo‘yli o‘rmonlar qanday nomlanadi?', options: ['Makvis (Maquis) va gariga', 'Selva', 'Pampa', 'Tundra'], tier: 4, hint: 'Yozgi qurg‘oqchilikka moslashgan zaytun, dafna va rozmarin butalari.', explanation: 'Qishi yumshoq va seryog‘in, yozi issiq-quruq O‘rta yer dengizi iqlimida makvis butazorlari (Kaliforniyada — chaparral) rivojlanadi.', fact: 'Qalin mumsimon barglar yozgi issiqda suv bug‘lanishini kamaytiradi.' },
      { id: 'cat12-ex-10', prompt: 'Nam ekvatorial o‘rmon (selva)da daraxtlar nihoyatda zich bo‘lsa-da, nega uning tuprog‘i qishloq xo‘jaligi uchun uzoq muddat unumdor bo‘lolmaydi?', options: ['Oziqa moddalarining asosiy qismi tirik o‘simliklarda to‘planadi, tuproqdagisi esa kuchli yomg‘irlar bilan tez yuviladi', 'Quyosh nuri juda kam tushgani uchun', 'Doimiy abadiy muzloq yotgani uchun', 'U yerda yiliga atigi 50 mm yomg‘ir yog‘gani uchun'], tier: 5, hint: 'Barcha tushgan barglar bir necha hafta ichida chirib darhol daraxt ildizlari tomonidan so‘riladi.', explanation: 'Tropik yomg‘ir o‘rmoni kesilsa, kuchli jala yomg‘irlari ferrallit tuproqning yupqa mineral qatlamini tez yuvib ketadi.', fact: 'Shuning uchun tropik o‘rmonlarni saqlash global iqlim va tuproq muhofazasi uchun o‘ta muhimdir.' },
      { id: 'cat12-ex-11', prompt: 'Janubiy Amerikadagi mo‘tadil kenglik dashtlari (Argentina va Urugvay) mahalliy tilda qanday ataladi?', options: ['Pampa', 'Preriya', 'Veld', 'Savanna'], tier: 3, hint: 'Shimoliy Amerikada preriya, Janubiy Afrikada veld deyiladi.', explanation: 'Pampa — unumdor tekis dasht bo‘lib, jahon chorvachiligi va g‘alla yetishtirish markazlaridan biridir.', fact: 'Pampada tabiiy holda baland boshoqli o‘tlar — pampa o‘ti keng tarqalgan.' },
      { id: 'cat12-ex-12', prompt: 'Cho‘l o‘simliklaridan efemer va efemeroidlar qanday biologik strategiya bilan quruq issiqqa moslashadi?', options: ['Bahorgi qisqa namlik davrida tez o‘sib, gullab urug‘ beradi va yozgacha qurib tinim davriga kiradi', 'Qishda muzlab qoladi', 'Faqat daryo o‘zanida suv ostida o‘sadi', 'Keng va yupqa barglar chiqaradi'], tier: 3, hint: 'O‘zbekiston adir va cho‘llarida bahorda qizil lolalar hamda rang-qoraboshlar tez gullaydi.', explanation: 'Qisqa bahor yomg‘irlaridan foydalanib ulgurish — efemerlarning qurg‘oqchilikdan «qochish» moslashuvidir.', fact: 'Saksovul va yantoq esa chuqur ildiz tizimi orqali yerosti suvlariga yetib boradi.' },
      { id: 'cat12-ex-13', prompt: 'Qaysi biom shimoliy yarimsharda eng katta yaxlit o‘rmon maydonini egallaydi?', options: ['Tayga (boreal ignabargli o‘rmonlar)', 'O‘rta yer dengizi butazorlari', 'Mangrov o‘rmonlari', 'To‘qay o‘rmonlari'], tier: 1, hint: 'Kanada, Skandinaviya va Sibirni kesib o‘tadi.', explanation: 'Tayga Yer yuzidagi o‘rmon maydonining qariyb uchdan bir qismini tashkil etib, ulkan kislorod va uglerod zaxirasidir.', fact: 'Taygada tilog‘och (listvennitsa) qishda ignalarini to‘kadigan noyob ignabargli daraxtdir.' },
      { id: 'cat12-ex-14', prompt: 'Mo‘tadil mintaqa kengbargli o‘rmonlaridagi eman, qayin va zarang daraxtlari nega kuzda barglarini to‘kadi?', options: ['Qishki sovuqda suv bug‘latishni to‘xtatish va qor og‘irligidan shoxlarni asrash uchun', 'Quyosh nuri haddan tashqari ko‘paygani uchun', 'Tuproqdagi azotni kamaytirish uchun', 'Faqat hasharotlarni jalb qilish uchun'], tier: 2, hint: 'Muzlagan tuproqdan ildiz suv tortolmaydi.', explanation: 'Kuzda barg to‘kish qishki fiziologik qurg‘oqchilikdan himoyalanish mexanizmidir.', fact: 'To‘kilgan barglar chirib mo‘tadil o‘rmonning unumdor qo‘ng‘ir tuprog‘ini boyitadi.' },
    ];
    extraBiomeConceptMCQs.forEach((f) => all.push(buildChoice(f.id, 'vegetation-biomes', f.tier, f.prompt, f.options[0], f.options.slice(1), f.hint, f.explanation, f.fact, rng)));
    all.push(buildOrdering('cat12-ord-2', 'vegetation-biomes', 3, 'Markaziy Osiyo tog‘larida (masalan, Chotqol tizmasi) balandlik mintaqalarini ETАKDAN CHO‘QQIGA tartiblang:', 'Pastdan yuqoriga (400 m → 4 000 m)', [{ label: 'Cho‘l va chala cho‘l etaklari', detail: '400–700 m' }, { label: 'Adirlar (efemer-efemeroid dasht)', detail: '700–1 500 m' }, { label: 'Tog‘ o‘rmonlari (archa, yong‘oqzor)', detail: '1 500–2 800 m' }, { label: 'Subalp, alp o‘tloqlari va nival muzliklar', detail: '2 800–4 000+ m' }], 'O‘zbekistonda cho‘l, adir, tog‘ va yaylov mintaqalari ketma-ket ajratiladi.', 'Cho‘l → Adir → Tog‘ o‘rmonlari → Yaylov va muzliklar.', 'Bu klassik mintaqalanish tizimi O‘zbekistonlik geograf olimlar tomonidan chuqur o‘rganilgan.', rng));
    all.push(buildOrdering('cat12-ord-3', 'vegetation-biomes', 4, 'Biomlarni yillik BIRLAMCHI BIOMASSA mahsuldorligi (1 m² dagi o‘simlik o‘sishi) bo‘yicha ENG YUQORIDAN pastga tartiblang:', 'Eng mahsuldordan eng kamiga', [{ label: 'Nam ekvatorial o‘rmon (Selva)', detail: '~2 200 g/m²/yil' }, { label: 'Mo‘tadil kengbargli o‘rmon', detail: '~1 200 g/m²/yil' }, { label: 'Dasht va savanna', detail: '~600–900 g/m²/yil' }, { label: 'Tundra va quruq cho‘l', detail: '<140 g/m²/yil' }], 'Issiqlik va namlik birgalikda yuqori bo‘lgan joyda fotosintez eng jadal kechadi.', 'Nam ekvatorial o‘rmon > Mo‘tadil o‘rmon > Savanna/Dasht > Tundra/Cho‘l.', 'Ekvatorial o‘rmonlar sayyoraning quruqlikdagi fotosintezining katta qismini bajaradi.', rng));
  }

  // 13. WILDLIFE & BIODIVERSITY (104+)
  {
    const extraFauna: { species: string; region: string; habitat: string; fact: string; coords: [number, number]; tier: DifficultyTier }[] = [
      { species: 'Buxoro bug‘usi (Xongul)', region: 'O‘zbekiston va Tojikiston (Amudaryo to‘qaylari)', habitat: 'Daryo bo‘yi to‘qay o‘rmonlari', fact: 'Qizil kitobga kiritilgan Markaziy Osiyo endemik bug‘usi; Zarafshon va Quyi Amudaryoda ko‘paytirilmoqda.', coords: [60.7, 42.1], tier: 2 },
      { species: 'Jayron antilopasi', region: 'O‘zbekiston, Qozog‘iston va Mo‘g‘uliston', habitat: 'Cho‘l va chala cho‘l tekisliklari', fact: '«Jayron» ekologik markazida (Buxoro) noyob cho‘l hayvonlari bilan birga muhofaza qilinadi.', coords: [64.7, 39.6], tier: 2 },
      { species: 'Oq ayiq', region: 'Arktika (Shimoliy Muz okeani qirg‘oqlari)', habitat: 'Dengiz pak muzlari va tundra', fact: 'Quruqlikdagi eng yirik yirtqich sutemizuvchi; iqlim isishi sababli dengiz muzlari qisqarishi xavf solmoqda.', coords: [-80, 74], tier: 1 },
      { species: 'Imperator pingvini', region: 'Antarktida', habitat: 'Antarktida qirg‘oq muzlari va Janubiy okean', fact: 'Faqat Janubiy yarimsharda yashovchi ucholmaydigan suv qushlarining eng yirigi.', coords: [0, -73], tier: 1 },
      { species: 'Kivi qushi', region: 'Yangi Zelandiya', habitat: 'Nam subtropik va mo‘tadil o‘rmonlar', fact: 'Qanotlari rivojlanmagan tungi qush bo‘lib, Yangi Zelandiyaning milliy ramzi hisoblanadi.', coords: [175, -39], tier: 2 },
      { species: 'Komodo echkiemari (ajdahosi)', region: 'Indoneziya (Komodo oroli)', habitat: 'Quruq tropik savanna va orol o‘rmonlari', fact: 'Uzunligi 3 metrgacha yetadigan dunyodagi eng yirik kaltakesak.', coords: [119.5, -8.5], tier: 3 },
      { species: 'And kondori', region: 'Janubiy Amerika (And tog‘lari)', habitat: 'Baland tog‘ qoyalari', fact: 'Qanot qulochi 3 metrdan oshadigan dunyodagi eng yirik uchuvchi qushlardan biri.', coords: [-70, -25], tier: 3 },
      { species: 'Orangutan', region: 'Borneo va Sumatra orollari', habitat: 'Tropik yomg‘ir o‘rmonlari', fact: 'Hayotining asosiy qismini daraxt tepasida o‘tkazuvchi Osiyodagi yagona odamsimon maymun.', coords: [114, 0.5], tier: 2 },
      { species: 'Amur yo‘lbarsi', region: 'Rossiya Uzoq Sharqi va Shimoliy-Sharqiy Xitoy', habitat: 'Mo‘tadil kedr-kengbargli o‘rmonlar', fact: 'Sovuq iqlimga moslashgan eng yirik yo‘lbars kenja turi.', coords: [134, 46], tier: 3 },
      { species: 'Oq karkidon va Jirafa', region: 'Sharqiy va Janubiy Afrika', habitat: 'Savannalar (Serengeti, Kruger)', fact: 'Jirafa yer yuzidagi eng baland hayvon; Serengeti va Kruger milliy bog‘lari Afrika bioxilma-xilligini saqlaydi.', coords: [31.5, -24], tier: 1 },
    ];
    const combinedWildlife = [
      ...WILDLIFE_RECORDS.map((w) => ({
        id: w.id,
        species: w.speciesOrHotspot,
        region: w.region,
        habitat: w.habitat,
        fact: w.fact,
        coords: w.coords,
        tier: w.tier,
      })),
      ...extraFauna.map((f, i) => ({ id: `fa-${i}`, ...f })),
    ];

    const wPool = combinedWildlife.map((w) => ({ id: w.id, label: w.species, coords: w.coords }));
    combinedWildlife.forEach((w) => {
      const wrongReg = shuffleArray(combinedWildlife.filter((o) => o.id !== w.id).map((o) => o.region), rng).slice(0, 3);
      all.push(buildChoice(`cat13-reg-${w.id}`, 'wildlife-biodiversity', w.tier, `«${w.species}» tabiiy ravishda qayerda tarqalgan?`, w.region, wrongReg, `Yashash muhiti: ${w.habitat}.`, `${w.species}ning vatani — ${w.region}.`, w.fact, rng, { coords: w.coords }));

      const wrongHab = shuffleArray(combinedWildlife.filter((o) => o.id !== w.id).map((o) => o.habitat), rng).slice(0, 3);
      all.push(buildChoice(`cat13-hab-${w.id}`, 'wildlife-biodiversity', Math.min(5, w.tier + 1) as DifficultyTier, `«${w.species}» qaysi tabiiy muhitga moslashgan?`, w.habitat, wrongHab, `Mintaqa: ${w.region}.`, `${w.species} asosan ${w.habitat}da yashaydi.`, w.fact, rng, { coords: w.coords }));

      all.push({
        id: `cat13-map-${w.id}`,
        categoryId: 'wildlife-biodiversity',
        format: 'map-select',
        difficulty: w.tier,
        prompt: `Xaritadan «${w.species}» tarqalgan asosiy hududni topib bosing!`,
        hint: w.habitat,
        explanation: `${w.species} → ${w.region}.`,
        fact: w.fact,
        coords: w.coords,
        payload: { kind: 'map-select', targetLabel: w.species, targetPoint: { label: w.species, coords: w.coords }, hotspotPool: wPool },
      });
    });

    for (let i = 0; i < 18; i++) {
      const slice = shuffleArray(combinedWildlife, rng).slice(0, 4);
      all.push(buildMatch(`cat13-match-${i}`, 'wildlife-biodiversity', 'match-feature', ((i % 4) + 1) as DifficultyTier, 'Noyob hayvonlar va ekotizimlarni ularning yashash mintaqasi bilan moslang:', 'Tur / Ekotizim', 'Mintaqa', slice.map((s) => ({ left: s.species, right: s.region })), 'Har bir hayvonning qaysi qit’a yoki orol endemigi ekanini eslang.', slice.map((s) => `${s.species} → ${s.region}`).join(' · '), slice[0].fact));
    }
    for (let i = 0; i < 16; i++) {
      const pool = shuffleArray(combinedWildlife, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 22)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat13-dd-${i}`, 'wildlife-biodiversity', ((i % 4) + 1) as DifficultyTier, 'Hayvonlar va bioxilma-xillik markazlarini xaritaga joylashtiring:', picked.map((p) => ({ label: p.species, coords: p.coords })), 'Endemik turlar qaysi materik yoki orolda yashashini aniqlang.', picked.map((p) => `${p.species} (${p.region})`).join(' · '), picked[0].fact));
      }
    }
    combinedWildlife.slice(0, 14).forEach((w, idx) => {
      const isRight = idx % 2 === 0;
      const shownReg = isRight ? w.region : combinedWildlife[(idx + 3) % combinedWildlife.length].region;
      all.push({
        id: `cat13-tf-${w.id}`,
        categoryId: 'wildlife-biodiversity',
        format: 'true-false',
        difficulty: w.tier,
        prompt: `${w.species} asosan ${shownReg}da yashovchi tur yoki ekotizimdir.`,
        hint: w.habitat,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} Asl hududi: ${w.region}.`,
        fact: w.fact,
        coords: w.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
    all.push(
      buildOrdering('cat13-ord-1', 'wildlife-biodiversity', 4, 'Bioxilma-xillik zichligi (1 km² dagi turlar boyligi) bo‘yicha ekotizimlarni ENG BOYIDAN kamayish tartibida joylashtiring:', 'Eng boy bioxilma-xillikdan kamiga', [{ label: 'Nam ekvatorial o‘rmon va marjon riflari', detail: 'Sayyoradagi eng yuqori turlar zichligi' }, { label: 'Savanna va mo‘tadil kengbargli o‘rmon', detail: 'O‘rtacha yuqori turlar xilma-xilligi' }, { label: 'Issiq cho‘l va subarktik tundra', detail: 'Moslashgan cheklangan turlar' }, { label: 'Antarktida muz qatlami ichki qismi', detail: 'Minimal tirik organizmlar' }], 'Harorat va namlik ko‘paygani sari turlar xilma-xilligi ortadi.', 'Tropik o‘rmon/Marjon rifi > Savanna > Cho‘l/Tundra > Antarktida ichki muzi.', 'YuNESKO Butunjahon merosi ro‘yxatida 200 dan ortiq tabiiy obyektlar muhofaza qilinadi.', rng)
    );
  }

  // 14. NATURAL DISASTERS (102+)
  {
    const extraDisasters: { name: string; cause: string; region: string; mitigation: string; bench: string; coords: [number, number]; tier: DifficultyTier }[] = [
      { name: 'Daryo toshqinlari', cause: 'Jala yomg‘irlar, qorlarning bahorgi tez erishi yoki muz tiqinlari', region: 'Bangladesh (Gang-Brahmaputra), Xitoy (Yanszi) va Markaziy Yevropa', mitigation: 'Sohil dambalari, suv omborlari va daryo o‘zanini kengaytirish', bench: 'Dunyoda eng ko‘p odamga ta’sir qiladigan tabiiy ofat turi', coords: [90.4, 23.8], tier: 1 },
      { name: 'O‘rmon yong‘inlari', cause: 'Uzoq issiq qurg‘oqchilik, chaqmoq yoki inson ehtiyotsizligi', region: 'Avstraliya, Kaliforniya (AQSh), O‘rta yer dengizi va Sibir', mitigation: 'Yong‘inga qarshi o‘rmon yo‘laklari, aviamonitoring va barvaqt o‘chirish', bench: 'Evkalipt va qarag‘ay o‘rmonlari efir moylari tufayli tez yonadi', coords: [149, -35], tier: 2 },
      { name: 'Qor ko‘chkisi (Lavina)', cause: 'Tik tog‘ yonbag‘rida yangi yog‘gan qalin qor qatlamining muvozanatini yo‘qotishi', region: 'Alp, Tyan-Shan, Pomir (Qamchiq dovoni) va Kavkaz tog‘lari', mitigation: 'Qor ushlagich to‘siqlar, galereyalar va sun’iy nazoratli tushirish', bench: 'O‘zbekistonda Qamchiq dovonida maxsus ko‘chkiga qarshi xizmat faoliyat yuritadi', coords: [70.5, 41.1], tier: 2 },
      { name: 'Chang va qum bo‘ronlari', cause: 'Kuchli shamollarning quruq tuproq, sho‘rxok yoki barxan qumlarini havoga ko‘tarishi', region: 'Sahroi Kabir, Arabiston va Orolbo‘yi mintaqasi', mitigation: 'Ihota daraxtzorlari barpo etish va tuproq namligini saqlash', bench: 'Sahroi Kabir changlari Atlantika okeani orqali Amazonkagacha uchib borib tuproqni oziqlantiradi', coords: [10, 20], tier: 3 },
      { name: 'Vulqon lahari (kul-sel oqimi)', cause: 'Vulqon otilishi chog‘ida cho‘qqi qor-muzlari erib, issiq kul bilan aralashishi', region: 'And tog‘lari (Kolumbiya — Nevado-del-Ruis) va Indoneziya', mitigation: 'Vulqon xavfi xaritalari va tezkor evakuatsiya signallari', bench: '1985-yilgi Armero fojiasi laharlar xavfini ko‘rsatib bergan', coords: [-75.3, 4.9], tier: 4 },
    ];
    const allDisasters = [
      ...DISASTER_RECORDS.map((d) => ({ id: d.id, name: d.name, cause: d.causeOrMechanism, region: d.highRiskRegion, mitigation: d.mitigation, bench: d.historicalBenchmark, coords: d.coords, tier: d.tier })),
      ...extraDisasters.map((e, i) => ({ id: `dis-ex-${i}`, ...e })),
    ];
    const dPool = allDisasters.map((d) => ({ id: d.id, label: d.name, coords: d.coords }));

    allDisasters.forEach((d) => {
      const wrongCauses = shuffleArray(allDisasters.filter((o) => o.id !== d.id).map((o) => o.cause), rng).slice(0, 3);
      all.push(buildChoice(`cat14-cau-${d.id}`, 'natural-disasters', d.tier, `«${d.name}» ofatining asosiy kelib chiqish mexanizmi qanday?`, d.cause, wrongCauses, `Xavfli hudud: ${d.region}.`, `${d.name}: ${d.cause}.`, d.bench, rng, { coords: d.coords }));

      const wrongMit = shuffleArray(allDisasters.filter((o) => o.id !== d.id).map((o) => o.mitigation), rng).slice(0, 3);
      all.push(buildChoice(`cat14-mit-${d.id}`, 'natural-disasters', Math.min(5, d.tier + 1) as DifficultyTier, `«${d.name}» xavfini kamaytirish va oldini olishning eng samarali chorasi qaysi?`, d.mitigation, wrongMit, `Asosiy sabab: ${d.cause}.`, `Oldini olish chorasi: ${d.mitigation}.`, d.bench, rng, { coords: d.coords }));

      const wrongNames = shuffleArray(allDisasters.filter((o) => o.id !== d.id).map((o) => o.name), rng).slice(0, 3);
      all.push(buildChoice(`cat14-reg-${d.id}`, 'natural-disasters', d.tier, `Qaysi tabiiy ofat ko‘proq «${d.region}» hududlarida uchraydi va shu dalil bilan bog‘liq: «${d.bench}»?`, d.name, wrongNames, d.cause, `${d.name} — ${d.region}.`, d.bench, rng, { coords: d.coords }));

      all.push({
        id: `cat14-map-${d.id}`,
        categoryId: 'natural-disasters',
        format: 'map-select',
        difficulty: d.tier,
        prompt: `Xaritadan «${d.name}» ofati bilan bog‘liq asosiy xavf nuqtasini tanlang!`,
        hint: d.region,
        explanation: `${d.name} — ${d.region}. ${d.bench}.`,
        fact: d.mitigation,
        coords: d.coords,
        payload: { kind: 'map-select', targetLabel: d.name, targetPoint: { label: d.name, coords: d.coords }, hotspotPool: dPool },
      });
    });

    for (let i = 0; i < 18; i++) {
      const slice = shuffleArray(allDisasters, rng).slice(0, 4);
      all.push(buildMatch(`cat14-match-${i}`, 'natural-disasters', 'match-feature', ((i % 4) + 1) as DifficultyTier, i % 2 === 0 ? 'Tabiiy ofatlarni ularning kelib chiqish sababi bilan moslang:' : 'Tabiiy ofatlarni himoya chorasi bilan moslang:', 'Tabiiy ofat', i % 2 === 0 ? 'Sabab' : 'Himoya chorasi', slice.map((s) => ({ left: s.name, right: i % 2 === 0 ? s.cause : s.mitigation })), 'Har bir ofat tabiatning qaysi qobig‘i (litosfera, gidrosfera, atmosfera) bilan bog‘liqligini o‘ylang.', slice.map((s) => `${s.name} → ${i % 2 === 0 ? s.cause : s.mitigation}`).join(' · '), slice[0].bench));
    }
    for (let i = 0; i < 16; i++) {
      const pool = shuffleArray(allDisasters, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 22)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat14-dd-${i}`, 'natural-disasters', ((i % 4) + 2) as DifficultyTier, 'Tabiiy ofat xavf zonalarini xaritadagi mintaqalarga joylashtiring:', picked.map((p) => ({ label: p.name, coords: p.coords })), 'Tinch okeani, Karib dengizi, Orolbo‘yi va tog‘ tizmalarini farqlang.', picked.map((p) => `${p.name} (${p.region})`).join(' · '), picked[0].bench));
      }
    }
    allDisasters.forEach((d, idx) => {
      const isRight = idx % 2 === 0;
      const fakeMit = allDisasters[(idx + 2) % allDisasters.length].mitigation;
      all.push({
        id: `cat14-tf-${d.id}`,
        categoryId: 'natural-disasters',
        format: 'true-false',
        difficulty: d.tier,
        prompt: `«${d.name}» ofatining oldini olish yoki zararini kamaytirishda «${isRight ? d.mitigation : fakeMit}» asosiy chora hisoblanadi.`,
        hint: d.cause,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${d.name} uchun to‘g‘ri chora: ${d.mitigation}.`,
        fact: d.bench,
        coords: d.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });

    const disExtras: ChoiceSeed[] = [
      { id: 'cat14-scale-1', prompt: 'Tropik siklonlarning (bo‘ronlarning) shamol tezligiga ko‘ra 1 dan 5 gacha toifalovchi shkalasi qanday ataladi?', options: ['Saffir–Simpson shkalasi', 'Rixter shkalasi', 'Merkalli shkalasi', 'Moos qattiqlik shkalasi'], tier: 4, hint: '5-toifa eng halokatli shamol (>252 km/soat) hisoblanadi.', explanation: 'Saffir–Simpson shkalasi bo‘ronlarning barqaror shamol tezligiga qarab 1–5 toifalarga bo‘ladi; Rixter zilzilaga, Moos esa minerallarga tegishli.', fact: 'Merkalli shkalasi zilzilaning yer yuzidagi vayronagarchilik darajasini (I–XII ball) baholaydi.' },
      { id: 'cat14-scale-2', prompt: 'Tabiiy ofatlar tasnifida zilzila, vulqon va ko‘chkilar qaysi guruhga kiradi?', options: ['Geologik (endogen va ekzogen-gravitatsion) ofatlar', 'Gidrometeorologik ofatlar', 'Biologik ofatlar', 'Kosmik hodisalar'], tier: 2, hint: 'Yer qobig‘i va litosfera jarayonlari bilan bog‘liq.', explanation: 'Zilzila va vulqonlar endogen geologik jarayonlar bo‘lib, tog‘ ko‘chkilari esa gravitatsion-geologik ofatdir.', fact: 'Dovul, qurg‘oqchilik va toshqinlar esa gidrometeorologik ofatlar guruhiga kiradi.' },
      { id: 'cat14-scale-3', prompt: '1966-yil 26-aprelda O‘zbekistonning qaysi shahrida vayronkor mahalliy zilzila yuz berib, shahar markazi zamonaviy zilzilabardosh qilib qayta qurilgan?', options: ['Toshkent', 'Buxoro', 'Termiz', 'Nukus'], tier: 1, hint: 'O‘zbekiston poytaxti; markazda «Jasorat» monumenti o‘rnatilgan.', explanation: '1966-yilgi Toshkent zilzilasidan so‘ng shahar qayta tiklanib, seysmik mustahkam me’morchilik joriy etildi.', fact: 'Toshkent metropoliteni ham yuqori seysmik barqarorlik me’yorlari asosida qurilgan.' },
    ];
    disExtras.forEach((de) => all.push(buildChoice(de.id, 'natural-disasters', de.tier, de.prompt, de.options[0], de.options.slice(1), de.hint, de.explanation, de.fact, rng)));
    all.push(buildOrdering('cat14-ord-1', 'natural-disasters', 3, 'Zilzila magnitudasini Rixter/Moment shkalasi bo‘yicha ENG KUCHLIDAN kuchsiziga tartiblang:', 'Eng kuchli zilziladan kuchsiziga', [{ label: '9,5 M — Valdiviya zilzilasi (Chili, 1960)', detail: 'Tarixdagi eng kuchli' }, { label: '9,1 M — Toxoku zilzilasi (Yaponiya, 2011)', detail: 'Kuchli sunami keltirgan' }, { label: '7,8 M — Turkiya–Suriya zilzilasi (2023)', detail: 'Yirik mintaqaviy falokat' }, { label: '5,2 M — Toshkent zilzilasi (1966)', detail: 'Sayoz o‘choqli mahalliy zilzila' }], '9 magnitudalik zilzila 7 magnitudadan ~1 000 marta kuchli energiya chiqaradi.', '9,5 M > 9,1 M > 7,8 M > 5,2 M.', 'Sayoz o‘choqli (giposentri yer yuziga yaqin) zilzilalar pastroq magnitudada ham kuchli silkinish berishi mumkin.', rng));
    all.push(buildOrdering('cat14-ord-2', 'natural-disasters', 4, 'Atmosfera hodisalarini shamol tezligi bo‘yicha ENG KUCHLISIDAN pastiga tartiblang:', 'Eng yuqori tezlikdan pastga', [{ label: '5-toifali tropik bo‘ron / tornado (>252 km/soat)', detail: 'Halokatli shamol' }, { label: '1-toifali bo‘ron (119–153 km/soat)', detail: 'Kuchli dovul' }, { label: 'Bofort 8 balli bo‘ron shamoli (62–74 km/soat)', detail: 'Shoxlarni sindiradi' }, { label: 'Yengil shabada / briz (10–20 km/soat)', detail: 'Sohil shamoli' }], '5-toifa bo‘ron > 1-toifa bo‘ron > Bofort 8 ball > Yengil briz.', '252+ km/soat > 119–153 > 62–74 > 10–20 km/soat.', 'Tornadolarda shamol tezligi ba’zan 400 km/soatdan ham oshadi.', rng));

    // Additional disaster region TF + analytical safety MCQs so natural-disasters >= 105
    allDisasters.slice(0, 8).forEach((d, idx) => {
      const isRight = idx % 2 === 1;
      const shownReg = isRight ? d.region : allDisasters[(idx + 3) % allDisasters.length].region;
      all.push({
        id: `cat14-reg-tf-${d.id}`,
        categoryId: 'natural-disasters',
        format: 'true-false',
        difficulty: d.tier,
        prompt: `«${d.name}» xavfi ayniqsa ${shownReg} hududlarida yuqori darajada kuzatiladi.`,
        hint: d.bench,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} «${d.name}» uchun asosiy xavf mintaqasi: ${d.region}.`,
        fact: d.mitigation,
        coords: d.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
    const extraDisMCQs: ChoiceSeed[] = [
      { id: 'cat14-ex-4', prompt: 'Vulqon otilishi paytida lava oqimidan ham xavfliroq bo‘lib, soatiga 100–700 km tezlikda yopiriladigan qaynoq gaz, kul va tosh aralashmasi nima deyiladi?', options: ['Piroklastik oqim', 'Siyrak tuman', 'Quruq musson', 'Karst o‘pqoni'], tier: 4, hint: 'Milodiy 79-yilda Pompey shahri aholisini bir zumda qoplagan hodisa.', explanation: 'Piroklastik oqimning harorati 300–800°C ga yetib, yo‘lidagi barcha tiriklikni soniyalar ichida yo‘q qiladi.', fact: 'Zamonaviy vulkanologiya observatoriyalari deformatsiya va seysmik signallar orqali evakuatsiya vaqtini aniqlaydi.' },
      { id: 'cat14-ex-5', prompt: 'Tropik bo‘ron (tayfun/uragan) sohilga chiqqanda eng ko‘p halokat va suv toshqinini odatda nima keltirib chiqaradi?', options: ['Bo‘ron to‘lqini (storm surge — okean sathining qirg‘oqqa keskin ko‘tarilishi)', 'Qor ko‘chkisi', 'Muzliklarning ko‘payishi', 'Yerosti quduqlarining qurishi'], tier: 3, hint: 'Past atmosfera bosimi va kuchli shamol dengiz suvini quruqlikka haydaydi.', explanation: 'Past qirg‘oq tekisliklarida (masalan, Bangladesh yoki Meksika ko‘rfazi) 4–7 metrlik bo‘ron to‘lqini keng hududlarni suv ostida qoldiradi.', fact: 'Sohil mangrov o‘rmonlari bo‘ron to‘lqini kuchini sezilarli darajada pasaytiradi.' },
      { id: 'cat14-ex-6', prompt: 'Nega ekvatordan 0°–5° masofadagi dengizlarda deyarli hech qachon kuchli tropik siklon (tayfun/uragan) shakllanmaydi?', options: ['Ekvator atrofida Koriolis kuchi deyarli nolga teng bo‘lgani uchun havo girdobga aylanmaydi', 'Okean suvi juda sovuq bo‘lgani uchun', 'U yerda umuman bulut hosil bo‘lmagani uchun', 'Atmosfera bosimi haddan tashqari yuqori bo‘lgani uchun'], tier: 5, hint: 'Yer aylanishining og‘diruvchi kuchi ekvatorda nol, qutblarda maksimal.', explanation: 'Tropik siklonlar 26,5°C dan iliq okean suvi ustida va Koriolis kuchi yetarli bo‘lgan 5°–20° kengliklarda shakllanadi.', fact: 'Shimoliy yarimsharda siklonlar soat miliga teskari, janubiy yarimsharda soat mili yo‘nalishida aylanadi.' },
      { id: 'cat14-ex-7', prompt: 'O‘zbekistonda bahor oylarida tog‘ va adir etaklarida yuz beradigan sel xavfini kamaytirish uchun qaysi chora eng samarali?', options: ['Sel omborlari qurish va tog‘ yonbag‘irlarini terrasalab daraxt ekish', 'Daryo qirg‘og‘idagi barcha daraxtlarni kesish', 'Sug‘orishni butunlay to‘xtatish', 'Tog‘ yo‘llarini kengaytirmaslik'], tier: 2, hint: 'Daraxt ildizlari tuproqni ushlaydi, maxsus omborlar esa toshqin suvini jilovlaydi.', explanation: 'Selga qarshi gidrotexnik inshootlar va fitomelioratsiya (daraxt-buta ekish) tog‘oldi aholi punktlarini himoya qiladi.', fact: 'Farg‘ona vodiysi va Surxondaryo tog‘oldilarida ko‘plab sel omborlari barpo etilgan.' },
      { id: 'cat14-ex-8', prompt: 'BMTning Ofatlar xavfini kamaytirish bo‘yicha global dasturiga (Senday hadli dasturi) ko‘ra eng samarali yondashuv qaysi?', options: ['Erta ogohlantirish tizimlari va xavfga bardoshli infratuzilma yaratish', 'Faqat ofat bo‘lgandan keyin yordam kutish', 'Barcha shaharlarni ko‘chirish', 'Ob-havo prognozlarini bekor qilish'], tier: 3, hint: 'Profilaktika va barvaqt ogohlantirish hayotlarni saqlaydi.', explanation: 'Zamonaviy sun’iy yo‘ldosh monitoringi va erta ogohlantirish xabarlari dovul hamda toshqin qurbonlarini bir necha barobar kamaytirdi.', fact: 'Yaponiyaning tezkor zilzila ogohlantirish tizimi P-to‘lqinni ushlab, S-to‘lqin kelguncha poyezdlarni to‘xtatadi.' },
      { id: 'cat14-ex-9', prompt: 'Shaharlarda asfalt va beton maydonlar haddan ziyod ko‘payishi qaysi meteorologik va gidrologik xavfni kuchaytiradi?', options: ['Shahar issiqlik oroli effekti va tez (chaqmoq) suv toshqinlarini', 'Tectonik plitalar tezligini', 'Kuchli vulqon otilishini', 'Qor ko‘chkilarini'], tier: 4, hint: 'Asfalt suvni yerga shimdirmaydi va issiqlikni ko‘p yutadi.', explanation: 'Yopiq beton yuzalar yomg‘ir suvining tuproqqa singishiga to‘sqinlik qilib drenaj tizimini to‘ldiradi va jaziramani kuchaytiradi.', fact: 'Yashil bog‘lar va o‘tkazuvchan qoplamalar («gubka-shahar» konsepsiyasi) bu xavfni kamaytiradi.' },
    ];
    extraDisMCQs.forEach((ed) => all.push(buildChoice(ed.id, 'natural-disasters', ed.tier, ed.prompt, ed.options[0], ed.options.slice(1), ed.hint, ed.explanation, ed.fact, rng)));
  }

  // 15. POPULATION & MAJOR CITIES (108+, 2024 BMT)
  {
    const cityPool = MAJOR_CITIES.map((c) => ({ id: c.id, label: c.name, coords: c.coords }));
    MAJOR_CITIES.forEach((city, idx) => {
      const wrongCountries = shuffleArray(MAJOR_CITIES.filter((o) => o.country !== city.country).map((o) => o.country), rng).slice(0, 3);
      all.push(buildChoice(`cat15-cnt-${city.id}`, 'population-cities', idx < 8 ? 1 : 2, `${city.name} megapolisi (2024-yil BMT: ~${city.metroPopMillions2024} mln) qaysi davlatda joylashgan?`, city.country, wrongCountries, `Materik: ${CONTINENT_MAP[city.continent].name}.`, `${city.name} — ${city.country}dagi yirik shahar.`, city.fact, rng, { dataSource: '2024, BMT (UN WPP)', coords: city.coords, countryIso2: city.countryIso2 }));

      const wrongCities = shuffleArray(MAJOR_CITIES.filter((o) => o.id !== city.id).map((o) => o.name), rng).slice(0, 3);
      all.push(buildChoice(`cat15-fact-${city.id}`, 'population-cities', ((idx % 4) + 2) as DifficultyTier, `Qaysi yirik shahar haqida so‘z bormoqda? «${city.fact}»`, city.name, wrongCities, `Mamlakat: ${city.country}.`, `${city.name} (${city.country}) — ${city.metroPopMillions2024} mln aholiga ega aglomeratsiya.`, city.fact, rng, { dataSource: '2024, BMT', coords: city.coords, countryIso2: city.countryIso2 }));

      all.push({
        id: `cat15-map-${city.id}`,
        categoryId: 'population-cities',
        format: 'map-select',
        difficulty: 2,
        prompt: `Xaritadan ${city.name} (${city.country}) shahri joylashgan nuqtani bosing!`,
        hint: `Aholisi: ~${city.metroPopMillions2024} mln (2024, BMT)`,
        explanation: `${city.name} — ${city.country} (${city.coords[1].toFixed(1)}° kenglik).`,
        fact: city.fact,
        dataSource: '2024, BMT',
        coords: city.coords,
        countryIso2: city.countryIso2,
        payload: { kind: 'map-select', targetLabel: city.name, targetPoint: { label: city.name, coords: city.coords }, hotspotPool: cityPool },
      });
    });

    for (let i = 0; i < 20; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.abs(ex.metroPopMillions2024 - item.metroPopMillions2024) / Math.max(ex.metroPopMillions2024, item.metroPopMillions2024) > 0.18)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.metroPopMillions2024 - a.metroPopMillions2024);
        all.push(buildOrdering(`cat15-ord-${i}`, 'population-cities', ((i % 4) + 2) as DifficultyTier, '2024-yil BMT ma’lumotlariga ko‘ra shahar aglomeratsiyalarini AHOLISI bo‘yicha kamayish tartibida joylashtiring:', 'Eng ko‘p aholidan eng kamiga (2024, BMT)', picked.map((p) => ({ label: `${p.name} (${p.country})`, detail: `${p.metroPopMillions2024} mln kishi` })), 'Tokio (37,1 mln) va Dehli (33,8 mln) dunyoda yetakchi.', picked.map((p) => `${p.name} (${p.metroPopMillions2024} mln)`).join(' > '), '2024-yilda dunyo aholisining 57% dan ortig‘i shaharlarda yashaydi (BMT).', rng, '2024, BMT (UN WPP)'));
      }
    }

    for (let i = 0; i < 14; i++) {
      const slice = shuffleArray(MAJOR_CITIES, rng).slice(0, 4);
      all.push(buildMatch(`cat15-match-${i}`, 'population-cities', 'match-feature', ((i % 4) + 1) as DifficultyTier, 'Megapolis va yirik shaharlarni ularning davlatiga moslang:', 'Shahar', 'Davlat', slice.map((s) => ({ left: s.name, right: `${s.country} (~${s.metroPopMillions2024} mln)`, leftIso2: s.countryIso2 })), 'Shaharlar qaysi qit’ada joylashganiga e’tibor bering.', slice.map((s) => `${s.name} → ${s.country}`).join(' · '), slice[0].fact));
    }
    for (let i = 0; i < 12; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 22)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat15-dd-${i}`, 'population-cities', ((i % 4) + 2) as DifficultyTier, 'Yirik shaharlarni xaritadagi geografik o‘rniga joylashtiring:', picked.map((p) => ({ label: p.name, coords: p.coords })), 'Har bir shaharning qaysi qit’ada joylashganini aniqlang.', picked.map((p) => `${p.name} (${p.country})`).join(' · '), picked[0].fact));
      }
    }
    MAJOR_CITIES.slice(0, 14).forEach((city, idx) => {
      const claimOver15 = idx % 2 === 0 ? city.metroPopMillions2024 >= 15 : city.metroPopMillions2024 < 15;
      const isOver15 = city.metroPopMillions2024 >= 15;
      all.push({
        id: `cat15-tf-${city.id}`,
        categoryId: 'population-cities',
        format: 'true-false',
        difficulty: 2,
        prompt: `2024-yil BMT ma’lumotlariga ko‘ra ${city.name} aglomeratsiyasining aholisi ${claimOver15 ? '15 million kishidan ko‘p' : '15 million kishidan kam'}.`,
        hint: `Davlat: ${city.country}.`,
        explanation: `${claimOver15 === isOver15 ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${city.name} aglomeratsiyasi aholisi ~${city.metroPopMillions2024} million kishi (2024, BMT).`,
        fact: city.fact,
        dataSource: '2024, BMT (UN WPP)',
        coords: city.coords,
        countryIso2: city.countryIso2,
        payload: { kind: 'true-false', correct: claimOver15 === isOver15 },
      });
    });
  }

  // 16. GLOBAL ECONOMIC CENTERS (105+)
  {
    CURRENCY_AND_ECON_CENTERS.forEach((seed) => {
      all.push(buildChoice(seed.id, 'economic-centers', seed.tier, seed.prompt, seed.options[0], seed.options.slice(1), seed.hint, seed.explanation, seed.fact, rng, { dataSource: seed.dataSource, coords: seed.coords, countryIso2: seed.countryIso2 }));
    });
    const cityPool = MAJOR_CITIES.map((c) => ({ id: c.id, label: c.name, coords: c.coords }));
    MAJOR_CITIES.forEach((city, idx) => {
      const wrongRoles = shuffleArray(MAJOR_CITIES.filter((o) => o.id !== city.id).map((o) => o.economicRole), rng).slice(0, 3);
      all.push(buildChoice(`cat16-role-${city.id}`, 'economic-centers', ((idx % 4) + 2) as DifficultyTier, `${city.name} (${city.country}) jahon iqtisodiyotida qaysi roli bilan mashhur?`, city.economicRole, wrongRoles, `Mintaqa: ${CONTINENT_MAP[city.continent].name}.`, `${city.name}: ${city.economicRole}.`, city.fact, rng, { dataSource: '2024, GFCI / UNCTAD', coords: city.coords, countryIso2: city.countryIso2 }));

      const wrongNames = shuffleArray(MAJOR_CITIES.filter((o) => o.id !== city.id).map((o) => o.name), rng).slice(0, 3);
      all.push(buildChoice(`cat16-who-${city.id}`, 'economic-centers', ((idx % 4) + 1) as DifficultyTier, `Qaysi iqtisodiy markaz haqida gap ketmoqda: «${city.economicRole}»?`, city.name, wrongNames, `Davlat: ${city.country}.`, `Bu — ${city.name} (${city.country}).`, city.fact, rng, { dataSource: '2024, GFCI / UNCTAD', coords: city.coords, countryIso2: city.countryIso2 }));

      all.push({
        id: `cat16-map-${city.id}`,
        categoryId: 'economic-centers',
        format: 'map-select',
        difficulty: 3,
        prompt: `Xaritadan «${city.economicRole}» sifatida tanilgan ${city.name} markazini toping!`,
        hint: city.country,
        explanation: `${city.name} (${city.country}) — ${city.economicRole}.`,
        fact: city.fact,
        coords: city.coords,
        countryIso2: city.countryIso2,
        payload: { kind: 'map-select', targetLabel: city.name, targetPoint: { label: city.name, coords: city.coords }, hotspotPool: cityPool },
      });
    });

    for (let i = 0; i < 18; i++) {
      const slice = shuffleArray(MAJOR_CITIES, rng).slice(0, 4);
      all.push(buildMatch(`cat16-match-${i}`, 'economic-centers', 'match-feature', ((i % 4) + 2) as DifficultyTier, 'Jahon iqtisodiy markazlarini ularning ixtisoslashuvi bilan moslang:', 'Shahar / Markaz', 'Iqtisodiy ixtisoslashuv', slice.map((s) => ({ left: s.name, right: s.economicRole, leftIso2: s.countryIso2 })), 'Nyu-York — Uoll-strit, Frankfurt — ECB, Shanxay va Rotterdam — portlar.', slice.map((s) => `${s.name} → ${s.economicRole}`).join(' · '), slice[0].fact));
    }
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 22)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat16-dd-${i}`, 'economic-centers', ((i % 4) + 2) as DifficultyTier, 'Iqtisodiy va savdo markazlarini xaritaga joylashtiring:', picked.map((p) => ({ label: p.name, coords: p.coords })), 'Moliya va port shaharlarining qit’alarini aniqlang.', picked.map((p) => `${p.name} (${p.country})`).join(' · '), picked[0].fact));
      }
    }
    MAJOR_CITIES.slice(0, 12).forEach((city, idx) => {
      const isRight = idx % 2 === 0;
      const fakeCountry = MAJOR_CITIES[(idx + 3) % MAJOR_CITIES.length].country;
      all.push({
        id: `cat16-tf-${city.id}`,
        categoryId: 'economic-centers',
        format: 'true-false',
        difficulty: 2,
        prompt: `${city.name} xalqaro iqtisodiy markazi ${isRight ? city.country : fakeCountry}da joylashgan.`,
        hint: city.economicRole,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} ${city.name} — ${city.country} shahridir.`,
        fact: city.fact,
        coords: city.coords,
        countryIso2: city.countryIso2,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
    all.push(buildOrdering('cat16-ord-1', 'economic-centers', 4, '2024-yil XVJ ma’lumotlariga ko‘ra davlatlarni NOMINAL YaIM hajmi bo‘yicha eng kattasidan kamayish tartibida joylashtiring:', 'Eng yirik YaIMdan kamiga (2024, XVJ)', [{ label: 'AQSh (~29 trln $)', detail: '1-o‘rin' }, { label: 'Xitoy (~18 trln $)', detail: '2-o‘rin' }, { label: 'Germaniya (~4,7 trln $)', detail: '3-o‘rin' }, { label: 'Hindiston (~3,9 trln $)', detail: '5-o‘rin' }], 'AQSh va Xitoy dunyo YaIMning 40% dan ortig‘ini yaratadi.', 'AQSh > Xitoy > Germaniya > Hindiston.', 'Germaniya 2023–2024-yillarda Yaponiyadan o‘tib 3-o‘ringa ko‘tarilgan (2024, XVJ).', rng, '2024, XVJ (IMF)'));
    all.push(buildOrdering('cat16-ord-2', 'economic-centers', 4, 'Dengiz konteyner portlarini 2024-yilgi yuk aylanmasi bo‘yicha eng yirigidan tartiblang:', 'Eng yirik portdan kichigiga (2024, UNCTAD)', [{ label: 'Shanxay porti (Xitoy)', detail: 'Dunyoda 1-o‘rin' }, { label: 'Singapur porti (Singapur)', detail: 'Dunyoda 2-o‘rin' }, { label: 'Rotterdam porti (Niderlandiya)', detail: 'Yevropada 1-o‘rin' }, { label: 'Toshkent (quruqlik logistika xabi)', detail: 'Dengiz porti emas, quruq port' }], 'Osiyo dengiz portlari yuk hajmi bo‘yicha Yevropadan ancha katta.', 'Shanxay > Singapur > Rotterdam > Quruqlik xabi.', 'Jahon savdosining qariyb 80% i dengiz transporti orqali amalga oshadi (UNCTAD).', rng, '2024, UNCTAD'));
  }

  // 17. NATURAL RESOURCES & MINERALS (105+)
  {
    const resPool = RESOURCE_RECORDS.map((r) => ({ id: r.id, label: r.mineralOrEnergy, coords: r.coords }));
    RESOURCE_RECORDS.forEach((r) => {
      const uniqueLeaders = Array.from(
        new Set([
          ...RESOURCE_RECORDS.filter((o) => o.topProducer !== r.topProducer).map((o) => o.topProducer),
          'Kanada',
          'Braziliya',
          'Norvegiya',
          'Janubiy Afrika Respublikasi',
        ].filter((name) => name !== r.topProducer))
      );
      const wrongLeaders = shuffleArray(uniqueLeaders, rng).slice(0, 3);
      all.push(buildChoice(`cat17-top-${r.id}`, 'natural-resources', r.tier, `${r.dataYearSource} ma’lumotlariga ko‘ra dunyoda «${r.mineralOrEnergy}» bo‘yicha yetakchi davlat qaysi?`, r.topProducer, wrongLeaders, `Asosiy qo‘llanishi: ${r.industrialUse}.`, `${r.mineralOrEnergy} yetakchisi — ${r.topProducer}.`, r.fact, rng, { dataSource: r.dataYearSource, coords: r.coords, countryIso2: r.topProducerIso2 }));

      const wrongUses = shuffleArray(Array.from(new Set(RESOURCE_RECORDS.filter((o) => o.industrialUse !== r.industrialUse).map((o) => o.industrialUse))), rng).slice(0, 3);
      all.push(buildChoice(`cat17-use-${r.id}`, 'natural-resources', Math.max(1, r.tier - 1) as DifficultyTier, `«${r.mineralOrEnergy}» xomashyosi zamonaviy sanoatda birinchi navbatda nima uchun ishlatiladi?`, r.industrialUse, wrongUses, `Yetakchi davlat: ${r.topProducer}.`, `${r.mineralOrEnergy} → ${r.industrialUse}.`, r.fact, rng, { dataSource: r.dataYearSource, coords: r.coords, countryIso2: r.topProducerIso2 }));

      all.push({
        id: `cat17-map-${r.id}`,
        categoryId: 'natural-resources',
        format: 'map-select',
        difficulty: r.tier,
        prompt: `Xaritadan «${r.mineralOrEnergy}» qazib olish bo‘yicha jahon yetakchisi joylashgan hududni toping!`,
        hint: `${r.topProducer} (${r.dataYearSource})`,
        explanation: `${r.topProducer} — ${r.mineralOrEnergy} yetakchisi.`,
        fact: r.fact,
        dataSource: r.dataYearSource,
        coords: r.coords,
        countryIso2: r.topProducerIso2,
        payload: { kind: 'map-select', targetLabel: r.mineralOrEnergy, targetPoint: { label: `${r.mineralOrEnergy} (${r.topProducer})`, coords: r.coords }, hotspotPool: resPool },
      });
    });

    // Country -> key natural resources (36 countries from COUNTRY_METRICS)
    metricCountries.slice(0, 36).forEach(({ m, c }) => {
      const targetRes = m.resources.join(', ');
      const wrongs = shuffleArray(metricCountries.filter((o) => o.c.iso2 !== c.iso2 && o.m.resources[0] !== m.resources[0]).map((o) => o.m.resources.join(', ')), rng).slice(0, 3);
      all.push(buildChoice(`cat17-cm-${c.iso2}`, 'natural-resources', c.tier, `Quyidagi foydali qazilmalar va resurslar majmuasi qaysi ko‘proq ${c.name}ga xos?`, targetRes, wrongs, `Mintaqa: ${CONTINENT_MAP[c.continent].name}.`, `${c.name}ning asosiy tabiiy resurslari: ${targetRes}.`, m.economicNote2024, rng, { coords: c.coords, countryIso2: c.iso2 }));
    });

    for (let i = 0; i < 18; i++) {
      const slice = shuffleArray(RESOURCE_RECORDS, rng).slice(0, 4);
      all.push(buildMatch(`cat17-match-${i}`, 'natural-resources', 'match-feature', ((i % 4) + 2) as DifficultyTier, 'Foydali qazilmalarni ularning asosiy yetkazib beruvchi davlati bilan moslang:', 'Resurs', 'Yetakchi davlat (2024, USGS)', slice.map((s) => ({ left: s.mineralOrEnergy, right: s.topProducer, leftIso2: s.topProducerIso2 })), 'Qozog‘iston — uran, Chili — mis, Kongo DR — kobalt, JAR — platina.', slice.map((s) => `${s.mineralOrEnergy} → ${s.topProducer}`).join(' · '), slice[0].fact));
    }
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(metricCountries.slice(0, 24), rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.c.coords[0] - item.c.coords[0], ex.c.coords[1] - item.c.coords[1]) > 25)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat17-dd-${i}`, 'natural-resources', ((i % 4) + 2) as DifficultyTier, 'Asosiy mineral resursga boy davlatlarni xaritadagi joyiga qo‘ying:', picked.map((p) => ({ label: `${p.c.name} (${p.m.resources[0]})`, coords: p.c.coords })), 'Har bir resurs egasi qaysi qit’ada joylashganini aniqlang.', picked.map((p) => `${p.c.name}: ${p.m.resources.join(', ')}`).join(' · '), picked[0].m.economicNote2024));
      }
    }
    RESOURCE_RECORDS.forEach((r, idx) => {
      const isRight = idx % 2 === 0;
      const shownLeader = isRight ? r.topProducer : RESOURCE_RECORDS[(idx + 2) % RESOURCE_RECORDS.length].topProducer;
      all.push({
        id: `cat17-tf-${r.id}`,
        categoryId: 'natural-resources',
        format: 'true-false',
        difficulty: r.tier,
        prompt: `${r.dataYearSource} ma’lumotlariga ko‘ra «${r.mineralOrEnergy}» qazib olish bo‘yicha dunyoda ${shownLeader} birinchi o‘rinda turadi.`,
        hint: r.industrialUse,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} Asosiy yetakchi: ${r.topProducer}.`,
        fact: r.fact,
        dataSource: r.dataYearSource,
        coords: r.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
    all.push(buildOrdering('cat17-ord-1', 'natural-resources', 4, 'Qazilma yoqilg‘i va energiya manbalarini karbonat angidrid (CO₂) chiqindisi bo‘yicha ENG YUQORISIDAN eng tozasiga (kam emissiyaga) tartiblang:', 'Eng ko‘p CO₂ → eng toza energiya', [{ label: 'Toshko‘mir elektr stansiyasi', detail: 'Eng yuqori uglerod emissiyasi' }, { label: 'Neft va mazut yoqilg‘isi', detail: 'Yuqori emissiya' }, { label: 'Tabiiy gaz (metan)', detail: 'Ko‘mirdan ~2 barobar kam CO₂' }, { label: 'Gidro, quyosh va shamol energiyasi', detail: 'Ishlab chiqarishda nolga yaqin CO₂' }], 'Yashil energiyaga o‘tish iqlim o‘zgarishini sekinlashtiradi.', 'Ko‘mir > Neft > Tabiiy gaz > Qayta tiklanuvchi energiya.', 'Norvegiya elektr energiyasining 98% dan ortig‘ini gidroenergetikadan oladi.', rng));
  }

  // 18. AGRICULTURE & INDUSTRY (105+)
  {
    const aiPool = AGRI_IND_RECORDS.map((a) => ({ id: a.id, label: a.sectorOrCrop, coords: a.coords }));
    AGRI_IND_RECORDS.forEach((a) => {
      const wrongLeaders = shuffleArray(AGRI_IND_RECORDS.filter((o) => o.id !== a.id).map((o) => o.leadingCountryOrRegion), rng).slice(0, 3);
      all.push(buildChoice(`cat18-ld-${a.id}`, 'agriculture-industry', a.tier, `«${a.sectorOrCrop}» sohasida (${a.dataYearSource}) jahon yetakchilari qaysilar?`, a.leadingCountryOrRegion, wrongLeaders, `Sharoit: ${a.climateOrCondition}.`, `${a.sectorOrCrop} yetakchilari: ${a.leadingCountryOrRegion}.`, a.fact, rng, { dataSource: a.dataYearSource, coords: a.coords, countryIso2: a.leadingIso2 }));

      const wrongConds = shuffleArray(AGRI_IND_RECORDS.filter((o) => o.id !== a.id).map((o) => o.climateOrCondition), rng).slice(0, 3);
      all.push(buildChoice(`cat18-cnd-${a.id}`, 'agriculture-industry', Math.min(5, a.tier + 1) as DifficultyTier, `«${a.sectorOrCrop}» rivojlanishi uchun qanday asosiy tabiiy yoki iqtisodiy sharoit zarur?`, a.climateOrCondition, wrongConds, `Yetakchi: ${a.leadingCountryOrRegion}.`, `${a.sectorOrCrop} uchun: ${a.climateOrCondition}.`, a.fact, rng, { dataSource: a.dataYearSource, coords: a.coords, countryIso2: a.leadingIso2 }));

      all.push({
        id: `cat18-map-${a.id}`,
        categoryId: 'agriculture-industry',
        format: 'map-select',
        difficulty: a.tier,
        prompt: `Xaritadan «${a.sectorOrCrop}» sohasining bosh markazi/mintaqasini tanlang!`,
        hint: `${a.leadingCountryOrRegion} (${a.dataYearSource})`,
        explanation: `${a.sectorOrCrop}: ${a.leadingCountryOrRegion}.`,
        fact: a.fact,
        dataSource: a.dataYearSource,
        coords: a.coords,
        countryIso2: a.leadingIso2,
        payload: { kind: 'map-select', targetLabel: a.sectorOrCrop, targetPoint: { label: a.sectorOrCrop, coords: a.coords }, hotspotPool: aiPool },
      });
    });

    // Country -> agriculture/industry specialization (36 countries from COUNTRY_METRICS)
    metricCountries.slice(0, 36).forEach(({ m, c }) => {
      const targetSpec = m.agriOrIndustry.join(', ');
      const wrongs = shuffleArray(metricCountries.filter((o) => o.c.iso2 !== c.iso2 && o.m.agriOrIndustry[0] !== m.agriOrIndustry[0]).map((o) => o.m.agriOrIndustry.join(', ')), rng).slice(0, 3);
      all.push(buildChoice(`cat18-cm-${c.iso2}`, 'agriculture-industry', c.tier, `Quyidagi qishloq xo‘jaligi va sanoat tarmoqlari qaysi davlat iqtisodiyotiga xos? «${targetSpec}»`, c.name, wrongs.map((w) => metricCountries.find((x) => x.m.agriOrIndustry.join(', ') === w)?.c.name || 'Kanada'), `Mintaqa: ${CONTINENT_MAP[c.continent].name}.`, `${c.name}: ${targetSpec}.`, m.economicNote2024, rng, { coords: c.coords, countryIso2: c.iso2 }));
    });

    for (let i = 0; i < 18; i++) {
      const slice = shuffleArray(AGRI_IND_RECORDS, rng).slice(0, 4);
      all.push(buildMatch(`cat18-match-${i}`, 'agriculture-industry', 'match-feature', ((i % 4) + 1) as DifficultyTier, 'Ekin va sanoat tarmoqlarini ularning yetakchi davlatlari bilan moslang:', 'Tarmoq / Ekin', 'Yetakchi davlat(lar)', slice.map((s) => ({ left: s.sectorOrCrop, right: s.leadingCountryOrRegion, leftIso2: s.leadingIso2 })), 'Sholi — Xitoy/Hindiston, kakao — Kot-d’Ivuar/Gana, zaytun — Ispaniya.', slice.map((s) => `${s.sectorOrCrop} → ${s.leadingCountryOrRegion}`).join(' · '), slice[0].fact));
    }
    for (let i = 0; i < 16; i++) {
      const pool = shuffleArray(metricCountries.slice(0, 26), rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.c.coords[0] - item.c.coords[0], ex.c.coords[1] - item.c.coords[1]) > 24)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat18-dd-${i}`, 'agriculture-industry', ((i % 4) + 2) as DifficultyTier, 'Sanoat va qishloq xo‘jaligi ixtisoslashuvini mos davlatlar joylashuviga qo‘ying:', picked.map((p) => ({ label: `${p.c.name}: ${p.m.agriOrIndustry[0]}`, coords: p.c.coords })), 'Har bir davlat qaysi qit’ada joylashganini aniqlang.', picked.map((p) => `${p.c.name} → ${p.m.agriOrIndustry[0]}`).join(' · '), picked[0].m.economicNote2024));
      }
    }
    AGRI_IND_RECORDS.forEach((a, idx) => {
      const isRight = idx % 2 === 0;
      const shown = isRight ? a.leadingCountryOrRegion : AGRI_IND_RECORDS[(idx + 2) % AGRI_IND_RECORDS.length].leadingCountryOrRegion;
      all.push({
        id: `cat18-tf-${a.id}`,
        categoryId: 'agriculture-industry',
        format: 'true-false',
        difficulty: a.tier,
        prompt: `${a.dataYearSource} ma’lumotlariga ko‘ra «${a.sectorOrCrop}» bo‘yicha jahonda ${shown} yetakchilik qiladi.`,
        hint: a.climateOrCondition,
        explanation: `${isRight ? 'To‘g‘ri!' : 'Noto‘g‘ri!'} Haqiqiy yetakchi: ${a.leadingCountryOrRegion}.`,
        fact: a.fact,
        dataSource: a.dataYearSource,
        coords: a.coords,
        payload: { kind: 'true-false', correct: isRight },
      });
    });
    all.push(buildOrdering('cat18-ord-1', 'agriculture-industry', 3, 'Sanoat tarmoqlarini XOMASHYO SIG‘IMDORLIGIDAN YUQORI TEXNOLOGIYALI (ilmtalab) sohaga tartiblang:', 'Xomashyo sanoatidan → ilmtalab sanoatga', [{ label: 'Temir rudasi va ko‘mir qazib olish', detail: 'Birlamchi tog‘-kon sanoati' }, { label: 'Po‘lat quyish va og‘ir kemasozlik', detail: 'Og‘ir metallurgiya va mashinasozlik' }, { label: 'Avtomobil yig‘ish va maishiy texnika', detail: 'O‘rta-yuqori texnologiya' }, { label: 'EUV yarimo‘tkazgich mikrosxemalari', detail: 'Eng yuqori ilmiy-texnologik soha' }], 'Xomashyo qazib olishdan murakkab mikrosxemalargacha qo‘shilgan qiymat ortib boradi.', 'Tog‘-kon → Og‘ir kemasozlik → Avtomobilsozlik → Yarimo‘tkazgichlar.', 'Ilmtalab tarmoqlar yuqori malakali kadrlar va ilmiy markazlarga yaqin joylashadi.', rng));
  }

  // 19. LATITUDE, LONGITUDE & GEOGRAPHIC COORDINATES (110+)
  {
    COORD_AND_TIMEZONE_BANK.choice
      .filter((q) => q.id.startsWith('coord-'))
      .forEach((seed) => {
        all.push(buildChoice(seed.id, 'coordinates-latlon', seed.tier, seed.prompt, seed.options[0], seed.options.slice(1), seed.hint, seed.explanation, seed.fact, rng, { coords: seed.coords, countryIso2: seed.countryIso2 }));
      });
    COORD_AND_TIMEZONE_BANK.trueFalse
      .filter((q) => q.id.includes('coord'))
      .forEach((tf) => {
        all.push({ id: tf.id, categoryId: 'coordinates-latlon', format: 'true-false', difficulty: tf.tier, prompt: tf.prompt, hint: tf.hint, explanation: tf.explanation, fact: tf.fact, coords: tf.coords, payload: { kind: 'true-false', correct: tf.correct } });
      });
    COORD_AND_TIMEZONE_BANK.reasoning
      .filter((r) => r.id.includes('lat'))
      .forEach((r) => all.push(buildChoice(r.id, 'coordinates-latlon', r.tier, r.prompt, r.options[0], r.options.slice(1), r.hint, r.explanation, r.fact, rng, { format: 'reasoning', coords: r.coords })));

    // 32 Hemisphere identification questions across real cities/countries (exact coords!)
    const allHemispheres = [
      'Shimoliy va Sharqiy yarimshar',
      'Shimoliy va G‘arbiy yarimshar',
      'Janubiy va Sharqiy yarimshar',
      'Janubiy va G‘arbiy yarimshar',
    ];
    shuffleArray(COUNTRIES, rng).slice(0, 32).forEach((c) => {
      const [lon, lat] = c.coords;
      const latLabel = lat >= 0 ? 'Shimoliy' : 'Janubiy';
      const lonLabel = lon >= 0 ? 'Sharqiy' : 'G‘arbiy';
      const correctHemi = `${latLabel} va ${lonLabel} yarimshar`;
      const latStr = `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'sh.k.' : 'j.k.'}`;
      const lonStr = `${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'sh.u.' : 'g‘.u.'}`;
      all.push(
        buildChoice(
          `cat19-hemi-${c.numericId}`,
          'coordinates-latlon',
          c.tier,
          `${c.name} (${latStr}, ${lonStr}) qaysi yarimsharlarda joylashgan?`,
          correctHemi,
          allHemispheres.filter((h) => h !== correctHemi),
          `sh.k. = Shimoliy, j.k. = Janubiy; sh.u. = Sharqiy, g‘.u. = G‘arbiy.`,
          `${c.name} koordinatalari (${latStr}, ${lonStr}) — demak u ${correctHemi}da joylashgan.`,
          c.fact,
          rng,
          { coords: c.coords, countryIso2: c.iso2 }
        )
      );
    });

    // 16 Map coordinate pinpoint questions
    MAJOR_CITIES.forEach((city) => {
      const [lon, lat] = city.coords;
      const latStr = `${Math.abs(lat).toFixed(1)}° ${lat >= 0 ? 'sh.k.' : 'j.k.'}`;
      const lonStr = `${Math.abs(lon).toFixed(1)}° ${lon >= 0 ? 'sh.u.' : 'g‘.u.'}`;
      all.push({
        id: `cat19-map-${city.id}`,
        categoryId: 'coordinates-latlon',
        format: 'map-select',
        difficulty: 3,
        prompt: `Koordinatasi (${latStr}, ${lonStr}) bo‘lgan nuqtani — ${city.name}ni xaritadan toping!`,
        hint: `${lat >= 0 ? 'Ekvatordan shimolda' : 'Ekvatordan janubda'} · ${lon >= 0 ? 'Grinvichdan sharqda' : 'Grinvichdan g‘arbda'}`,
        explanation: `(${latStr}, ${lonStr}) — ${city.name} (${city.country}) shahri joylashgan koordinata.`,
        fact: city.fact,
        coords: city.coords,
        countryIso2: city.countryIso2,
        payload: {
          kind: 'map-select',
          targetLabel: city.name,
          targetPoint: { label: `${city.name} (${latStr}, ${lonStr})`, coords: city.coords },
          hotspotPool: MAJOR_CITIES.map((x) => ({ id: x.id, label: `${Math.abs(x.coords[1]).toFixed(0)}°${x.coords[1] >= 0 ? 'N' : 'S'}, ${Math.abs(x.coords[0]).toFixed(0)}°${x.coords[0] >= 0 ? 'E' : 'W'}`, coords: x.coords })),
        },
      });
    });

    // 14 Deterministic meridian distance reasoning calculations (1 deg ≈ 111 km)
    const latPairs: [number, number, string, DifficultyTier][] = [
      [10, 20, '10° sh.k. dan 20° sh.k. gacha', 2],
      [15, 35, '15° sh.k. dan 35° sh.k. gacha', 2],
      [41, 11, '41° sh.k. dan 11° sh.k. gacha', 3],
      [-10, 15, '10° j.k. dan 15° sh.k. gacha (ekvator orqali)', 4],
      [-20, 20, '20° j.k. dan 20° sh.k. gacha (ekvator orqali)', 4],
      [0, 45, 'Ekvatordan (0°) 45° sh.k. gacha', 3],
      [25, 65, '25° sh.k. dan 65° sh.k. gacha', 3],
      [-35, -5, '35° j.k. dan 5° j.k. gacha', 3],
      [30, 80, '30° sh.k. dan 80° sh.k. gacha', 4],
      [-12, 38, '12° j.k. dan 38° sh.k. gacha', 5],
      [5, 60, '5° sh.k. dan 60° sh.k. gacha', 4],
      [-40, 10, '40° j.k. dan 10° sh.k. gacha', 5],
    ];
    latPairs.forEach(([a, b, desc, tier], idx) => {
      const diff = Math.abs(a - b);
      const km = diff * 111;
      const ans = `${km.toLocaleString('uz-UZ')} km`;
      const wrongs = [
        `${((diff + 10) * 111).toLocaleString('uz-UZ')} km`,
        `${(Math.max(5, diff - 5) * 111).toLocaleString('uz-UZ')} km`,
        `${(diff * 60).toLocaleString('uz-UZ')} km`,
      ];
      all.push(
        buildChoice(
          `cat19-dist-${idx}`,
          'coordinates-latlon',
          tier,
          `Bir xil meridian bo‘ylab ${desc} bo‘lgan nuqtalar orasidagi masofa taxminan necha km? (1° ≈ 111 km)`,
          ans,
          wrongs,
          a * b < 0 ? 'Nuqtalar turli yarimsharlarda bo‘lsa, graduslar QO‘SHILADI!' : 'Bir yarimsharda katta kenglikdan kichigini ayiring.',
          `Kengliklar farqi: ${diff}°. ${diff} × 111 km = ${ans}.`,
          'Ekvatorda ham 1° uzunlik taxminan 111,3 km ga teng.',
          rng,
          { format: 'reasoning' }
        )
      );
    });

    // 14 Latitude/Longitude ordering + 12 Match + 12 Drag-drop
    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.abs(ex.coords[1] - item.coords[1]) > 7)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.coords[1] - a.coords[1]);
        all.push(buildOrdering(`cat19-ord-lat-${i}`, 'coordinates-latlon', ((i % 4) + 2) as DifficultyTier, 'Shaharlarni ENG SHIMOLDAN eng janubga (kenglik kamayishi bo‘yicha) tartiblang:', 'Eng shimoldan eng janubga', picked.map((p) => ({ label: p.name, detail: `${Math.abs(p.coords[1]).toFixed(1)}° ${p.coords[1] >= 0 ? 'sh.k.' : 'j.k.'}` })), 'Shimoliy kenglik (+), Janubiy kenglik (−) sifatida solishtiring.', picked.map((p) => `${p.name} (${p.coords[1].toFixed(1)}°)`).join(' > '), 'Shimoliy yarimshardan ekvatorga, so‘ngra janubga tushamiz.', rng));
      }
    }
    for (let i = 0; i < 12; i++) {
      const slice = shuffleArray(MAJOR_CITIES, rng).slice(0, 4);
      all.push(buildMatch(`cat19-match-${i}`, 'coordinates-latlon', 'match-feature', ((i % 4) + 2) as DifficultyTier, 'Shaharlarni ularning taxminiy geografik koordinatasi bilan moslang:', 'Shahar', 'Koordinata', slice.map((s) => ({ left: s.name, right: `${Math.abs(s.coords[1]).toFixed(1)}° ${s.coords[1] >= 0 ? 'sh.k.' : 'j.k.'}, ${Math.abs(s.coords[0]).toFixed(1)}° ${s.coords[0] >= 0 ? 'sh.u.' : 'g‘.u.'}`, leftIso2: s.countryIso2 })), 'Avval shahar Shimoliy yoki Janubiy, Sharqiy yoki G‘arbiy yarimshardaligini aniqlang.', slice.map((s) => `${s.name}: (${s.coords[1].toFixed(1)}°, ${s.coords[0].toFixed(1)}°)`).join(' · '), slice[0].fact));
    }
    for (let i = 0; i < 12; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 24)) picked.push(item);
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(buildDragDropMap(`cat19-dd-${i}`, 'coordinates-latlon', ((i % 4) + 2) as DifficultyTier, 'Koordinata juftliklarini xaritadagi to‘g‘ri geografik nuqtalarga joylashtiring:', picked.map((p) => ({ label: `${Math.abs(p.coords[1]).toFixed(0)}°${p.coords[1] >= 0 ? 'sh.k' : 'j.k'}, ${Math.abs(p.coords[0]).toFixed(0)}°${p.coords[0] >= 0 ? 'sh.u' : 'g‘.u'} (${p.name})`, coords: p.coords })), '0° ekvator va 0° Grinvich meridianiga nisbatan joylashuvini aniqlang.', picked.map((p) => `${p.name}: (${p.coords[1].toFixed(1)}°, ${p.coords[0].toFixed(1)}°)`).join(' · '), 'Geografik koordinatalar GPS va aviatsiya navigatsiyasining asosidir.'));
      }
    }
    COORD_AND_TIMEZONE_BANK.matching.filter((m) => m.id === 'match-geo-lines').forEach((m) => all.push(buildMatch(m.id, 'coordinates-latlon', 'match-feature', m.tier, 'Asosiy geografik chiziqlarni gradus qiymati bilan moslang:', m.leftHeader, m.rightHeader, m.pairs.map(([l, r]) => ({ left: l, right: r })), 'Ekvator 0°, tropik 23,5°, qutb doirasi 66,5°.', m.explanation, m.fact)));
  }

  // 20. TIME ZONES, DISTANCE & MAP SCALE (110+)
  {
    COORD_AND_TIMEZONE_BANK.choice
      .filter((q) => q.id.startsWith('tz-') || q.id.startsWith('scale-'))
      .forEach((seed) => {
        all.push(buildChoice(seed.id, 'timezones-scale', seed.tier, seed.prompt, seed.options[0], seed.options.slice(1), seed.hint, seed.explanation, seed.fact, rng, { coords: seed.coords, countryIso2: seed.countryIso2 }));
      });
    COORD_AND_TIMEZONE_BANK.trueFalse
      .filter((q) => !q.id.includes('coord'))
      .forEach((tf) => {
        all.push({ id: tf.id, categoryId: 'timezones-scale', format: 'true-false', difficulty: tf.tier, prompt: tf.prompt, hint: tf.hint, explanation: tf.explanation, fact: tf.fact, coords: tf.coords, payload: { kind: 'true-false', correct: tf.correct } });
      });
    COORD_AND_TIMEZONE_BANK.reasoning
      .filter((r) => !r.id.includes('lat'))
      .forEach((r) => all.push(buildChoice(r.id, 'timezones-scale', r.tier, r.prompt, r.options[0], r.options.slice(1), r.hint, r.explanation, r.fact, rng, { format: 'reasoning', coords: r.coords })));
    COORD_AND_TIMEZONE_BANK.matching
      .filter((m) => m.id !== 'match-geo-lines')
      .forEach((m) => all.push(buildMatch(m.id, 'timezones-scale', 'match-feature', m.tier, 'Shaharlarni / masshtablarni mos qiymatlariga ulang:', m.leftHeader, m.rightHeader, m.pairs.map(([l, r]) => ({ left: l, right: r })), '15° = 1 soat; 1 km = 100 000 sm.', m.explanation, m.fact)));
    COORD_AND_TIMEZONE_BANK.ordering
      .filter((o) => o.id !== 'order-lat-north-to-south')
      .forEach((o) => all.push(buildOrdering(o.id, 'timezones-scale', o.tier, o.prompt, o.directionLabel, o.orderedItems, o.orderedItems[0].label, o.explanation, o.fact, rng)));

    // 24 Scale conversion & distance math problems (clean verified formulas!)
    const scaleConfigs = [
      { ratio: 100000, label: '1 : 100 000', kmPerCm: 1, cm: 8 },
      { ratio: 200000, label: '1 : 200 000', kmPerCm: 2, cm: 7 },
      { ratio: 250000, label: '1 : 250 000', kmPerCm: 2.5, cm: 6 },
      { ratio: 500000, label: '1 : 500 000', kmPerCm: 5, cm: 9 },
      { ratio: 1000000, label: '1 : 1 000 000', kmPerCm: 10, cm: 6 },
      { ratio: 2000000, label: '1 : 2 000 000', kmPerCm: 20, cm: 5 },
      { ratio: 2500000, label: '1 : 2 500 000', kmPerCm: 25, cm: 4 },
      { ratio: 5000000, label: '1 : 5 000 000', kmPerCm: 50, cm: 7 },
      { ratio: 10000000, label: '1 : 10 000 000', kmPerCm: 100, cm: 4 },
      { ratio: 1500000, label: '1 : 1 500 000', kmPerCm: 15, cm: 6 },
      { ratio: 3000000, label: '1 : 3 000 000', kmPerCm: 30, cm: 8 },
      { ratio: 4000000, label: '1 : 4 000 000', kmPerCm: 40, cm: 5 },
    ];
    scaleConfigs.forEach((sc, idx) => {
      const realKm = sc.kmPerCm * sc.cm;
      const fwdWrong = Array.from(
        new Set([
          `${realKm * 10} km`,
          `${Math.max(1, realKm / 2)} km`,
          `${realKm + sc.kmPerCm * 3} km`,
          `${realKm * 2} km`,
          `${realKm + 25} km`,
        ].filter((v) => v !== `${realKm} km`))
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat20-sc-fwd-${idx}`,
          'timezones-scale',
          idx < 5 ? 2 : 3,
          `${sc.label} masshtabli xaritada ikki punkt orasidagi masofa ${sc.cm} sm. Joydagi haqiqiy masofa necha km?`,
          `${realKm} km`,
          fwdWrong,
          `Avval 1 sm necha km ekanini toping (${sc.kmPerCm} km), so‘ng ${sc.cm} ga ko‘paytiring.`,
          `${sc.label} masshtabda 1 sm = ${sc.kmPerCm} km. Demak, ${sc.cm} × ${sc.kmPerCm} = ${realKm} km.`,
          '1 kilometrda 100 000 santimetr borligini yodda tuting.',
          rng,
          { format: 'reasoning' }
        )
      );
      const revWrong = Array.from(
        new Set([
          `${sc.cm * 2} sm`,
          `${sc.cm + 3} sm`,
          `${Math.max(1, sc.cm - 2)} sm`,
          `${sc.cm + 5} sm`,
          `${sc.cm * 3} sm`,
        ].filter((v) => v !== `${sc.cm} sm`))
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat20-sc-rev-${idx}`,
          'timezones-scale',
          idx < 5 ? 3 : 4,
          `Joydagi haqiqiy masofa ${realKm} km bo‘lsa, u ${sc.label} masshtabli xaritada necha santimetr chiziq bilan tasvirlanadi?`,
          `${sc.cm} sm`,
          revWrong,
          `Haqiqiy masofani (${realKm} km) 1 sm ga to‘g‘ri keladigan kilometrga (${sc.kmPerCm} km) bo‘ling.`,
          `1 sm = ${sc.kmPerCm} km bo‘lgani uchun ${realKm} ÷ ${sc.kmPerCm} = ${sc.cm} sm.`,
          'Masshtab yordamida nafaqat masofani, balki obyektlar maydonini ham hisoblash mumkin.',
          rng,
          { format: 'reasoning' }
        )
      );
    });

    // 22 UTC time difference & solar time calculations across real cities
    const cityPairs: [string, string, number, number, number][] = [
      ['Toshkent', 'London', 5, 0, 12],
      ['Tokio', 'Toshkent', 9, 5, 18],
      ['Nyu-York', 'London', -5, 0, 9],
      ['Pekin (Shanxay)', 'Toshkent', 8, 5, 14],
      ['Dubay', 'Toshkent', 4, 5, 16],
      ['Qohira', 'Tokio', 2, 9, 10],
      ['San-Paulu', 'London', -3, 0, 15],
      ['Mexiko', 'Toshkent', -6, 5, 8],
      ['Istanbul', 'Toshkent', 3, 5, 19],
      ['Nyu-York', 'Tokio', -5, 9, 7],
      ['Lagos', 'Dubay', 1, 4, 13],
      ['Frankfurt-Mayn', 'Shanxay', 1, 8, 11],
      ['London', 'Tokio', 0, 9, 10],
      ['Qohira', 'Nyu-York', 2, -5, 14],
    ];
    cityPairs.forEach(([cityA, cityB, offA, offB, hourA], idx) => {
      const diff = offB - offA;
      let hourB = hourA + diff;
      let dayNote = 'shu kuni';
      if (hourB >= 24) {
        hourB -= 24;
        dayNote = 'keyingi kuni';
      } else if (hourB < 0) {
        hourB += 24;
        dayNote = 'oldingi kuni';
      }
      const fmtA = `${String(hourA).padStart(2, '0')}:00`;
      const fmtB = `${String(hourB).padStart(2, '0')}:00 (${dayNote})`;
      const alt1 = `${String((hourB + 2) % 24).padStart(2, '0')}:00 (${dayNote})`;
      const alt2 = `${String((hourB + 21) % 24).padStart(2, '0')}:00`;
      const alt3 = `${String((hourA - diff + 48) % 24).padStart(2, '0')}:00`;

      all.push(
        buildChoice(
          `cat20-utc-${idx}`,
          'timezones-scale',
          Math.abs(diff) > 6 ? 4 : 3,
          `${cityA}da (UTC${offA >= 0 ? '+' : ''}${offA}) soat ${fmtA} bo‘lganda, ${cityB}da (UTC${offB >= 0 ? '+' : ''}${offB}) soat nechchi bo‘ladi?`,
          fmtB,
          [alt1, alt2, alt3],
          `Vaqt farqi: (${offB}) − (${offA}) = ${diff >= 0 ? '+' : ''}${diff} soat.`,
          `${cityB} vaqti ${cityA}dan ${Math.abs(diff)} soat ${diff >= 0 ? 'oldinda' : 'orqada'}. ${fmtA} + (${diff} soat) = ${fmtB}.`,
          'Sharqdagi shaharlarda vaqt doimo g‘arbdagi shaharlardan oldinda yuradi.',
          rng,
          { format: 'reasoning' }
        )
      );
    });

    // 10 Solar time problems (15° = 1 hour, 1° = 4 min)
    const solarCases: [number, string, number, DifficultyTier][] = [
      [30, 'sh.u.', 12, 2],
      [45, 'sh.u.', 10, 3],
      [60, 'sh.u.', 11, 2],
      [90, 'sh.u.', 9, 3],
      [105, 'sh.u.', 8, 4],
      [120, 'sh.u.', 7, 3],
      [15, 'g‘.u.', 15, 2],
      [45, 'g‘.u.', 16, 3],
      [60, 'g‘.u.', 18, 3],
      [75, 'g‘.u.', 20, 4],
    ];
    solarCases.forEach(([deg, hemi, greenwichH, tier], idx) => {
      const hours = deg / 15;
      const isEast = hemi === 'sh.u.';
      const resH = isEast ? greenwichH + hours : greenwichH - hours;
      const ans = `${String(resH).padStart(2, '0')}:00`;
      const wrongSolars = Array.from(
        new Set([
          `${String((isEast ? greenwichH - hours + 24 : greenwichH + hours) % 24).padStart(2, '0')}:00`,
          `${String((resH + 3) % 24).padStart(2, '0')}:00`,
          `${String((resH + 21) % 24).padStart(2, '0')}:00`,
          `${String((resH + 5) % 24).padStart(2, '0')}:00`,
        ].filter((v) => v !== ans))
      ).slice(0, 3);
      all.push(
        buildChoice(
          `cat20-sol-${idx}`,
          'timezones-scale',
          tier,
          `Grinvichda (0°) mahalliy quyosh vaqti ${String(greenwichH).padStart(2, '0')}:00 bo‘lganda, ${deg}° ${hemi} dagi mahalliy quyosh vaqti nechchi bo‘ladi?`,
          ans,
          wrongSolars,
          `Har 15° = 1 soat (${deg}° ÷ 15° = ${hours} soat). ${isEast ? 'Sharqda qo‘shing.' : 'G‘arbda ayiring.'}`,
          `${deg}° ÷ 15° = ${hours} soat. ${isEast ? 'Sharqiy' : 'G‘arbiy'} uzunlik bo‘lgani uchun ${String(greenwichH).padStart(2, '0')}:00 ${isEast ? '+' : '−'} ${hours} = ${ans}.`,
          'Yer 4 daqiqada 1°, 1 soatda esa 15° burchakka buriladi.',
          rng,
          { format: 'reasoning' }
        )
      );
    });

    // 14 Map select & 14 Drag-drop & 12 Ordering for Timezones
    MAJOR_CITIES.slice(0, 14).forEach((city) => {
      all.push({
        id: `cat20-map-${city.id}`,
        categoryId: 'timezones-scale',
        format: 'map-select',
        difficulty: 3,
        prompt: `Xaritadan UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset} vaqt mintaqasida joylashgan ${city.name} shahrini toping!`,
        hint: `${city.country} · Uzunlik: ${city.coords[0].toFixed(1)}°`,
        explanation: `${city.name} (${city.country}) — UTC${city.utcOffset >= 0 ? '+' : ''}${city.utcOffset}.`,
        fact: city.fact,
        coords: city.coords,
        countryIso2: city.countryIso2,
        payload: {
          kind: 'map-select',
          targetLabel: city.name,
          targetPoint: { label: city.name, coords: city.coords },
          hotspotPool: MAJOR_CITIES.map((x) => ({ id: x.id, label: x.name, coords: x.coords })),
        },
      });
    });

    for (let i = 0; i < 14; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      for (const item of pool) {
        if (picked.every((ex) => ex.utcOffset !== item.utcOffset && Math.hypot(ex.coords[0] - item.coords[0], ex.coords[1] - item.coords[1]) > 24)) {
          picked.push(item);
        }
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        all.push(
          buildDragDropMap(
            `cat20-dd-${i}`,
            'timezones-scale',
            ((i % 4) + 2) as DifficultyTier,
            'Vaqt mintaqalarini xaritadagi mos shaharlar nuqtasiga joylashtiring:',
            picked.map((p) => ({ label: `UTC${p.utcOffset >= 0 ? '+' : ''}${p.utcOffset} (${p.name})`, coords: p.coords })),
            'G‘arbda manfiy (−), Grinvichda 0, Sharqda musbat (+) mintaqalar joylashadi.',
            picked.map((p) => `${p.name}: UTC${p.utcOffset >= 0 ? '+' : ''}${p.utcOffset}`).join(' · '),
            'UTC+0 dan sharqqa yurgan sari vaqt qo‘shiladi.'
          )
        );
      }
    }

    for (let i = 0; i < 10; i++) {
      const pool = shuffleArray(MAJOR_CITIES, rng);
      const picked: typeof pool = [];
      const seenOff = new Set<number>();
      for (const item of pool) {
        if (!seenOff.has(item.utcOffset)) {
          seenOff.add(item.utcOffset);
          picked.push(item);
        }
        if (picked.length === 4) break;
      }
      if (picked.length === 4) {
        picked.sort((a, b) => b.utcOffset - a.utcOffset);
        all.push(
          buildOrdering(
            `cat20-ord-utc-${i}`,
            'timezones-scale',
            ((i % 3) + 2) as DifficultyTier,
            'Shaharlarni soat ENG OLDINDA yurishidan (eng katta UTC) eng orqadagisiga tartiblang:',
            'Eng katta UTC → eng kichik UTC',
            picked.map((p) => ({ label: p.name, detail: `UTC${p.utcOffset >= 0 ? '+' : ''}${p.utcOffset}` })),
            'Sharqdagi shaharlarda soat oldinda bo‘ladi.',
            picked.map((p) => `${p.name} (UTC${p.utcOffset >= 0 ? '+' : ''}${p.utcOffset})`).join(' > '),
            'Har 15° sharqqa +1 soat qo‘shiladi.',
            rng
          )
        );
      }
    }
  }

  return all;
}

let cachedBank: QuestionItem[] | null = null;
let cachedByCategory: Record<CategoryId, QuestionItem[]> | null = null;

export function getQuestionBank(): QuestionItem[] {
  if (!cachedBank) {
    cachedBank = buildAllQuestionsInternal();
  }
  return cachedBank;
}

export function getQuestionsByCategoryMap(): Record<CategoryId, QuestionItem[]> {
  if (!cachedByCategory) {
    const bank = getQuestionBank();
    const map = {} as Record<CategoryId, QuestionItem[]>;
    for (const q of bank) {
      if (!map[q.categoryId]) map[q.categoryId] = [];
      map[q.categoryId].push(q);
    }
    cachedByCategory = map;
  }
  return cachedByCategory;
}

export function queryQuestions(opts: {
  categoryId?: CategoryId | 'all';
  maxDifficulty?: DifficultyTier;
  exactDifficulty?: DifficultyTier;
  format?: QuestionFormat | 'all';
  count?: number;
  rng?: () => number;
}): QuestionItem[] {
  const source =
    opts.categoryId && opts.categoryId !== 'all'
      ? getQuestionsByCategoryMap()[opts.categoryId] || []
      : getQuestionBank();

  const filtered = source.filter((q) => {
    if (opts.exactDifficulty && q.difficulty !== opts.exactDifficulty) return false;
    if (!opts.exactDifficulty && opts.maxDifficulty && q.difficulty > opts.maxDifficulty) return false;
    if (opts.format && opts.format !== 'all' && q.format !== opts.format) return false;
    return true;
  });

  const pool = filtered.length > 0 ? filtered : source;
  const shuffled = shuffleArray(pool, opts.rng || Math.random);
  return opts.count ? shuffled.slice(0, opts.count) : shuffled;
}
