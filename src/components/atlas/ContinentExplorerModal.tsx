import React, { useMemo, useState } from 'react';
import { geoNaturalEarth1, geoPath, GeoPermissibleObjects } from 'd3-geo';
import { X, Compass, ArrowUpDown, Mountain, Droplets, Building2 } from 'lucide-react';
import { CONTINENTS } from '../../data/continents';
import { COUNTRIES } from '../../data/countries';
import { getCountryEncyclopedia } from '../../data/countryEncyclopedia';
import { MAJOR_CITIES, MOUNTAINS, RIVERS_AND_LAKES } from '../../data/geoFacts/physicalFeatures';
import { ContinentName, CountryData } from '../../types/game';
import { getFeatureContinent, getWorldAtlasFeatures, normalizeNumericId } from '../../utils/geography';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';

interface ContinentExplorerModalProps {
  initialContinent?: ContinentName | null;
  lang: AppLanguage;
  onClose: () => void;
  onSelectCountry: (country: CountryData) => void;
}

export const ContinentExplorerModal: React.FC<ContinentExplorerModalProps> = ({
  initialContinent = 'Asia',
  lang,
  onClose,
  onSelectCountry,
}) => {
  const [activeId, setActiveId] = useState<ContinentName>(initialContinent || 'Asia');
  const [sortBy, setSortBy] = useState<'name' | 'area' | 'pop'>('area');
  const tr = t(lang);

  const activeInfo = CONTINENTS.find((c) => c.id === activeId) || CONTINENTS[0];

  const continentCountries = useMemo(() => {
    const list = COUNTRIES.filter((c) => c.continent === activeId).map((c) => ({
      country: c,
      prof: getCountryEncyclopedia(c),
    }));
    return list.sort((a, b) => {
      if (sortBy === 'name') return a.country.name.localeCompare(b.country.name);
      if (sortBy === 'area') return (b.prof.areaKm2 || 0) - (a.prof.areaKm2 || 0);
      return (b.prof.population2024M || 0) - (a.prof.population2024M || 0);
    });
  }, [activeId, sortBy]);

  const continentCities = useMemo(
    () => MAJOR_CITIES.filter((c) => c.continent === activeId),
    [activeId]
  );
  const continentMountains = useMemo(
    () => MOUNTAINS.filter((m) => m.continent === activeId).slice(0, 6),
    [activeId]
  );
  const continentWaters = useMemo(
    () => RIVERS_AND_LAKES.filter((w) => w.continent === activeId).slice(0, 6),
    [activeId]
  );

  // Build focused mini map SVG for the selected continent
  const regionMap = useMemo(() => {
    const features = getWorldAtlasFeatures().filter(
      (f) => getFeatureContinent(f) === activeId
    );
    const collection = { type: 'FeatureCollection' as const, features };
    const proj = geoNaturalEarth1().fitExtent(
      [
        [14, 14],
        [446, 226],
      ],
      collection as unknown as GeoPermissibleObjects
    );
    const pathGen = geoPath(proj);
    return {
      paths: features.map((f, idx) => ({
        key: `${normalizeNumericId(f.id)}-${idx}`,
        numId: normalizeNumericId(f.id),
        d: pathGen(f) || '',
      })),
    };
  }, [activeId]);

  const largestCountry = useMemo(() => {
    const withArea = continentCountries.filter((x) => x.prof.areaKm2 !== null);
    if (!withArea.length) return null;
    return withArea.reduce((a, b) => ((a.prof.areaKm2 || 0) >= (b.prof.areaKm2 || 0) ? a : b));
  }, [continentCountries]);

  const smallestCountry = useMemo(() => {
    const withArea = continentCountries.filter((x) => (x.prof.areaKm2 || 0) > 0);
    if (!withArea.length) return null;
    return withArea.reduce((a, b) => ((a.prof.areaKm2 || 0) <= (b.prof.areaKm2 || 0) ? a : b));
  }, [continentCountries]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-[#071D38] border border-slate-200 dark:border-cyan-400/30 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 bg-slate-50 dark:bg-[#0A2546] border-b border-slate-200 dark:border-cyan-400/20">
          <div className="flex items-center gap-2.5">
            <Compass className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />
            <h2 className="font-display text-lg sm:text-xl font-bold">{tr.continentsExplorer}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={tr.close}
            className="p-2 rounded-xl bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Continent Switcher Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto px-4 sm:px-6 py-2.5 bg-slate-100 dark:bg-[#061830] border-b border-slate-200 dark:border-cyan-400/15">
          {CONTINENTS.map((c) => {
            const active = c.id === activeId;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'text-slate-950 shadow-sm'
                    : 'bg-white/70 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
                style={active ? { backgroundColor: c.color } : undefined}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Regional Map */}
            <div className="lg:col-span-5 rounded-xl bg-[#061F3E] border border-cyan-400/25 p-2 flex flex-col items-center justify-center">
              <svg viewBox="0 0 460 240" className="w-full h-48 sm:h-56">
                {regionMap.paths.map((p) => (
                  <path
                    key={p.key}
                    d={p.d}
                    fill={activeInfo.color}
                    fillOpacity={0.85}
                    stroke="#061F3E"
                    strokeWidth={0.7}
                  />
                ))}
              </svg>
            </div>

            {/* Regional Stats & Educational Note */}
            <div className="lg:col-span-7 space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <StatBox label="Maydoni" value={activeInfo.areaSqKm} />
                <StatBox label="Suveren davlatlar" value={`${activeInfo.countriesCount} ta`} />
                <StatBox
                  label="Eng katta davlat"
                  value={largestCountry ? largestCountry.country.name : tr.noData}
                />
                <StatBox
                  label="Eng kichik (atlas)"
                  value={smallestCountry ? smallestCountry.country.name : tr.noData}
                />
              </div>

              <div className="rounded-xl p-3.5 bg-cyan-50/70 dark:bg-[#0B2A4D]/75 border border-cyan-200 dark:border-cyan-400/20">
                <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 mb-1">
                  O‘quv izohi — {activeInfo.name}
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeInfo.keyFact}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <MiniListCard
                  title="Cho‘qqilar"
                  icon={<Mountain className="w-3.5 h-3.5 text-emerald-500" />}
                  items={continentMountains.map((m) => `${m.name} (${m.elevationM} m)`)}
                  empty={tr.noData}
                />
                <MiniListCard
                  title="Daryo va ko‘llar"
                  icon={<Droplets className="w-3.5 h-3.5 text-sky-500" />}
                  items={continentWaters.map((w) => `${w.name} · ${w.metricLabel}`)}
                  empty={tr.noData}
                />
                <MiniListCard
                  title="Yirik shaharlar"
                  icon={<Building2 className="w-3.5 h-3.5 text-amber-500" />}
                  items={continentCities.map((c) => `${c.name} (${c.metroPopMillions2024} mln)`)}
                  empty={tr.noData}
                />
              </div>
            </div>
          </div>

          {/* Country Directory */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="font-display text-base font-bold">
                {activeInfo.name} davlatlari va poytaxtlari ({continentCountries.length})
              </h3>
              <div className="flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                {(['area', 'pop', 'name'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSortBy(s)}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      sortBy === s
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {s === 'area' ? 'Maydon' : s === 'pop' ? 'Aholi' : 'Nomi'}
                  </button>
                ))}
              </div>
            </div>

            {continentCountries.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Antarktida xalqaro ilmiy hudud bo‘lib, doimiy suveren davlatlarga bo‘linmagan.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {continentCountries.map(({ country, prof }) => (
                  <button
                    key={country.numericId}
                    type="button"
                    onClick={() => onSelectCountry(country)}
                    className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-[#0A2546] hover:bg-cyan-50 dark:hover:bg-[#0F3159] border border-slate-200 dark:border-cyan-400/20 text-left transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FlagGraphic iso2={country.iso2} countryName={country.name} size="xs" />
                      <div className="min-w-0">
                        <div className="text-sm font-bold truncate">{country.name}</div>
                        <div className="text-xs text-slate-500 dark:text-cyan-200/75 truncate">
                          {country.capital}
                        </div>
                      </div>
                    </div>
                    <div className="text-right text-[11px] font-mono text-slate-600 dark:text-slate-300 shrink-0">
                      {prof.areaKm2 ? `${prof.areaKm2.toLocaleString('en-US')} km²` : ''}
                      <br />
                      {prof.population2024M ? `${prof.population2024M} mln` : ''}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatBox: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-xl p-2.5 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
    <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-cyan-300/75">
      {label}
    </div>
    <div className="text-xs sm:text-sm font-bold mt-0.5 truncate">{value}</div>
  </div>
);

const MiniListCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  items: string[];
  empty: string;
}> = ({ title, icon, items, empty }) => (
  <div className="rounded-xl p-3 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
    <div className="flex items-center gap-1.5 text-xs font-bold mb-1.5">
      {icon}
      <span>{title}</span>
    </div>
    {items.length === 0 ? (
      <div className="text-xs text-slate-400">{empty}</div>
    ) : (
      <ul className="space-y-1 text-[11px] text-slate-700 dark:text-slate-300">
        {items.slice(0, 4).map((i) => (
          <li key={i} className="truncate">
            • {i}
          </li>
        ))}
      </ul>
    )}
  </div>
);
