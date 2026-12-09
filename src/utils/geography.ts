import worldAtlas from 'world-atlas/countries-110m.json';
import { feature } from 'topojson-client';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { geoContains } from 'd3-geo';
import { COUNTRIES, COUNTRY_BY_NUMERIC_ID } from '../data/countries';
import { TERRITORY_TO_CONTINENT } from '../data/continents';
import { ContinentName, CountryData, DifficultyTier } from '../types/game';

export interface AtlasCountryProperties {
  name: string;
}

export type AtlasFeature = Feature<Geometry, AtlasCountryProperties> & {
  id?: string | number;
};

let cachedFeatures: AtlasFeature[] | null = null;

export function getWorldAtlasFeatures(): AtlasFeature[] {
  if (cachedFeatures) return cachedFeatures;
  const topology = worldAtlas as unknown as Parameters<typeof feature>[0];
  const countriesObj = (worldAtlas as unknown as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries;
  const fc = feature(topology, countriesObj) as unknown as FeatureCollection<Geometry, AtlasCountryProperties>;
  cachedFeatures = fc.features as AtlasFeature[];
  return cachedFeatures;
}

export function normalizeNumericId(id: string | number | undefined): string {
  if (id === undefined || id === null) return '';
  return String(id).padStart(3, '0');
}

export function getFeatureContinent(feat: AtlasFeature): ContinentName | null {
  const numId = normalizeNumericId(feat.id);
  const known = COUNTRY_BY_NUMERIC_ID[numId];
  if (known) return known.continent;
  if (TERRITORY_TO_CONTINENT[numId]) return TERRITORY_TO_CONTINENT[numId];

  const rawName = feat.properties?.name || '';
  if (rawName === 'Antarctica' || rawName === 'Fr. S. Antarctic Lands') return 'Antarctica';
  if (rawName === 'Greenland' || rawName === 'Puerto Rico') return 'North America';
  if (rawName === 'Falkland Is.') return 'South America';
  if (rawName === 'New Caledonia') return 'Australia and Oceania';
  if (rawName === 'W. Sahara' || rawName === 'Somaliland') return 'Africa';
  if (rawName === 'Taiwan' || rawName === 'Palestine' || rawName === 'N. Cyprus') return 'Asia';
  if (rawName === 'Kosovo') return 'Europe';
  return null;
}

export function detectContinentAtLonLat(lon: number, lat: number): ContinentName | null {
  if (lat < -60) return 'Antarctica';
  const features = getWorldAtlasFeatures();
  const pt: [number, number] = [lon, lat];
  for (const feat of features) {
    if (geoContains(feat, pt)) {
      return getFeatureContinent(feat);
    }
  }
  return null;
}

export function detectCountryAtLonLat(lon: number, lat: number): CountryData | null {
  const features = getWorldAtlasFeatures();
  const pt: [number, number] = [lon, lat];
  for (const feat of features) {
    if (geoContains(feat, pt)) {
      const numId = normalizeNumericId(feat.id);
      if (COUNTRY_BY_NUMERIC_ID[numId]) {
        return COUNTRY_BY_NUMERIC_ID[numId];
      }
    }
  }
  return null;
}

export function getCountriesUpToTier(tier: DifficultyTier, mapOnly = false): CountryData[] {
  return COUNTRIES.filter((c) => c.tier <= tier && (!mapOnly || c.inMap));
}

export function shuffleArray<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createSeededRng(seedStr: string): () => number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickFourOptions(
  target: CountryData,
  pool: CountryData[],
  rng: () => number = Math.random
): CountryData[] {
  // Prefer same continent distractors when available for authentic educational challenge
  const sameContinent = pool.filter(
    (c) => c.numericId !== target.numericId && c.continent === target.continent
  );
  const others = pool.filter(
    (c) => c.numericId !== target.numericId && c.continent !== target.continent
  );
  const distractors = [
    ...shuffleArray(sameContinent, rng).slice(0, 2),
    ...shuffleArray(others, rng),
  ].slice(0, 3);

  // Deduplicate safety check
  const uniqueDistractors: CountryData[] = [];
  const seen = new Set([target.numericId]);
  for (const d of [...distractors, ...shuffleArray(pool, rng)]) {
    if (!seen.has(d.numericId)) {
      seen.add(d.numericId);
      uniqueDistractors.push(d);
    }
    if (uniqueDistractors.length === 3) break;
  }

  return shuffleArray([target, ...uniqueDistractors], rng);
}

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
