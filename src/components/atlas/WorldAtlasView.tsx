import React, { useMemo, useRef, useState } from 'react';
import {
  geoEqualEarth,
  geoGraticule10,
  geoMercator,
  geoNaturalEarth1,
  geoPath,
  GeoPermissibleObjects,
  GeoProjection,
} from 'd3-geo';
import { geoRobinson, geoWinkel3 } from 'd3-geo-projection';
import {
  Search,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  Minimize2,
  Compass,
  Layers,
  Grid,
  Tag,
  MapPin,
  Info,
  X,
  Anchor,
  ChevronRight,
} from 'lucide-react';
import { CONTINENTS, CONTINENT_MAP } from '../../data/continents';
import { COUNTRIES, COUNTRY_BY_NUMERIC_ID } from '../../data/countries';
import {
  DESERTS_PLAINS_PLATEAUS,
  MAJOR_CITIES,
  MOUNTAINS,
  OCEANS_AND_SEAS,
  RIVERS_AND_LAKES,
  VOLCANOES_AND_ZONES,
} from '../../data/geoFacts/physicalFeatures';
import { ContinentName, CountryData } from '../../types/game';
import {
  getFeatureContinent,
  getWorldAtlasFeatures,
  normalizeNumericId,
} from '../../utils/geography';
import { AppLanguage, t } from '../../i18n/translations';
import { FlagGraphic } from '../FlagGraphic';

export type ProjectionId = 'natural-earth' | 'equal-earth' | 'mercator' | 'robinson' | 'winkel3';
export type AtlasLayerId = 'political' | 'physical' | 'biomes' | 'cities';
export type SearchCategory =
  | 'all'
  | 'countries'
  | 'capitals'
  | 'cities'
  | 'rivers'
  | 'lakes'
  | 'mountains'
  | 'deserts'
  | 'oceans'
  | 'seas'
  | 'islands'
  | 'coordinates'
  | 'landmarks';

interface SearchEntry {
  id: string;
  category: Exclude<SearchCategory, 'all' | 'coordinates'>;
  categoryLabel: string;
  title: string;
  subtitle: string;
  coords: [number, number];
  country?: CountryData;
}

const MAJOR_ISLANDS: { id: string; name: string; country: string; coords: [number, number]; area: string }[] = [
  { id: 'isl-greenland', name: 'Grenlandiya', country: 'Daniya (avtonom)', coords: [-42.6, 71.7], area: '2 166 086 km²' },
  { id: 'isl-newguinea', name: 'Yangi Gvineya', country: 'Indoneziya / PNG', coords: [141.0, -5.0], area: '785 753 km²' },
  { id: 'isl-borneo', name: 'Borneo (Kalimantan)', country: 'Indoneziya / Malayziya / Bruney', coords: [114.5, 0.9], area: '748 168 km²' },
  { id: 'isl-madagascar', name: 'Madagaskar oroli', country: 'Madagaskar', coords: [46.8, -18.9], area: '587 041 km²' },
  { id: 'isl-sumatra', name: 'Sumatra', country: 'Indoneziya', coords: [101.4, -0.6], area: '473 481 km²' },
  { id: 'isl-honshu', name: 'Xonsyu oroli', country: 'Yaponiya', coords: [138.2, 36.2], area: '225 800 km²' },
  { id: 'isl-britain', name: 'Buyuk Britaniya oroli', country: 'Buyuk Britaniya', coords: [-2.0, 54.0], area: '209 331 km²' },
  { id: 'isl-iceland', name: 'Islandiya oroli', country: 'Islandiya', coords: [-19.0, 65.0], area: '103 000 km²' },
  { id: 'isl-cuba', name: 'Kuba arxipelagi', country: 'Kuba', coords: [-78.0, 21.5], area: '109 884 km²' },
  { id: 'isl-maldives', name: 'Maldiv arxipelagi', country: 'Maldiv orollari', coords: [73.5, 3.2], area: '1 192 marjon orol' },
  { id: 'isl-hawaii', name: 'Gavayi arxipelagi', country: 'AQSh', coords: [-155.5, 19.9], area: '28 311 km²' },
];

const PROJECTION_META: {
  id: ProjectionId;
  label: string;
  distortionNote: string;
}[] = [
  {
    id: 'natural-earth',
    label: 'Natural Earth',
    distortionNote: 'Burchak va maydon o‘rtasidagi zamonaviy muvozanatli kartografik kompromiss; dunyo atlaslari uchun qulay.',
  },
  {
    id: 'equal-earth',
    label: 'Equal Earth',
    distortionNote: 'Teng maydonli (equal-area) proyeksiya: materik va davlatlar maydoni nisbatlarini aniq saqlaydi.',
  },
  {
    id: 'mercator',
    label: 'Mercator',
    distortionNote: 'Konform (burchak saqlovchi) silindrik proyeksiya; dengiz navigatsiyasida qulay, ammo qutblar yaqinida maydonni kattalashtiradi.',
  },
  {
    id: 'robinson',
    label: 'Robinson',
    distortionNote: 'Psevdotsilindrik kompromiss proyeksiya; XX asr oxiridan boshlab maktab va ilmiy atlaslarda keng qo‘llanadi.',
  },
  {
    id: 'winkel3',
    label: 'Winkel Tripel',
    distortionNote: 'Maydon, yo‘nalish va masofa buzilishlarini birgalikda eng kam darajaga tushiruvchi proyeksiya.',
  },
];

interface WorldAtlasViewProps {
  lang: AppLanguage;
  onOpenCountryProfile: (country: CountryData) => void;
  onOpenContinentExplorer: (continent: ContinentName) => void;
}

const MAP_W = 1040;
const MAP_H = 540;

export const WorldAtlasView: React.FC<WorldAtlasViewProps> = ({
  lang,
  onOpenCountryProfile,
  onOpenContinentExplorer,
}) => {
  const tr = t(lang);
  const containerRef = useRef<HTMLDivElement>(null);

  const [projectionId, setProjectionId] = useState<ProjectionId>('natural-earth');
  const [layerId, setLayerId] = useState<AtlasLayerId>('political');
  const [showBorders, setShowBorders] = useState(true);
  const [showGraticule, setShowGraticule] = useState(true);
  const [showLabels, setShowLabels] = useState(false);
  const [showIslands, setShowIslands] = useState(true);
  const [showProjectionInfo, setShowProjectionInfo] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const draggingRef = useRef(false);
  const didDragRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });

  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState<SearchCategory>('all');
  const [hoveredCountry, setHoveredCountry] = useState<{
    country: CountryData | null;
    rawName: string;
    coords?: [number, number];
  } | null>(null);
  const [selectedCountry, setSelectedCountry] = useState<CountryData | null>(null);
  const [pinnedFeature, setPinnedFeature] = useState<{
    title: string;
    subtitle: string;
    coords: [number, number];
  } | null>(null);

  // Build unified 12-category search corpus
  const searchCatalog = useMemo<SearchEntry[]>(() => {
    const entries: SearchEntry[] = [];

    for (const c of COUNTRIES) {
      entries.push({
        id: `cnt-${c.numericId}`,
        category: 'countries',
        categoryLabel: 'Davlat',
        title: c.name,
        subtitle: `Poytaxt: ${c.capital} · ${CONTINENT_MAP[c.continent]?.name || c.continent}`,
        coords: c.coords,
        country: c,
      });
      entries.push({
        id: `cap-${c.numericId}`,
        category: 'capitals',
        categoryLabel: 'Poytaxt',
        title: c.capital,
        subtitle: `${c.name} poytaxti`,
        coords: c.coords,
        country: c,
      });
    }

    for (const city of MAJOR_CITIES) {
      entries.push({
        id: `city-${city.id}`,
        category: 'cities',
        categoryLabel: 'Shahar',
        title: city.name,
        subtitle: `${city.country} · ${city.metroPopMillions2024} mln aholi`,
        coords: city.coords,
      });
    }

    for (const w of RIVERS_AND_LAKES) {
      entries.push({
        id: `wat-${w.id}`,
        category: w.kind === 'daryo' ? 'rivers' : 'lakes',
        categoryLabel: w.kind === 'daryo' ? 'Daryo' : 'Ko‘l',
        title: w.name,
        subtitle: `${w.metricLabel} · ${w.countries}`,
        coords: w.coords,
      });
    }

    for (const m of MOUNTAINS) {
      entries.push({
        id: `mnt-${m.id}`,
        category: 'mountains',
        categoryLabel: 'Tog‘ cho‘qqisi',
        title: m.name,
        subtitle: `${m.elevationM.toLocaleString('en-US')} m · ${m.range} (${m.country})`,
        coords: m.coords,
      });
    }

    for (const d of DESERTS_PLAINS_PLATEAUS) {
      entries.push({
        id: `des-${d.id}`,
        category: 'deserts',
        categoryLabel: d.kind === 'cho‘l' ? 'Cho‘l' : d.kind === 'tekislik' ? 'Tekislik' : 'Yassitog‘lik',
        title: d.name,
        subtitle: `${d.areaOrElevLabel} · ${d.region}`,
        coords: d.coords,
      });
    }

    for (const o of OCEANS_AND_SEAS) {
      entries.push({
        id: `ocn-${o.id}`,
        category: o.kind === 'okean' ? 'oceans' : 'seas',
        categoryLabel: o.kind.charAt(0).toUpperCase() + o.kind.slice(1),
        title: o.name,
        subtitle: `${o.areaOrWidth}`,
        coords: o.coords,
      });
    }

    for (const isl of MAJOR_ISLANDS) {
      entries.push({
        id: isl.id,
        category: 'islands',
        categoryLabel: 'Orol / Arxipelag',
        title: isl.name,
        subtitle: `${isl.country} · ${isl.area}`,
        coords: isl.coords,
      });
    }

    for (const v of VOLCANOES_AND_ZONES) {
      entries.push({
        id: `lm-${v.id}`,
        category: 'landmarks',
        categoryLabel: v.kind === 'vulqon' ? 'Vulqon' : 'Seysmik kamar',
        title: v.name,
        subtitle: v.location,
        coords: v.coords,
      });
    }

    return entries;
  }, []);

  // Coordinate parser helper (supports "41.3, 69.2" or "41.3N 69.2E")
  const parsedCoords = useMemo<[number, number] | null>(() => {
    const q = searchQuery.trim();
    const match = q.match(/^(-?\d+(?:\.\d+)?)\s*([NSns])?[,\s]+(-?\d+(?:\.\d+)?)\s*([EWew])?$/);
    if (!match) return null;
    let lat = parseFloat(match[1]);
    const latHem = match[2]?.toUpperCase();
    let lon = parseFloat(match[3]);
    const lonHem = match[4]?.toUpperCase();
    if (latHem === 'S') lat = -Math.abs(lat);
    if (lonHem === 'W') lon = -Math.abs(lon);
    if (Math.abs(lat) > 90 || Math.abs(lon) > 180) return null;
    return [lon, lat];
  }, [searchQuery]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q && searchCategory === 'all') return [];
    return searchCatalog
      .filter((item) => {
        if (searchCategory !== 'all' && searchCategory !== 'coordinates' && item.category !== searchCategory) {
          return false;
        }
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q)
        );
      })
      .slice(0, 14);
  }, [searchCatalog, searchQuery, searchCategory]);

  // Compute projection + SVG paths
  const { projection, paths, spherePath, graticulePath } = useMemo(() => {
    let proj: GeoProjection;
    switch (projectionId) {
      case 'equal-earth':
        proj = geoEqualEarth();
        break;
      case 'mercator':
        proj = geoMercator();
        break;
      case 'robinson':
        proj = geoRobinson();
        break;
      case 'winkel3':
        proj = geoWinkel3();
        break;
      default:
        proj = geoNaturalEarth1();
        break;
    }

    if (projectionId === 'mercator') {
      proj.fitExtent(
        [
          [20, 20],
          [MAP_W - 20, MAP_H - 20],
        ],
        {
          type: 'Polygon',
          coordinates: [
            [
              [-179, -78],
              [179, -78],
              [179, 82],
              [-179, 82],
              [-179, -78],
            ],
          ],
        } as unknown as GeoPermissibleObjects
      );
    } else {
      proj.fitExtent(
        [
          [16, 16],
          [MAP_W - 16, MAP_H - 16],
        ],
        { type: 'Sphere' }
      );
    }

    const pathGen = geoPath(proj);
    const features = getWorldAtlasFeatures();

    const computedPaths = features.map((feat, idx) => {
      const numId = normalizeNumericId(feat.id);
      const continent = getFeatureContinent(feat);
      const knownCountry = numId ? COUNTRY_BY_NUMERIC_ID[numId] || null : null;
      let fill = continent ? CONTINENT_MAP[continent].color : '#10B981';

      if (layerId === 'physical') {
        fill =
          continent === 'Antarctica'
            ? '#E2E8F0'
            : continent === 'Africa' || continent === 'Australia and Oceania'
              ? '#D97706'
              : '#15803D';
      } else if (layerId === 'biomes' && knownCountry) {
        const lat = Math.abs(knownCountry.coords[1]);
        fill =
          lat < 15
            ? '#059669' // Equatorial tropical forest
            : lat < 30
              ? '#CA8A04' // Savanna / arid desert belt
              : lat < 55
                ? '#16A34A' // Temperate / steppe
                : '#64748B'; // Boreal / tundra
      }

      return {
        key: `${numId || 'unk'}-${idx}`,
        numId,
        rawName: feat.properties?.name || 'Hudud',
        knownCountry,
        centroid: pathGen.centroid(feat),
        d: pathGen(feat) || '',
        fill,
      };
    });

    return {
      projection: proj,
      paths: computedPaths,
      spherePath: pathGen({ type: 'Sphere' }) || '',
      graticulePath: pathGen(geoGraticule10()) || '',
    };
  }, [projectionId, layerId]);

  const focusMapOnCoords = (coords: [number, number], targetZoom = 2.6) => {
    const xy = projection(coords);
    if (!xy) return;
    setZoom(targetZoom);
    setPan({
      x: (MAP_W / 2 - xy[0]) * targetZoom * 0.72,
      y: (MAP_H / 2 - xy[1]) * targetZoom * 0.72,
    });
  };

  const handleToggleFullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      setIsFullscreen((v) => !v);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.28 : -0.28;
    setZoom((z) => Math.min(7, Math.max(1, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    didDragRef.current = false;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPointerRef.current.x;
    const dy = e.clientY - lastPointerRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) didDragRef.current = true;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    setPan((p) => ({
      x: Math.max(-900, Math.min(900, p.x + dx)),
      y: Math.max(-520, Math.min(520, p.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const activeProjectionMeta =
    PROJECTION_META.find((p) => p.id === projectionId) || PROJECTION_META[0];

  const categoryButtons: { id: SearchCategory; label: string }[] = [
    { id: 'all', label: 'Barchasi' },
    { id: 'countries', label: 'Davlatlar' },
    { id: 'capitals', label: 'Poytaxtlar' },
    { id: 'cities', label: 'Shaharlar' },
    { id: 'rivers', label: 'Daryolar' },
    { id: 'lakes', label: 'Ko‘llar' },
    { id: 'mountains', label: 'Tog‘lar' },
    { id: 'deserts', label: 'Cho‘llar' },
    { id: 'oceans', label: 'Okeanlar' },
    { id: 'seas', label: 'Dengiz/Bo‘g‘oz' },
    { id: 'islands', label: 'Orollar' },
    { id: 'landmarks', label: 'Tabiat/Vulqon' },
    { id: 'coordinates', label: 'Koordinata' },
  ];

  const pinnedXY = pinnedFeature ? projection(pinnedFeature.coords) : null;

  return (
    <div className="space-y-4">
      {/* Search & Continent Explorer Bar */}
      <div className="p-4 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25 shadow-sm space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold">{tr.atlasTitle}</h2>
            <p className="text-xs text-slate-600 dark:text-cyan-200/75">{tr.atlasSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenContinentExplorer('Asia')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{tr.continentsExplorer}</span>
          </button>
        </div>

        {/* 12-Category Global Search Input */}
        <div className="relative">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-[#061830] border border-slate-200 dark:border-cyan-400/25 focus-within:border-cyan-500">
            <Search className="w-4 h-4 text-slate-500 dark:text-cyan-300 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr.searchPlaceholder}
              className="w-full bg-transparent text-sm outline-none text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Search Category Filter Row */}
          <div className="mt-2 flex items-center gap-1.5 overflow-x-auto pb-1">
            {categoryButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setSearchCategory(btn.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  searchCategory === btn.id
                    ? 'bg-cyan-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>

          {/* Search Results Dropdown */}
          {(parsedCoords || searchResults.length > 0) && (
            <div className="mt-2 max-h-60 overflow-y-auto rounded-xl bg-white dark:bg-[#0A2546] border border-slate-200 dark:border-cyan-400/30 shadow-xl divide-y divide-slate-100 dark:divide-slate-700/60">
              {parsedCoords && (
                <button
                  type="button"
                  onClick={() => {
                    setPinnedFeature({
                      title: 'Koordinata nuqtasi',
                      subtitle: `${parsedCoords[1].toFixed(2)}° lat, ${parsedCoords[0].toFixed(2)}° lon`,
                      coords: parsedCoords,
                    });
                    focusMapOnCoords(parsedCoords, 3.0);
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-left hover:bg-cyan-50 dark:hover:bg-cyan-900/30 cursor-pointer"
                >
                  <div>
                    <div className="text-sm font-bold text-cyan-700 dark:text-cyan-300">
                      Koordinataga o‘tish: {parsedCoords[1].toFixed(2)}°, {parsedCoords[0].toFixed(2)}°
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Xaritada nuqtani belgilash va markazlashtirish
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-cyan-500" />
                </button>
              )}

              {searchResults.map((res) => (
                <button
                  key={res.id}
                  type="button"
                  onClick={() => {
                    if (res.country) {
                      setSelectedCountry(res.country);
                      focusMapOnCoords(res.coords, 2.6);
                    } else {
                      setPinnedFeature({
                        title: res.title,
                        subtitle: `${res.categoryLabel} · ${res.subtitle}`,
                        coords: res.coords,
                      });
                      focusMapOnCoords(res.coords, 2.8);
                    }
                    setSearchQuery('');
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2 text-left hover:bg-cyan-50 dark:hover:bg-cyan-900/30 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    {res.country ? (
                      <FlagGraphic iso2={res.country.iso2} countryName={res.country.name} size="xs" />
                    ) : (
                      <MapPin className="w-4 h-4 text-cyan-500 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{res.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {res.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-cyan-200 shrink-0">
                    {res.categoryLabel}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Projections & Map Layers Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/25">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-cyan-300/80 mr-1">
            {tr.projectionsLabel}:
          </span>
          {PROJECTION_META.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProjectionId(p.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                projectionId === p.id
                  ? 'bg-cyan-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowProjectionInfo((v) => !v)}
            className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold text-amber-600 dark:text-amber-300 hover:bg-amber-500/10 cursor-pointer"
            title="Proyeksiya buzilish izohi"
          >
            <Info className="w-3.5 h-3.5" />
            <span>Izoh</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-slate-400" />
          {(
            [
              ['political', 'Siyosiy'],
              ['physical', 'Fizik'],
              ['biomes', 'Biomlar'],
              ['cities', 'Shaharlar'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setLayerId(id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                layerId === id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {showProjectionInfo && (
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-[#0B2A4D] border border-amber-300 dark:border-amber-400/35 text-xs sm:text-sm flex items-start justify-between gap-3">
          <div>
            <strong className="font-bold text-amber-800 dark:text-amber-300">
              {activeProjectionMeta.label}:
            </strong>{' '}
            {activeProjectionMeta.distortionNote}
          </div>
          <button
            type="button"
            onClick={() => setShowProjectionInfo(false)}
            className="p-1 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Interactive Atlas Viewport */}
      <div
        ref={containerRef}
        className={`relative w-full ${
          isFullscreen ? 'fixed inset-0 z-50 h-screen' : 'h-[440px] sm:h-[580px] rounded-2xl'
        } overflow-hidden bg-[#061F3E] border border-cyan-400/25 shadow-2xl select-none`}
      >
        {/* Top-left Map Feature Toggles */}
        <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-1.5 bg-[#08223F]/90 border border-cyan-400/30 rounded-xl p-1.5 backdrop-blur-sm">
          <MapFlagBtn
            active={showBorders}
            onClick={() => setShowBorders((v) => !v)}
            label="Chegaralar"
          />
          <MapFlagBtn
            active={showGraticule}
            onClick={() => setShowGraticule((v) => !v)}
            icon={<Grid className="w-3.5 h-3.5" />}
            label="To‘r"
          />
          <MapFlagBtn
            active={showLabels}
            onClick={() => setShowLabels((v) => !v)}
            icon={<Tag className="w-3.5 h-3.5" />}
            label="Yorliqlar"
          />
          <MapFlagBtn
            active={showIslands}
            onClick={() => setShowIslands((v) => !v)}
            icon={<Anchor className="w-3.5 h-3.5" />}
            label="Orollar"
          />
        </div>

        {/* Top-right Zoom / Fullscreen / Reset */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1 bg-[#08223F]/90 border border-cyan-400/30 rounded-xl p-1 backdrop-blur-sm">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(7, Number((z + 0.5).toFixed(2))))}
            aria-label="Kattalashtirish"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
            aria-label="Kichraytirish"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label="To‘liq ekran"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPan({ x: 0, y: 0 });
              setPinnedFeature(null);
            }}
            aria-label="Tiklash"
            className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive SVG */}
        <svg
          viewBox={`0 0 ${MAP_W} ${MAP_H}`}
          className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
          onWheel={handleWheel}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          <defs>
            <radialGradient id="atlasOceanGrad" cx="45%" cy="40%" r="65%">
              <stop offset="0%" stopColor="#0E7490" />
              <stop offset="55%" stopColor="#074373" />
              <stop offset="100%" stopColor="#051D3B" />
            </radialGradient>
          </defs>

          <g
            style={{
              transform: `translate(${MAP_W / 2 + pan.x}px, ${MAP_H / 2 + pan.y}px) scale(${zoom}) translate(${-MAP_W / 2}px, ${-MAP_H / 2}px)`,
              transition: draggingRef.current ? 'none' : 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            <path d={spherePath} fill="url(#atlasOceanGrad)" stroke="#38BDF8" strokeOpacity={0.35} strokeWidth={1.2} />
            {showGraticule && (
              <path d={graticulePath} fill="none" stroke="#7DD3FC" strokeOpacity={0.16} strokeWidth={0.55 / Math.sqrt(zoom)} />
            )}

            {/* Countries */}
            {paths.map((item) => {
              const isSelected = selectedCountry && item.numId === selectedCountry.numericId;
              const isHovered = hoveredCountry?.rawName === item.rawName;
              return (
                <path
                  key={item.key}
                  d={item.d}
                  fill={isSelected ? '#FBBF24' : isHovered ? '#38BDF8' : item.fill}
                  fillOpacity={isSelected ? 0.96 : isHovered ? 0.95 : 0.86}
                  stroke={showBorders ? (isSelected ? '#FEF3C7' : '#08223F') : 'none'}
                  strokeWidth={(isSelected ? 1.5 : 0.6) / Math.sqrt(zoom)}
                  className="cursor-pointer transition-colors duration-100"
                  onMouseEnter={() => {
                    setHoveredCountry({
                      country: item.knownCountry,
                      rawName: item.knownCountry?.name || item.rawName,
                      coords: item.knownCountry?.coords,
                    });
                  }}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (didDragRef.current) return;
                    if (item.knownCountry) {
                      setSelectedCountry(item.knownCountry);
                    }
                  }}
                />
              );
            })}

            {/* Country Labels */}
            {showLabels &&
              paths.map((item) => {
                if (!item.knownCountry) return null;
                if (zoom < 1.8 && item.knownCountry.tier > 1) return null;
                const [cx, cy] = item.centroid;
                if (!Number.isFinite(cx) || !Number.isFinite(cy)) return null;
                return (
                  <text
                    key={`lbl-${item.key}`}
                    x={cx}
                    y={cy}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    stroke="#04152B"
                    strokeWidth={1.5 / zoom}
                    paintOrder="stroke"
                    fontSize={7.5 / Math.sqrt(zoom)}
                    fontWeight={700}
                    className="pointer-events-none"
                  >
                    {item.knownCountry.name}
                  </text>
                );
              })}

            {/* Physical Landmarks & Cities overlays */}
            {layerId === 'physical' &&
              MOUNTAINS.slice(0, 14).map((m) => {
                const xy = projection(m.coords);
                if (!xy) return null;
                return (
                  <g
                    key={`pm-${m.id}`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPinnedFeature({
                        title: m.name,
                        subtitle: `${m.elevationM.toLocaleString('en-US')} m · ${m.range}`,
                        coords: m.coords,
                      });
                    }}
                  >
                    <polygon
                      points={`${xy[0]},${xy[1] - 6 / Math.sqrt(zoom)} ${xy[0] - 5 / Math.sqrt(zoom)},${xy[1] + 4 / Math.sqrt(zoom)} ${xy[0] + 5 / Math.sqrt(zoom)},${xy[1] + 4 / Math.sqrt(zoom)}`}
                      fill="#F59E0B"
                      stroke="#451A03"
                      strokeWidth={1 / Math.sqrt(zoom)}
                    />
                  </g>
                );
              })}

            {layerId === 'cities' &&
              MAJOR_CITIES.map((city) => {
                const xy = projection(city.coords);
                if (!xy) return null;
                return (
                  <g
                    key={`pc-${city.id}`}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPinnedFeature({
                        title: city.name,
                        subtitle: `${city.country} · ${city.metroPopMillions2024} mln (BMT 2024)`,
                        coords: city.coords,
                      });
                    }}
                  >
                    <circle
                      cx={xy[0]}
                      cy={xy[1]}
                      r={4.2 / Math.sqrt(zoom)}
                      fill="#FBBF24"
                      stroke="#08223F"
                      strokeWidth={1.2 / Math.sqrt(zoom)}
                    />
                  </g>
                );
              })}

            {/* Island & Archipelago markers */}
            {showIslands &&
              MAJOR_ISLANDS.map((isl) => {
                const xy = projection(isl.coords);
                if (!xy) return null;
                return (
                  <circle
                    key={isl.id}
                    cx={xy[0]}
                    cy={xy[1]}
                    r={3.2 / Math.sqrt(zoom)}
                    fill="#38BDF8"
                    stroke="#061F3E"
                    strokeWidth={1 / Math.sqrt(zoom)}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPinnedFeature({
                        title: isl.name,
                        subtitle: `Orol / Arxipelag · ${isl.country} (${isl.area})`,
                        coords: isl.coords,
                      });
                    }}
                  />
                );
              })}

            {/* Pinned search/feature beacon */}
            {pinnedXY && (
              <g className="pointer-events-none">
                <circle
                  cx={pinnedXY[0]}
                  cy={pinnedXY[1]}
                  r={12 / Math.sqrt(zoom)}
                  fill="rgba(251, 191, 36, 0.25)"
                  stroke="#FBBF24"
                  strokeWidth={2 / Math.sqrt(zoom)}
                />
                <circle cx={pinnedXY[0]} cy={pinnedXY[1]} r={3.8 / Math.sqrt(zoom)} fill="#FFFFFF" />
              </g>
            )}
          </g>
        </svg>

        {/* Desktop Hover Tooltip */}
        {hoveredCountry && !selectedCountry && (
          <div className="pointer-events-none hidden sm:flex items-center gap-2.5 absolute bottom-3 left-3 z-20 px-3.5 py-2 rounded-xl bg-[#08223F]/95 border border-cyan-400/35 text-xs text-white shadow-xl">
            {hoveredCountry.country && (
              <FlagGraphic iso2={hoveredCountry.country.iso2} countryName={hoveredCountry.rawName} size="xs" />
            )}
            <div>
              <div className="font-bold">{hoveredCountry.rawName}</div>
              {hoveredCountry.country && (
                <div className="text-[11px] text-cyan-200/80">
                  Poytaxt: {hoveredCountry.country.capital}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Selected Country / Feature Card (Mobile bottom sheet + Desktop side corner) */}
        {(selectedCountry || pinnedFeature) && (
          <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-80 z-30 rounded-2xl bg-[#08223F]/95 border border-amber-400/45 p-3.5 text-white shadow-2xl backdrop-blur-md">
            <div className="flex items-start justify-between gap-2">
              {selectedCountry ? (
                <div className="flex items-center gap-3 min-w-0">
                  <FlagGraphic iso2={selectedCountry.iso2} countryName={selectedCountry.name} size="sm" />
                  <div className="min-w-0">
                    <div className="font-display font-bold text-base truncate">{selectedCountry.name}</div>
                    <div className="text-xs text-cyan-200/80">Poytaxt: {selectedCountry.capital}</div>
                  </div>
                </div>
              ) : (
                <div className="min-w-0">
                  <div className="font-display font-bold text-base truncate">{pinnedFeature?.title}</div>
                  <div className="text-xs text-cyan-200/80">{pinnedFeature?.subtitle}</div>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedCountry(null);
                  setPinnedFeature(null);
                }}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-300 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {selectedCountry && (
              <button
                type="button"
                onClick={() => onOpenCountryProfile(selectedCountry)}
                className="mt-3 w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
                <span>8 bo‘limli davlat profilini ochish</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Quick Continent Buttons Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {CONTINENTS.map((cont) => (
          <button
            key={cont.id}
            type="button"
            onClick={() => onOpenContinentExplorer(cont.id)}
            className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#08203D] border border-slate-200 dark:border-cyan-400/20 hover:border-cyan-500 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer"
          >
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: cont.color }} />
            <span>{cont.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const MapFlagBtn: React.FC<{
  active: boolean;
  onClick: () => void;
  label: string;
  icon?: React.ReactNode;
}> = ({ active, onClick, label, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
      active
        ? 'bg-cyan-500 text-slate-950'
        : 'text-cyan-100/80 hover:bg-cyan-500/20'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);
