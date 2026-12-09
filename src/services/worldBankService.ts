import { COUNTRIES } from '../data/countries';
import { getCountryEncyclopedia, ISO2_TO_ISO3 } from '../data/countryEncyclopedia';

export interface ObservedYearPoint {
  year: number;
  value: number;
}

export interface WorldBankIndicatorResponse {
  indicatorCode: string;
  indicatorName: string;
  source: string;
  sourceUrl: string;
  fetchedAt: string;
  countries: Record<string, ObservedYearPoint[]>;
}

const memoryCache = new Map<string, WorldBankIndicatorResponse>();

export async function fetchWorldBankIndicator(
  indicatorCode: string
): Promise<WorldBankIndicatorResponse | null> {
  if (memoryCache.has(indicatorCode)) {
    return memoryCache.get(indicatorCode)!;
  }

  try {
    const resp = await fetch(`/api/worldbank/indicator/${encodeURIComponent(indicatorCode)}`);
    if (!resp.ok) return null;
    const data = (await resp.json()) as WorldBankIndicatorResponse;
    if (data && data.countries) {
      memoryCache.set(indicatorCode, data);
      return data;
    }
    return null;
  } catch {
    return null;
  }
}

export function getCuratedFallbackValues(
  metricKey:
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
    | 'internetUsers'
): Record<string, { value: number; year: number }> {
  const out: Record<string, { value: number; year: number }> = {};
  for (const c of COUNTRIES) {
    const prof = getCountryEncyclopedia(c);
    const iso3 = ISO2_TO_ISO3[c.iso2];
    if (!iso3) continue;

    let val: number | null = null;
    let yr = 2023;
    switch (metricKey) {
      case 'population':
        val = prof.population2024M !== null ? Number((prof.population2024M * 1_000_000).toFixed(0)) : null;
        yr = 2024;
        break;
      case 'area':
        val = prof.areaKm2;
        yr = 2024;
        break;
      case 'gdpNominal':
        val = prof.gdpNominalBlnUsd2023;
        yr = 2023;
        break;
      case 'gdpPerCapita':
        val = prof.gdpPerCapitaUsd2023;
        yr = 2023;
        break;
      case 'hdi':
        val = prof.hdi2022;
        yr = 2022;
        break;
      case 'urbanPct':
        val = prof.urbanPct2023;
        yr = 2023;
        break;
      case 'lifeExpectancy':
        val = prof.lifeExpectancy2022;
        yr = 2022;
        break;
      case 'forestPct':
        val = prof.forestPct2021;
        yr = 2021;
        break;
      case 'co2PerCapita':
        val = prof.co2PerCapitaTons2022;
        yr = 2022;
        break;
      case 'renewableElec':
        val = prof.renewableElecPct2021;
        yr = 2021;
        break;
      case 'militarySpending':
        val = prof.militarySpendingBlnUsd2023;
        yr = 2023;
        break;
      case 'activeMilitary':
        val = prof.activeMilitaryThousands2023;
        yr = 2023;
        break;
      case 'internetUsers':
        val = prof.internetUsersPct2022;
        yr = 2022;
        break;
    }
    if (val !== null && Number.isFinite(val)) {
      out[iso3] = { value: val, year: yr };
    }
  }
  return out;
}
