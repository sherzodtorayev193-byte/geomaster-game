import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import {
  BarChart3,
  Download,
  Printer,
  Copy,
  Share2,
  GitCompare,
  Filter,
  Clock,
  Check,
  X,
  Plus,
  ArrowUpDown,
  Info,
} from 'lucide-react';
import { CONTINENTS, CONTINENT_MAP } from '../../data/continents';
import { COUNTRIES, COUNTRY_BY_NUMERIC_ID } from '../../data/countries';
import {
  getCountryEncyclopedia,
  IncomeGroup,
  ISO2_TO_ISO3,
  ISO3_TO_COUNTRY,
} from '../../data/countryEncyclopedia';
import {
  THEMATIC_CATALOG,
  THEMATIC_CATEGORIES,
  ThematicCategoryKey,
  ThematicLayerDef,
  ThematicPalette,
  ThematicVizStyle,
} from '../../data/thematicCatalog';
import {
  fetchWorldBankIndicator,
  getCuratedFallbackValues,
  ObservedYearPoint,
  WorldBankIndicatorResponse,
} from '../../services/worldBankService';
import { ContinentName, CountryData } from '../../types/game';
import { getWorldAtlasFeatures, normalizeNumericId } from '../../utils/geography';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';

interface ThematicMapsCenterProps {
  lang: AppLanguage;
  initialCompareIso3?: string | null;
  onOpenCountryProfile: (country: CountryData) => void;
}

const PALETTES: Record<ThematicPalette, string[]> = {
  cyan: ['#CFFAFE', '#67E8F9', '#22D3EE', '#0891B2', '#164E63'],
  emerald: ['#D1FAE5', '#6EE7B7', '#34D399', '#059669', '#064E3B'],
  amber: ['#FEF3C7', '#FCD34D', '#F59E0B', '#D97706', '#78350F'],
  rose: ['#FFE4E6', '#FDA4AF', '#FB7185', '#E11D48', '#881337'],
  violet: ['#EDE9FE', '#C4B5FD', '#A78BFA', '#7C3AED', '#4C1D95'],
};

const MAP_W = 980;
const MAP_H = 500;

export const ThematicMapsCenter: React.FC<ThematicMapsCenterProps> = ({
  lang,
  initialCompareIso3 = null,
  onOpenCountryProfile,
}) => {
  const tr = t(lang);
  const svgRef = useRef<SVGSVGElement>(null);

  const [selectedCategory, setSelectedCategory] = useState<ThematicCategoryKey>('B');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'active'>('active');
  const [selectedLayerId, setSelectedLayerId] = useState<string>('B1');
  const [vizOverride, setVizOverride] = useState<ThematicVizStyle | null>(null);

  const [wbResponse, setWbResponse] = useState<WorldBankIndicatorResponse | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);

  // Attribute filters
  const [continentFilter, setContinentFilter] = useState<'All' | ContinentName>('All');
  const [incomeFilter, setIncomeFilter] = useState<'All' | IncomeGroup>('All');
  const [popBracket, setPopBracket] = useState<'All' | '<10M' | '10-50M' | '>50M'>('All');
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Rankings & Compare
  const [rankingLimit, setRankingLimit] = useState<10 | 25 | 50 | 999>(25);
  const [sortDesc, setSortDesc] = useState(true);
  const [compareIso3s, setCompareIso3s] = useState<string[]>(() =>
    initialCompareIso3 ? ['UZB', initialCompareIso3].filter((v, i, a) => a.indexOf(v) === i) : ['UZB', 'USA', 'CHN']
  );
  const [showCompareModal, setShowCompareModal] = useState(Boolean(initialCompareIso3));
  const [copiedMsg, setCopiedMsg] = useState<string | null>(null);
  const [hoveredInfo, setHoveredInfo] = useState<{
    name: string;
    valueText: string;
    yearText?: string;
  } | null>(null);

  const activeLayer: ThematicLayerDef = useMemo(
    () => THEMATIC_CATALOG.find((l) => l.id === selectedLayerId) || THEMATIC_CATALOG[0],
    [selectedLayerId]
  );

  const effectiveViz: ThematicVizStyle = vizOverride || activeLayer.vizType;

  const categoryLayers = useMemo(
    () =>
      THEMATIC_CATALOG.filter(
        (l) =>
          l.category === selectedCategory &&
          (availabilityFilter === 'all' || l.status === 'active')
      ),
    [selectedCategory, availabilityFilter]
  );

  // Fetch World Bank data when layer changes
  useEffect(() => {
    setVizOverride(null);
    setSelectedYear(null);
    setWbResponse(null);
    if (!activeLayer.worldBankCode) {
      setLoadingData(false);
      return;
    }
    let cancelled = false;
    setLoadingData(true);
    fetchWorldBankIndicator(activeLayer.worldBankCode)
      .then((res) => {
        if (!cancelled) setWbResponse(res);
      })
      .finally(() => {
        if (!cancelled) setLoadingData(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeLayer]);

  // Extract observed years ONLY across returned dataset (no interpolation)
  const observedYears = useMemo(() => {
    const years = new Set<number>();
    if (wbResponse?.countries) {
      for (const pts of Object.values(wbResponse.countries)) {
        for (const p of pts) years.add(p.year);
      }
    }
    return Array.from(years).sort((a, b) => a - b);
  }, [wbResponse]);

  const activeYear = useMemo(() => {
    if (selectedYear !== null && observedYears.includes(selectedYear)) return selectedYear;
    if (observedYears.length > 0) return observedYears[observedYears.length - 1];
    return null;
  }, [selectedYear, observedYears]);

  // Build current country ISO3 -> { value, year } map from live WB + fallback
  const countryValues = useMemo(() => {
    const out: Record<string, { value: number; year: number }> = {};

    if (activeLayer.fallbackKey) {
      const fb = getCuratedFallbackValues(activeLayer.fallbackKey);
      for (const [iso3, pt] of Object.entries(fb)) {
        out[iso3] = pt;
      }
    }

    if (wbResponse?.countries) {
      for (const [iso3, pts] of Object.entries(wbResponse.countries)) {
        if (!pts.length) continue;
        if (selectedYear !== null) {
          const exact = pts.find((p) => p.year === selectedYear);
          if (exact) out[iso3] = exact;
        } else {
          // Latest real observed point for that country
          out[iso3] = pts[pts.length - 1];
        }
      }
    }
    return out;
  }, [activeLayer, wbResponse, selectedYear]);

  // Compute filtered list of known countries with values & attributes
  const filteredRows = useMemo(() => {
    return COUNTRIES.map((country) => {
      const iso3 = ISO2_TO_ISO3[country.iso2] || country.iso2.toUpperCase();
      const prof = getCountryEncyclopedia(country);
      const valRec = countryValues[iso3] || null;
      return { country, iso3, prof, valRec };
    }).filter(({ country, prof, valRec }) => {
      if (continentFilter !== 'All' && country.continent !== continentFilter) return false;
      if (incomeFilter !== 'All' && prof.incomeGroup !== incomeFilter) return false;
      if (popBracket === '<10M' && (prof.population2024M === null || prof.population2024M >= 10))
        return false;
      if (
        popBracket === '10-50M' &&
        (prof.population2024M === null || prof.population2024M < 10 || prof.population2024M > 50)
      )
        return false;
      if (popBracket === '>50M' && (prof.population2024M === null || prof.population2024M <= 50))
        return false;
      if (onlyAvailable && valRec === null) return false;
      return true;
    });
  }, [countryValues, continentFilter, incomeFilter, popBracket, onlyAvailable]);

  const rankedRows = useMemo(() => {
    const withVal = filteredRows.filter((r) => r.valRec !== null);
    withVal.sort((a, b) => {
      const va = a.valRec!.value;
      const vb = b.valRec!.value;
      return sortDesc ? vb - va : va - vb;
    });
    return withVal.slice(0, rankingLimit);
  }, [filteredRows, sortDesc, rankingLimit]);

  // Quintile thresholds for Choropleth / Proportional / Heatmap legend
  const { thresholds, minVal, maxVal } = useMemo(() => {
    const vals = filteredRows
      .map((r) => r.valRec?.value)
      .filter((v): v is number => v !== undefined && v !== null && Number.isFinite(v))
      .sort((a, b) => a - b);
    if (!vals.length) {
      return { thresholds: [0, 0, 0, 0], minVal: 0, maxVal: 0 };
    }
    const q = (p: number) => vals[Math.min(vals.length - 1, Math.floor(p * (vals.length - 1)))];
    return {
      thresholds: [q(0.2), q(0.4), q(0.6), q(0.8)],
      minVal: vals[0],
      maxVal: vals[vals.length - 1],
    };
  }, [filteredRows]);

  const paletteColors = PALETTES[activeLayer.palette];

  const getColorForValue = (val: number | null): string => {
    if (val === null || !Number.isFinite(val)) return '#1E293B';
    for (let i = 0; i < 4; i++) {
      if (val <= thresholds[i]) return paletteColors[i];
    }
    return paletteColors[4];
  };

  // Map geometry
  const { projection, mapPaths, sphereD } = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [
        [14, 14],
        [MAP_W - 14, MAP_H - 14],
      ],
      { type: 'Sphere' }
    );
    const pathGen = geoPath(proj);
    const features = getWorldAtlasFeatures();

    const filteredSet = new Set(filteredRows.map((r) => r.country.numericId));
    const paths = features.map((feat, idx) => {
      const numId = normalizeNumericId(feat.id);
      const known = numId ? COUNTRY_BY_NUMERIC_ID[numId] || null : null;
      const iso3 = known ? ISO2_TO_ISO3[known.iso2] || known.iso2.toUpperCase() : null;
      const valRec = iso3 ? countryValues[iso3] || null : null;
      const inFilter = known ? filteredSet.has(known.numericId) : true;

      return {
        key: `${numId || 'unk'}-${idx}`,
        rawName: known?.name || feat.properties?.name || 'Hudud',
        known,
        iso3,
        valRec: inFilter ? valRec : null,
        inFilter,
        d: pathGen(feat) || '',
      };
    });

    return {
      projection: proj,
      mapPaths: paths,
      sphereD: pathGen({ type: 'Sphere' }) || '',
    };
  }, [filteredRows, countryValues]);

  // Continental summary bar chart stats
  const continentSummary = useMemo(() => {
    return CONTINENTS.filter((c) => c.id !== 'Antarctica').map((c) => {
      const items = filteredRows.filter(
        (r) => r.country.continent === c.id && r.valRec !== null
      );
      const avg =
        items.length > 0
          ? items.reduce((acc, cur) => acc + (cur.valRec?.value || 0), 0) / items.length
          : 0;
      return { continent: c, count: items.length, avg };
    });
  }, [filteredRows]);

  const maxContinentAvg = Math.max(1, ...continentSummary.map((c) => c.avg));

  const formatValue = (val: number): string => {
    if (Math.abs(val) >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(2)} mlrd`;
    if (Math.abs(val) >= 1_000_000) return `${(val / 1_000_000).toFixed(2)} mln`;
    if (Math.abs(val) >= 1000) return val.toLocaleString('en-US', { maximumFractionDigits: 1 });
    return val.toFixed(val < 10 ? 2 : 1);
  };

  // Exports
  const handleExportPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svgEl);
    const blob = new Blob([svgStr], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = MAP_W * 2;
      canvas.height = MAP_H * 2;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#061F3E';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = `geomaster-${activeLayer.code.toLowerCase()}.png`;
      a.href = canvas.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  };

  const handleExportCsv = () => {
    const header = 'Rank,Country,ISO3,Continent,Value,Year,Unit,Source\n';
    const body = rankedRows
      .map(
        (r, i) =>
          `${i + 1},"${r.country.name}",${r.iso3},"${r.country.continent}",${r.valRec!.value},${r.valRec!.year},"${activeLayer.unit}","${activeLayer.source}"`
      )
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `geomaster-${activeLayer.code.toLowerCase()}-data.csv`;
    a.click();
  };

  const handleCopyStats = async () => {
    const top5 = rankedRows
      .slice(0, 5)
      .map((r, i) => `${i + 1}. ${r.country.name}: ${formatValue(r.valRec!.value)} ${activeLayer.unit} (${r.valRec!.year})`)
      .join('\n');
    const text = `${activeLayer.title}\nManba: ${activeLayer.source}\n${top5 || tr.noData}`;
    await navigator.clipboard?.writeText(text);
    setCopiedMsg(tr.copied);
    setTimeout(() => setCopiedMsg(null), 2200);
  };

  const handleShareUrl = async () => {
    const url = `${window.location.origin}${window.location.pathname}?section=thematic&layer=${activeLayer.id}`;
    await navigator.clipboard?.writeText(url);
    setCopiedMsg('Havola nusxalandi!');
    setTimeout(() => setCopiedMsg(null), 2200);
  };

  const toggleCompareIso3 = (iso3: string) => {
    setCompareIso3s((prev) => {
      if (prev.includes(iso3)) return prev.filter((x) => x !== iso3);
      if (prev.length >= 5) return [...prev.slice(1), iso3];
      return [...prev, iso3];
    });
  };

  return (
    <div className="space-y-4">
      {/* Header + Export Toolbar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg sm:text-xl font-bold">{tr.thematicTitle}</h2>
          <p className="text-xs text-slate-600 dark:text-cyan-200/75">{tr.thematicSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm cursor-pointer"
          >
            <GitCompare className="w-3.5 h-3.5" />
            <span>{tr.compareCountries} ({compareIso3s.length}/5)</span>
          </button>
          <ActionBtn onClick={handleExportPng} icon={<Download className="w-3.5 h-3.5" />} label={tr.exportPng} />
          <ActionBtn onClick={handleExportCsv} icon={<Download className="w-3.5 h-3.5" />} label={tr.exportCsv} />
          <ActionBtn onClick={() => window.print()} icon={<Printer className="w-3.5 h-3.5" />} label={tr.printView} />
          <ActionBtn onClick={handleCopyStats} icon={<Copy className="w-3.5 h-3.5" />} label={tr.copyStats} />
          <ActionBtn onClick={handleShareUrl} icon={<Share2 className="w-3.5 h-3.5" />} label={tr.shareLink} />
          {copiedMsg && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 text-xs font-bold">
              <Check className="w-3.5 h-3.5" /> {copiedMsg}
            </span>
          )}
        </div>
      </div>

      {/* Category A-L Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {THEMATIC_CATEGORIES.map((cat) => {
          const active = cat.key === selectedCategory;
          return (
            <button
              key={cat.key}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.key);
                const first = THEMATIC_CATALOG.find(
                  (l) => l.category === cat.key && (availabilityFilter === 'all' || l.status === 'active')
                );
                if (first) setSelectedLayerId(first.id);
              }}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors border cursor-pointer ${
                active
                  ? 'bg-cyan-600 text-white border-cyan-500 shadow-sm'
                  : 'bg-white dark:bg-[#08203D] text-slate-700 dark:text-slate-300 border-slate-200 dark:border-cyan-400/20 hover:border-cyan-500'
              }`}
            >
              {cat.shortTitle}
            </button>
          );
        })}
      </div>

      {/* Main Layout: Layer Catalog Sidebar + Map + Rankings */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left: Layer Selector (100 layers across A-L) */}
        <div className="xl:col-span-3 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 p-3 flex flex-col max-h-[640px]">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200 dark:border-cyan-400/15">
            <span className="text-xs font-bold text-slate-500 dark:text-cyan-300">
              Qatlamlar ({categoryLayers.length})
            </span>
            <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
              <button
                type="button"
                onClick={() => setAvailabilityFilter('active')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                  availabilityFilter === 'active'
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Faol
              </button>
              <button
                type="button"
                onClick={() => setAvailabilityFilter('all')}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                  availabilityFilter === 'all'
                    ? 'bg-cyan-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                Barchasi (100)
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto mt-2 space-y-1.5 pr-1">
            {categoryLayers.map((layer) => {
              const active = layer.id === activeLayer.id;
              return (
                <button
                  key={layer.id}
                  type="button"
                  onClick={() => setSelectedLayerId(layer.id)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-cyan-600/12 border-cyan-500 text-cyan-900 dark:text-white'
                      : 'bg-slate-50 dark:bg-[#0A2546] border-slate-200 dark:border-cyan-400/15 hover:border-cyan-400/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-cyan-300">
                      {layer.code}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        layer.status === 'active'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                      }`}
                    >
                      {layer.status === 'active' ? 'Faol' : 'Kutilmoqda'}
                    </span>
                  </div>
                  <div className="mt-1 text-xs font-bold leading-snug">{layer.title}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {layer.source}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center + Right: Thematic Visualization + Filters + Rankings */}
        <div className="xl:col-span-9 space-y-4">
          {/* Active Layer Banner + Visualization Mode + Attribute Filters */}
          <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-md bg-cyan-600 text-white font-mono text-xs font-bold">
                    {activeLayer.code}
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-bold">{activeLayer.title}</h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  {activeLayer.description} · Manba: <strong>{activeLayer.source}</strong> ({activeLayer.unit})
                </p>
              </div>

              {/* 5 Visualization Styles Switcher */}
              <div className="flex flex-wrap items-center gap-1 shrink-0">
                {(
                  [
                    ['choropleth', 'Xoroplet'],
                    ['proportional', 'Doiralar'],
                    ['symbol', 'Belgilar'],
                    ['heatmap', 'Issiqlik'],
                    ['route', 'Yo‘nalish'],
                  ] as const
                ).map(([vId, label]) => (
                  <button
                    key={vId}
                    type="button"
                    onClick={() => setVizOverride(vId)}
                    className={`px-2 py-1 rounded-lg text-[11px] font-semibold cursor-pointer ${
                      effectiveViz === vId
                        ? 'bg-cyan-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {activeLayer.status === 'roadmap' && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-400/35 flex items-center gap-2 text-xs text-amber-800 dark:text-amber-200">
                <Info className="w-4 h-4 shrink-0" />
                <span>
                  Ushbu qatlam tizim katalogida strukturalangan ({activeLayer.source}). Hozircha jonli ma’lumotlar bog‘lanmagan — faol qatlamlar bo‘limidan darhol foydalanishingiz mumkin.
                </span>
              </div>
            )}

            {/* Attribute Filters Row */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-cyan-400/15 text-xs">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={continentFilter}
                onChange={(e) => setContinentFilter(e.target.value as 'All' | ContinentName)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="All">Barcha materiklar</option>
                {CONTINENTS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={incomeFilter}
                onChange={(e) => setIncomeFilter(e.target.value as 'All' | IncomeGroup)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="All">Barcha daromad guruhlari</option>
                <option value="Yuqori daromadli">Yuqori daromadli</option>
                <option value="O‘rtadan yuqori">O‘rtadan yuqori</option>
                <option value="O‘rtadan quyi">O‘rtadan quyi</option>
                <option value="Quyi daromadli">Quyi daromadli</option>
              </select>

              <select
                value={popBracket}
                onChange={(e) => setPopBracket(e.target.value as 'All' | '<10M' | '10-50M' | '>50M')}
                className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
              >
                <option value="All">Aholi hajmi: Barchasi</option>
                <option value="<10M">&lt; 10 mln</option>
                <option value="10-50M">10 – 50 mln</option>
                <option value=">50M">&gt; 50 mln</option>
              </select>

              <label className="inline-flex items-center gap-1.5 cursor-pointer font-semibold text-slate-700 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Faqat ma’lumoti bor</span>
              </label>

              {loadingData && (
                <span className="ml-auto text-cyan-600 dark:text-cyan-300 font-semibold">
                  {tr.loading}
                </span>
              )}
            </div>
          </div>

          {/* Interactive Thematic SVG Canvas */}
          <div className="relative rounded-2xl overflow-hidden bg-[#061F3E] border border-cyan-400/25 shadow-2xl">
            <svg ref={svgRef} viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="w-full h-auto block">
              <defs>
                <radialGradient id="thematicOcean" cx="50%" cy="45%" r="65%">
                  <stop offset="0%" stopColor="#0C4A6E" />
                  <stop offset="100%" stopColor="#051B36" />
                </radialGradient>
              </defs>
              <path d={sphereD} fill="url(#thematicOcean)" stroke="#38BDF8" strokeOpacity={0.3} />

              {/* Base Country Polygons */}
              {mapPaths.map((p) => {
                const useChoropleth = effectiveViz === 'choropleth' || effectiveViz === 'heatmap';
                const fill = useChoropleth
                  ? getColorForValue(p.valRec?.value ?? null)
                  : p.inFilter
                    ? '#163A5F'
                    : '#0F2744';

                return (
                  <path
                    key={p.key}
                    d={p.d}
                    fill={fill}
                    fillOpacity={p.inFilter ? 0.92 : 0.35}
                    stroke="#071B33"
                    strokeWidth={0.6}
                    className="cursor-pointer transition-opacity hover:opacity-80"
                    onMouseEnter={() => {
                      setHoveredInfo({
                        name: p.rawName,
                        valueText: p.valRec
                          ? `${formatValue(p.valRec.value)} ${activeLayer.unit}`
                          : tr.noData,
                        yearText: p.valRec ? String(p.valRec.year) : undefined,
                      });
                    }}
                    onMouseLeave={() => setHoveredInfo(null)}
                    onClick={() => {
                      if (p.known) {
                        const iso3 = ISO2_TO_ISO3[p.known.iso2] || p.known.iso2.toUpperCase();
                        toggleCompareIso3(iso3);
                      }
                    }}
                  />
                );
              })}

              {/* Proportional Circles / Heatmap Radial Glow */}
              {(effectiveViz === 'proportional' || effectiveViz === 'heatmap') &&
                filteredRows.map((r) => {
                  if (!r.valRec) return null;
                  const xy = projection(r.country.coords);
                  if (!xy) return null;
                  const norm =
                    maxVal > minVal ? (r.valRec.value - minVal) / (maxVal - minVal) : 0.5;
                  const radius = 3.5 + Math.sqrt(Math.max(0, norm)) * 18;
                  return (
                    <circle
                      key={`prop-${r.iso3}`}
                      cx={xy[0]}
                      cy={xy[1]}
                      r={radius}
                      fill={
                        effectiveViz === 'heatmap' ? 'rgba(244, 63, 94, 0.42)' : paletteColors[2]
                      }
                      fillOpacity={effectiveViz === 'heatmap' ? 0.65 : 0.72}
                      stroke={effectiveViz === 'heatmap' ? '#FDA4AF' : '#FFFFFF'}
                      strokeWidth={0.9}
                      className="cursor-pointer"
                      onMouseEnter={() =>
                        setHoveredInfo({
                          name: r.country.name,
                          valueText: `${formatValue(r.valRec!.value)} ${activeLayer.unit}`,
                          yearText: String(r.valRec!.year),
                        })
                      }
                      onMouseLeave={() => setHoveredInfo(null)}
                      onClick={() => onOpenCountryProfile(r.country)}
                    />
                  );
                })}

              {/* Route Paths Layer */}
              {(effectiveViz === 'route' || activeLayer.routePaths) &&
                activeLayer.routePaths?.map((rt) => {
                  const pts = rt.waypoints
                    .map((wp) => projection(wp))
                    .filter((xy): xy is [number, number] => Boolean(xy));
                  if (pts.length < 2) return null;
                  const d = pts.map((xy, i) => `${i === 0 ? 'M' : 'L'}${xy[0]},${xy[1]}`).join(' ');
                  return (
                    <g key={rt.id}>
                      <path
                        d={d}
                        fill="none"
                        stroke="#FBBF24"
                        strokeWidth={2.8}
                        strokeDasharray="6 4"
                        strokeLinecap="round"
                      />
                    </g>
                  );
                })}

              {/* Point Symbol Markers */}
              {(effectiveViz === 'symbol' || activeLayer.pointMarkers) &&
                activeLayer.pointMarkers?.map((mk) => {
                  const xy = projection(mk.coords);
                  if (!xy) return null;
                  const r = 4.5 + Math.min(11, Math.sqrt(mk.magnitude));
                  return (
                    <g
                      key={mk.id}
                      className="cursor-pointer"
                      onMouseEnter={() =>
                        setHoveredInfo({
                          name: mk.label,
                          valueText: mk.detail,
                        })
                      }
                      onMouseLeave={() => setHoveredInfo(null)}
                    >
                      <circle cx={xy[0]} cy={xy[1]} r={r} fill="#F59E0B" fillOpacity={0.85} stroke="#FEF3C7" strokeWidth={1.4} />
                      <circle cx={xy[0]} cy={xy[1]} r={2.2} fill="#FFFFFF" />
                    </g>
                  );
                })}
            </svg>

            {/* Hover Tooltip */}
            {hoveredInfo && (
              <div className="pointer-events-none absolute top-3 left-3 px-3.5 py-2 rounded-xl bg-[#071D38]/95 border border-cyan-400/40 text-xs text-white shadow-xl">
                <div className="font-bold">{hoveredInfo.name}</div>
                <div className="text-amber-300 font-mono">
                  {hoveredInfo.valueText}
                  {hoveredInfo.yearText ? ` (${hoveredInfo.yearText})` : ''}
                </div>
              </div>
            )}

            {/* Graduated Legend */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-[#051830] border-t border-cyan-400/20 text-[11px] text-cyan-100">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-slate-300">Shkala ({activeLayer.unit}):</span>
                {paletteColors.map((hex, i) => {
                  const lo = i === 0 ? minVal : thresholds[i - 1];
                  const hi = i === 4 ? maxVal : thresholds[i];
                  return (
                    <span key={hex} className="inline-flex items-center gap-1">
                      <span className="w-3.5 h-3.5 rounded-sm border border-white/20" style={{ backgroundColor: hex }} />
                      <span className="font-mono text-[10px]">
                        {maxVal > minVal ? `${formatValue(lo)}–${formatValue(hi)}` : tr.noData}
                      </span>
                    </span>
                  );
                })}
                <span className="inline-flex items-center gap-1 ml-2">
                  <span className="w-3.5 h-3.5 rounded-sm bg-[#1E293B] border border-white/20" />
                  <span>{tr.noData}</span>
                </span>
              </div>
              <span className="text-[10px] text-cyan-300/75">
                Davlat ustiga bosing → Taqqoslash ro‘yxatiga qo‘shish
              </span>
            </div>
          </div>

          {/* Historical Timeline (Observed Years Only!) */}
          {observedYears.length > 1 && (
            <div className="p-3.5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="flex items-center gap-2 text-xs font-bold shrink-0">
                <Clock className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
                <span>{tr.historicalTimeline} (kuzatilgan yillar):</span>
                <span className="px-2 py-0.5 rounded bg-cyan-600 text-white font-mono">
                  {activeYear}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={observedYears.length - 1}
                value={observedYears.indexOf(activeYear ?? observedYears[observedYears.length - 1])}
                onChange={(e) => setSelectedYear(observedYears[Number(e.target.value)])}
                className="flex-1 accent-cyan-600 cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-500 dark:text-slate-400 shrink-0 gap-2">
                <span>{observedYears[0]}</span>
                <span>—</span>
                <span>{observedYears[observedYears.length - 1]}</span>
              </div>
            </div>
          )}

          {/* Global Rankings & Regional Summary Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Global Rankings */}
            <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h4 className="font-display text-sm sm:text-base font-bold">{tr.globalRankings}</h4>
                <div className="flex items-center gap-1.5">
                  {([10, 25, 50, 999] as const).map((lim) => (
                    <button
                      key={lim}
                      type="button"
                      onClick={() => setRankingLimit(lim)}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        rankingLimit === lim
                          ? 'bg-cyan-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {lim === 999 ? 'Barchasi' : `Top ${lim}`}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSortDesc((v) => !v)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold bg-slate-100 dark:bg-slate-800 cursor-pointer"
                  >
                    <ArrowUpDown className="w-3 h-3" />
                    <span>{sortDesc ? 'Kamayish' : 'O‘sish'}</span>
                  </button>
                </div>
              </div>

              {rankedRows.length === 0 ? (
                <div className="py-8 text-center text-xs text-slate-500 dark:text-slate-400">
                  {tr.noData}
                </div>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {rankedRows.map((r, idx) => {
                    const inCompare = compareIso3s.includes(r.iso3);
                    return (
                      <div
                        key={r.iso3}
                        className="flex items-center justify-between gap-2 py-2 px-1 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="w-6 text-right font-mono text-slate-400 shrink-0">
                            {idx + 1}.
                          </span>
                          <FlagGraphic iso2={r.country.iso2} countryName={r.country.name} size="xs" />
                          <button
                            type="button"
                            onClick={() => onOpenCountryProfile(r.country)}
                            className="font-bold hover:text-cyan-500 truncate text-left cursor-pointer"
                          >
                            {r.country.name}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-cyan-700 dark:text-cyan-300">
                            {formatValue(r.valRec!.value)} {activeLayer.unit}
                          </span>
                          <span className="text-[10px] text-slate-400">({r.valRec!.year})</span>
                          <button
                            type="button"
                            onClick={() => toggleCompareIso3(r.iso3)}
                            title="Taqqoslashga qo‘shish"
                            className={`p-1 rounded-md border cursor-pointer ${
                              inCompare
                                ? 'bg-emerald-600 text-white border-emerald-500'
                                : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                            }`}
                          >
                            {inCompare ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Regional & Continental Bar Summary */}
            <div className="lg:col-span-5 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 p-4">
              <div className="flex items-center gap-2 mb-3">
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                <h4 className="font-display text-sm sm:text-base font-bold">
                  Materiklar bo‘yicha o‘rtacha ko‘rsatkich
                </h4>
              </div>
              <div className="space-y-3">
                {continentSummary.map(({ continent, count, avg }) => {
                  const pct = count > 0 ? Math.max(4, Math.min(100, (avg / maxContinentAvg) * 100)) : 0;
                  return (
                    <div key={continent.id}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold">{continent.name} ({count})</span>
                        <span className="font-mono font-bold">
                          {count > 0 ? `${formatValue(avg)} ${activeLayer.unit}` : tr.noData}
                        </span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: continent.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* COMPARE COUNTRIES Modal (2-5 countries) */}
      {showCompareModal && (
        <CompareCountriesModal
          compareIso3s={compareIso3s}
          onToggleIso3={toggleCompareIso3}
          countryValues={countryValues}
          wbResponse={wbResponse}
          activeLayer={activeLayer}
          formatValue={formatValue}
          noData={tr.noData}
          onClose={() => setShowCompareModal(false)}
        />
      )}
    </div>
  );
};

const ActionBtn: React.FC<{ onClick: () => void; icon: React.ReactNode; label: string }> = ({
  onClick,
  icon,
  label,
}) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer transition-colors"
  >
    {icon}
    <span className="hidden sm:inline">{label}</span>
  </button>
);

const CompareCountriesModal: React.FC<{
  compareIso3s: string[];
  onToggleIso3: (iso3: string) => void;
  countryValues: Record<string, { value: number; year: number }>;
  wbResponse: WorldBankIndicatorResponse | null;
  activeLayer: ThematicLayerDef;
  formatValue: (v: number) => string;
  noData: string;
  onClose: () => void;
}> = ({
  compareIso3s,
  onToggleIso3,
  countryValues,
  wbResponse,
  activeLayer,
  formatValue,
  noData,
  onClose,
}) => {
  const [addSearch, setAddSearch] = useState('');

  const items = compareIso3s
    .map((iso3) => {
      const country = ISO3_TO_COUNTRY[iso3];
      if (!country) return null;
      const valRec = countryValues[iso3] || null;
      const series: ObservedYearPoint[] = wbResponse?.countries[iso3] || [];
      return { iso3, country, valRec, series };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const baseline = items[0]?.valRec?.value ?? null;
  const maxVal = Math.max(1, ...items.map((x) => x.valRec?.value || 0));

  const candidates = addSearch.trim()
    ? COUNTRIES.filter((c) =>
        c.name.toLowerCase().includes(addSearch.trim().toLowerCase())
      ).slice(0, 6)
    : [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-slate-950/75 backdrop-blur-sm">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl bg-white dark:bg-[#071D38] border border-slate-200 dark:border-cyan-400/30 shadow-2xl overflow-hidden text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between px-5 py-4 bg-slate-50 dark:bg-[#0A2546] border-b border-slate-200 dark:border-cyan-400/20">
          <div>
            <h3 className="font-display text-lg font-bold">
              Davlatlarni Taqqoslash (2–5 davlat)
            </h3>
            <p className="text-xs text-slate-500 dark:text-cyan-200/75">
              {activeLayer.title} ({activeLayer.unit})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-200/70 dark:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Add country input */}
          <div className="relative">
            <input
              type="text"
              value={addSearch}
              onChange={(e) => setAddSearch(e.target.value)}
              placeholder="Taqqoslash uchun davlat qo‘shish (maks. 5 ta)..."
              className="w-full px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 text-sm outline-none"
            />
            {candidates.length > 0 && (
              <div className="mt-1 rounded-xl bg-white dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/30 divide-y divide-slate-100 dark:divide-slate-700">
                {candidates.map((c) => {
                  const iso3 = ISO2_TO_ISO3[c.iso2] || c.iso2.toUpperCase();
                  return (
                    <button
                      key={c.numericId}
                      type="button"
                      onClick={() => {
                        onToggleIso3(iso3);
                        setAddSearch('');
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold hover:bg-cyan-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <FlagGraphic iso2={c.iso2} countryName={c.name} size="xs" />
                        {c.name}
                      </span>
                      <span className="text-cyan-600 dark:text-cyan-300">+ Qo‘shish</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Comparison Table + Absolute & % Difference */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-cyan-400/20 text-slate-500 dark:text-cyan-300/80">
                  <th className="py-2 pr-3">Davlat</th>
                  <th className="py-2 pr-3">Qiymat</th>
                  <th className="py-2 pr-3">Yil</th>
                  <th className="py-2 pr-3">1-davlatga nisbatan farq</th>
                  <th className="py-2">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.map((item, idx) => {
                  const val = item.valRec?.value ?? null;
                  let diffText = 'Bazaviy (0%)';
                  if (idx > 0 && val !== null && baseline !== null && baseline !== 0) {
                    const absDiff = val - baseline;
                    const pctDiff = (absDiff / baseline) * 100;
                    diffText = `${absDiff >= 0 ? '+' : ''}${formatValue(absDiff)} (${pctDiff >= 0 ? '+' : ''}${pctDiff.toFixed(1)}%)`;
                  } else if (idx > 0) {
                    diffText = noData;
                  }
                  return (
                    <tr key={item.iso3}>
                      <td className="py-2.5 pr-3 font-bold flex items-center gap-2">
                        <FlagGraphic iso2={item.country.iso2} countryName={item.country.name} size="xs" />
                        <span>{item.country.name}</span>
                      </td>
                      <td className="py-2.5 pr-3 font-mono font-bold text-cyan-700 dark:text-cyan-300">
                        {val !== null ? `${formatValue(val)} ${activeLayer.unit}` : noData}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-slate-500">
                        {item.valRec?.year ?? '—'}
                      </td>
                      <td className="py-2.5 pr-3 font-mono text-xs">{diffText}</td>
                      <td className="py-2.5">
                        <button
                          type="button"
                          onClick={() => onToggleIso3(item.iso3)}
                          className="text-rose-500 hover:text-rose-400 font-bold text-xs cursor-pointer"
                        >
                          Olib tashlash
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Horizontal Bar Comparison Chart */}
          <div className="space-y-2.5 p-4 rounded-xl bg-slate-50 dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/20">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-cyan-300">
              Vizual taqqoslash diagrammasi
            </h4>
            {items.map((item) => {
              const val = item.valRec?.value ?? null;
              const widthPct = val !== null ? Math.max(4, Math.min(100, (val / maxVal) * 100)) : 0;
              return (
                <div key={`bar-${item.iso3}`}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{item.country.name}</span>
                    <span className="font-mono">
                      {val !== null ? `${formatValue(val)} ${activeLayer.unit}` : noData}
                    </span>
                  </div>
                  <div className="w-full h-3 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
