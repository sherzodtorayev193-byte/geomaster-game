import React, { useEffect, useMemo, useState } from 'react';
import {
  X,
  Globe2,
  MapPin,
  Users,
  TrendingUp,
  Gem,
  CloudSun,
  History,
  BarChart3,
  ExternalLink,
  Compass,
} from 'lucide-react';
import { CountryData } from '../../types/game';
import { getCountryEncyclopedia, ISO2_TO_ISO3 } from '../../data/countryEncyclopedia';
import { COUNTRY_METRICS } from '../../data/geoFacts/countryMetrics';
import { MAJOR_CITIES, MOUNTAINS, RIVERS_AND_LAKES } from '../../data/geoFacts/physicalFeatures';
import { CONTINENT_MAP } from '../../data/continents';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';
import { fetchWorldBankIndicator } from '../../services/worldBankService';

export interface CountryProfileModalProps {
  country: CountryData | null;
  lang: AppLanguage;
  onClose: () => void;
  onFocusGlobe?: (country: CountryData) => void;
  onCompareThematic?: (iso3: string) => void;
}

type ProfileTab =
  | 'overview'
  | 'geography'
  | 'population'
  | 'economy'
  | 'resources'
  | 'climate'
  | 'history'
  | 'stats';

export const CountryProfileModal: React.FC<CountryProfileModalProps> = ({
  country,
  lang,
  onClose,
  onFocusGlobe,
  onCompareThematic,
}) => {
  const [activeTab, setActiveTab] = useState<ProfileTab>('overview');
  const [livePop, setLivePop] = useState<{ year: number; value: number } | null>(null);
  const [liveGdp, setLiveGdp] = useState<{ year: number; value: number } | null>(null);
  const tr = t(lang);

  useEffect(() => {
    setActiveTab('overview');
    setLivePop(null);
    setLiveGdp(null);
    if (!country) return;
    const iso3 = ISO2_TO_ISO3[country.iso2];
    if (!iso3) return;

    let cancelled = false;
    fetchWorldBankIndicator('SP.POP.TOTL').then((res) => {
      if (cancelled || !res?.countries[iso3]?.length) return;
      const pts = res.countries[iso3];
      setLivePop(pts[pts.length - 1]);
    });
    fetchWorldBankIndicator('NY.GDP.MKTP.CD').then((res) => {
      if (cancelled || !res?.countries[iso3]?.length) return;
      const pts = res.countries[iso3];
      setLiveGdp(pts[pts.length - 1]);
    });
    return () => {
      cancelled = true;
    };
  }, [country]);

  const profile = useMemo(() => (country ? getCountryEncyclopedia(country) : null), [country]);

  if (!country || !profile) return null;

  const metric = COUNTRY_METRICS[country.iso2];
  const continentInfo = CONTINENT_MAP[country.continent];
  const noData = tr.noData;

  const formatNum = (val: number | null | undefined, suffix = '', decimals = 1): string => {
    if (val === null || val === undefined || !Number.isFinite(val)) return noData;
    return `${val.toLocaleString('en-US', { maximumFractionDigits: decimals })}${suffix}`;
  };

  const relatedCities = MAJOR_CITIES.filter((c) => c.countryIso2 === country.iso2);
  const relatedMountains = MOUNTAINS.filter((m) => m.countryIso2 === country.iso2);
  const relatedWaters = RIVERS_AND_LAKES.filter((w) =>
    w.countries.toLowerCase().includes(country.name.toLowerCase().slice(0, 5))
  );

  const tabs: { id: ProfileTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: tr.countryProfileTabs.overview, icon: <Globe2 className="w-3.5 h-3.5" /> },
    { id: 'geography', label: tr.countryProfileTabs.geography, icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: 'population', label: tr.countryProfileTabs.population, icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'economy', label: tr.countryProfileTabs.economy, icon: <TrendingUp className="w-3.5 h-3.5" /> },
    { id: 'resources', label: tr.countryProfileTabs.resources, icon: <Gem className="w-3.5 h-3.5" /> },
    { id: 'climate', label: tr.countryProfileTabs.climate, icon: <CloudSun className="w-3.5 h-3.5" /> },
    { id: 'history', label: tr.countryProfileTabs.history, icon: <History className="w-3.5 h-3.5" /> },
    { id: 'stats', label: tr.countryProfileTabs.stats, icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  const popM =
    livePop && livePop.value > 0
      ? Number((livePop.value / 1_000_000).toFixed(2))
      : profile.population2024M;
  const popYear = livePop ? livePop.year : 2024;
  const density =
    popM && profile.areaKm2 && profile.areaKm2 > 0
      ? Number(((popM * 1_000_000) / profile.areaKm2).toFixed(1))
      : null;

  const gdpBln =
    liveGdp && liveGdp.value > 0
      ? Number((liveGdp.value / 1_000_000_000).toFixed(1))
      : profile.gdpNominalBlnUsd2023;
  const gdpYear = liveGdp ? liveGdp.year : 2023;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/75 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-white dark:bg-[#071D38] border border-slate-200 dark:border-cyan-400/30 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-4 bg-slate-50 dark:bg-[#0A2546] border-b border-slate-200 dark:border-cyan-400/20">
          <div className="flex items-center gap-4 min-w-0">
            <FlagGraphic iso2={country.iso2} countryName={country.name} size="md" />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-xl sm:text-2xl font-bold truncate">
                  {country.name}
                </h2>
                <span className="px-2 py-0.5 text-xs font-mono font-bold rounded-md bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border border-cyan-500/30">
                  {profile.iso3}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-cyan-200/80 truncate">
                {profile.officialName} · {continentInfo?.name || country.continent}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onFocusGlobe && (
              <button
                type="button"
                onClick={() => {
                  onFocusGlobe(country);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-700 dark:text-cyan-200 border border-cyan-500/30 transition-colors cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>3D Globusda ko‘rish</span>
              </button>
            )}
            {onCompareThematic && (
              <button
                type="button"
                onClick={() => {
                  onCompareThematic(profile.iso3);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-200 border border-emerald-500/30 transition-colors cursor-pointer"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Statistika</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={tr.close}
              className="p-2 rounded-xl bg-slate-200/70 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 8 Tabs Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto px-4 sm:px-6 py-2 bg-slate-100/80 dark:bg-[#061830] border-b border-slate-200 dark:border-cyan-400/15">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-cyan-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800/80'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {activeTab === 'overview' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <InfoCard label="Poytaxt" value={country.capital} />
                <InfoCard label="Mintaqa" value={profile.subregion} />
                <InfoCard label="Davlat tuzumi" value={profile.government} />
                <InfoCard label="Pul birligi" value={profile.currency} />
              </div>

              <div className="rounded-xl p-4 bg-cyan-50/70 dark:bg-[#0B2A4D]/70 border border-cyan-200 dark:border-cyan-400/20">
                <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300 mb-1.5">
                  Geografik tavsif
                </h3>
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {country.fact}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InfoCard label="Rasmiy / asosiy tillar" value={profile.languages} />
                <InfoCard
                  label="Koordinatalar (markaz)"
                  value={`${Math.abs(country.coords[1]).toFixed(2)}° ${
                    country.coords[1] >= 0 ? 'Sh.k.' : 'J.k.'
                  }, ${Math.abs(country.coords[0]).toFixed(2)}° ${
                    country.coords[0] >= 0 ? 'Sh.u.' : 'G‘.u.'
                  }`}
                />
              </div>

              {profile.landmarks.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300/80 mb-2">
                    Mashhur geografik maskanlar
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {profile.landmarks.map((lm) => (
                      <span
                        key={lm}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700"
                      >
                        {lm}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'geography' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InfoCard
                  label="Hudud maydoni"
                  value={profile.areaKm2 ? `${profile.areaKm2.toLocaleString('en-US')} km²` : noData}
                />
                <InfoCard
                  label="Quruqlik chegaralari"
                  value={
                    metric
                      ? `${metric.neighborCount} ta qo‘shni (${metric.neighbors.length ? metric.neighbors.join(', ') : 'orol davlat'})`
                      : noData
                  }
                />
                <InfoCard
                  label="Dengizga chiqishi"
                  value={metric ? (metric.landlocked ? 'Dengizga chiqishi yo‘q (yopiq)' : 'Ochiq dengiz/okeanga chiqadi') : noData}
                />
              </div>

              {relatedMountains.length > 0 && (
                <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
                  <h3 className="text-sm font-bold mb-2">Yirik tog‘ cho‘qqilari</h3>
                  <div className="space-y-2">
                    {relatedMountains.map((m) => (
                      <div key={m.id} className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium">{m.name} ({m.range})</span>
                        <span className="font-mono font-bold text-cyan-600 dark:text-cyan-300">
                          {m.elevationM.toLocaleString('en-US')} m
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {relatedWaters.length > 0 && (
                <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
                  <h3 className="text-sm font-bold mb-2">Yirik daryo va ko‘llar</h3>
                  <div className="space-y-2">
                    {relatedWaters.map((w) => (
                      <div key={w.id} className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="font-medium">{w.name}</span>
                        <span className="font-mono font-bold text-emerald-600 dark:text-emerald-300">
                          {w.metricLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'population' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <InfoCard
                  label={`Aholi soni (${popYear})`}
                  value={popM ? `${popM.toLocaleString('en-US')} mln kishi` : noData}
                />
                <InfoCard
                  label="Aholi zichligi"
                  value={density ? `${density.toLocaleString('en-US')} kishi/km²` : noData}
                />
                <InfoCard
                  label="Shahar aholisi ulushi (2023)"
                  value={formatNum(profile.urbanPct2023, '%')}
                />
                <InfoCard
                  label="O‘rtacha umr davomiyligi (2022)"
                  value={formatNum(profile.lifeExpectancy2022, ' yil')}
                />
              </div>

              {relatedCities.length > 0 && (
                <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
                  <h3 className="text-sm font-bold mb-2">Yirik shaharlar (BMT WPP 2024)</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {relatedCities.map((city) => (
                      <div key={city.id} className="p-3 rounded-lg bg-white dark:bg-[#071D38] border border-slate-200 dark:border-slate-700/70">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm">{city.name}</span>
                          <span className="text-xs font-mono text-cyan-600 dark:text-cyan-300">
                            {city.metroPopMillions2024} mln (UTC{city.utcOffset >= 0 ? `+${city.utcOffset}` : city.utcOffset})
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                          {city.economicRole}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'economy' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <InfoCard
                  label={`Nominal YaIM (${gdpYear})`}
                  value={gdpBln ? `$${gdpBln.toLocaleString('en-US')} mlrd` : noData}
                />
                <InfoCard
                  label="Aholi jon boshiga YaIM (2023)"
                  value={
                    profile.gdpPerCapitaUsd2023
                      ? `$${profile.gdpPerCapitaUsd2023.toLocaleString('en-US')}`
                      : noData
                  }
                />
                <InfoCard label="Daromad guruhi (Jahon banki)" value={profile.incomeGroup || noData} />
                <InfoCard
                  label="Inson taraqqiyoti indeksi (HDI 2022)"
                  value={formatNum(profile.hdi2022, '', 3)}
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Manbalar: Jahon banki (World Bank Open Data), BMT Taraqqiyot Dasturi (UNDP HDR 2022). Mavjud bo‘lmagan ko‘rsatkichlar taxminiy to‘ldirilmaydi.
              </p>
            </div>
          )}

          {activeTab === 'resources' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <InfoCard
                  label="O‘rmon bilan qoplanganlik (2021)"
                  value={formatNum(profile.forestPct2021, '%')}
                />
                <InfoCard
                  label="Qayta tiklanuvchi elektr ulushi (2021)"
                  value={formatNum(profile.renewableElecPct2021, '%')}
                />
                <InfoCard
                  label="CO₂ chiqindisi jon boshiga (2022)"
                  value={formatNum(profile.co2PerCapitaTons2022, ' tonna')}
                />
              </div>
              <div className="rounded-xl p-4 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1">
                  Ekologiya va yer resurslari izohi
                </h3>
                <p className="text-sm text-slate-700 dark:text-slate-200">
                  {profile.biomes}. Energiya va mineral zahiralar bo‘yicha batafsil xaritalarni Tematik Xaritalar bo‘limidan ko‘rishingiz mumkin.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'climate' && (
            <div className="space-y-4">
              <InfoCard label="Asosiy iqlim mintaqalari" value={profile.climateZone} />
              <InfoCard label="Tabiiy zonalar va biomlar" value={profile.biomes} />
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <div className="rounded-xl p-4 bg-amber-50/70 dark:bg-[#0B2A4D]/70 border border-amber-200 dark:border-amber-400/25">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1.5">
                  Tarixiy-geografik ma’lumot
                </h3>
                <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                  {profile.historyHighlight}
                </p>
              </div>
              <InfoCard label="Davlat boshqaruv shakli" value={profile.government} />
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <InfoCard
                  label="Internet foydalanuvchilari (2022)"
                  value={formatNum(profile.internetUsersPct2022, '%')}
                />
                <InfoCard
                  label="Mudofaa xarajatlari (SIPRI 2023)"
                  value={
                    profile.militarySpendingBlnUsd2023 !== null
                      ? `$${profile.militarySpendingBlnUsd2023} mlrd`
                      : noData
                  }
                />
                <InfoCard
                  label="Faol qurolli kuchlar (IISS 2023)"
                  value={
                    profile.activeMilitaryThousands2023 !== null
                      ? `${profile.activeMilitaryThousands2023.toLocaleString('en-US')} ming kishi`
                      : noData
                  }
                />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Eslatma: Faol harbiy xizmatchilar soni (IISS Military Balance) zaxira va yarim harbiylashtirilgan tuzilmalarsiz keltiriladi.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const InfoCard: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="rounded-xl p-3.5 bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-cyan-300/75">
      {label}
    </div>
    <div className="mt-1 text-sm font-bold text-slate-900 dark:text-white leading-snug">{value}</div>
  </div>
);
