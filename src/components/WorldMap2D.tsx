import React, { useMemo, useRef, useState } from 'react';
import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { CONTINENT_MAP } from '../data/continents';
import { COUNTRY_BY_NUMERIC_ID } from '../data/countries';
import { CountryData } from '../types/game';
import {
  getFeatureContinent,
  getWorldAtlasFeatures,
  normalizeNumericId,
} from '../utils/geography';

export interface MapHotspotItem {
  id: string;
  label: string;
  coords: [number, number];
}

export interface MapDragDropSlot {
  id: string;
  letter: string;
  label: string;
  coords: [number, number];
}

interface WorldMap2DProps {
  targetCountry?: CountryData;
  selectedCountryId?: string | null;
  selectionStatus?: 'idle' | 'correct' | 'incorrect';
  hintActive?: boolean;
  onSelectCountry?: (country: CountryData | null, rawName?: string) => void;
  // Feature hotspot mode (for cat 6-20 map-select)
  hotspotPool?: MapHotspotItem[];
  targetHotspotCoords?: [number, number];
  selectedHotspotId?: string | null;
  correctHotspotLabel?: string | null;
  onSelectHotspot?: (item: MapHotspotItem) => void;
  // Drag-and-drop map target slots (for drag-drop-map)
  dragDropTargets?: MapDragDropSlot[];
  dragDropAssignments?: Record<string, string>;
  dragDropRevealed?: boolean;
  onDropLabelOnSlot?: (slotId: string, draggedLabel?: string) => void;
  hintFocusCoords?: [number, number];
}

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 520;

export const WorldMap2D: React.FC<WorldMap2DProps> = ({
  targetCountry,
  selectedCountryId = null,
  selectionStatus = 'idle',
  hintActive = false,
  onSelectCountry,
  hotspotPool,
  targetHotspotCoords,
  selectedHotspotId = null,
  correctHotspotLabel = null,
  onSelectHotspot,
  dragDropTargets,
  dragDropAssignments,
  dragDropRevealed = false,
  onDropLabelOnSlot,
  hintFocusCoords,
}) => {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoveredName, setHoveredName] = useState<string | null>(null);
  const [dragOverSlotId, setDragOverSlotId] = useState<string | null>(null);
  const draggingRef = useRef(false);
  const didDragRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });

  const {
    proj,
    paths,
    spherePath,
    graticulePath,
    hintPoint,
    targetPoint,
  } = useMemo(() => {
    const projection = geoNaturalEarth1().fitExtent(
      [
        [18, 18],
        [MAP_WIDTH - 18, MAP_HEIGHT - 18],
      ],
      { type: 'Sphere' }
    );
    const pathGen = geoPath(projection);
    const features = getWorldAtlasFeatures();

    const computedPaths = features.map((feat, index) => {
      const numId = normalizeNumericId(feat.id);
      const continent = getFeatureContinent(feat);
      const baseColor = continent ? CONTINENT_MAP[continent].color : '#10B981';
      return {
        key: `${numId || 'unk'}-${index}`,
        numId,
        rawName: feat.properties?.name || 'Hudud',
        d: pathGen(feat) || '',
        baseColor,
      };
    });

    const sphereD = pathGen({ type: 'Sphere' }) || '';
    const gratD = pathGen(geoGraticule10()) || '';
    const focusCoords =
      hintFocusCoords || targetCountry?.coords || targetHotspotCoords || [0, 15];
    const hPt = projection(focusCoords) || [MAP_WIDTH / 2, MAP_HEIGHT / 2];
    const tPt =
      projection(targetCountry?.coords || targetHotspotCoords || [0, 15]) || [
        MAP_WIDTH / 2,
        MAP_HEIGHT / 2,
      ];

    return {
      proj: projection,
      paths: computedPaths,
      spherePath: sphereD,
      graticulePath: gratD,
      hintPoint: hPt,
      targetPoint: tPt,
    };
  }, [targetCountry, targetHotspotCoords, hintFocusCoords]);

  const projectedHotspots = useMemo(() => {
    if (!hotspotPool) return [];
    return hotspotPool.map((item) => ({
      item,
      xy: proj(item.coords) || [MAP_WIDTH / 2, MAP_HEIGHT / 2],
    }));
  }, [hotspotPool, proj]);

  const projectedSlots = useMemo(() => {
    if (!dragDropTargets) return [];
    return dragDropTargets.map((slot) => ({
      slot,
      xy: proj(slot.coords) || [MAP_WIDTH / 2, MAP_HEIGHT / 2],
    }));
  }, [dragDropTargets, proj]);

  // Smooth zoom-in when hint is activated
  const effectiveZoom = hintActive && zoom < 1.85 ? 1.85 : zoom;
  const effectivePan = useMemo(() => {
    if (hintActive && zoom < 1.85) {
      const cx = MAP_WIDTH / 2;
      const cy = MAP_HEIGHT / 2;
      return {
        x: (cx - hintPoint[0]) * 1.35,
        y: (cy - hintPoint[1]) * 1.35,
      };
    }
    return pan;
  }, [hintActive, zoom, pan, hintPoint]);

  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.25 : -0.25;
    setZoom((z) => Math.min(5, Math.max(1, Number((z + delta).toFixed(2)))));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    didDragRef.current = false;
    lastPosRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastPosRef.current.x;
    const dy = e.clientY - lastPosRef.current.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      didDragRef.current = true;
    }
    lastPosRef.current = { x: e.clientX, y: e.clientY };
    setPan((prev) => ({
      x: Math.max(-420, Math.min(420, prev.x + dx)),
      y: Math.max(-240, Math.min(240, prev.y + dy)),
    }));
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const isCountrySelectMode = Boolean(onSelectCountry && !hotspotPool && !dragDropTargets);

  return (
    <div className="relative w-full h-full min-h-[320px] rounded-2xl overflow-hidden bg-[#061F3E] border border-cyan-400/25 shadow-2xl select-none">
      {/* Subtle 3D ocean vignette */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(14, 165, 233, 0.16) 0%, rgba(6, 24, 46, 0.85) 85%)',
        }}
      />

      {/* Map Toolbar Controls */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-[#08223F]/95 border border-cyan-400/30 rounded-xl p-1 shadow-lg">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(5, Number((z + 0.5).toFixed(2))))}
          aria-label="Xaritani kattalashtirish"
          className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))))}
          aria-label="Xaritani kichraytirish"
          className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Xarita ko‘rinishini tiklash"
          className="p-2 rounded-lg text-cyan-100 hover:bg-cyan-500/20 hover:text-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Hover hint tooltip */}
      {hoveredName && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-20 rounded-lg bg-[#08223F]/95 border border-cyan-400/35 px-3 py-1.5 text-xs font-medium text-cyan-100 shadow-lg">
          {hotspotPool ? 'Nuqtani tanlash uchun bosing' : 'Hududni tanlash uchun bosing'}
        </div>
      )}

      {/* Interactive SVG Map */}
      <svg
        viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <defs>
          <radialGradient id="oceanSphereGrad" cx="45%" cy="40%" r="65%">
            <stop offset="0%" stopColor="#0E7490" />
            <stop offset="55%" stopColor="#074373" />
            <stop offset="100%" stopColor="#051D3B" />
          </radialGradient>
          <filter id="countryGlowGreen" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#10B981" floodOpacity="0.95" />
          </filter>
          <filter id="countryGlowRed" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="0" stdDeviation="4" floodColor="#EF4444" floodOpacity="0.95" />
          </filter>
        </defs>

        <g
          style={{
            transform: `translate(${MAP_WIDTH / 2 + effectivePan.x}px, ${MAP_HEIGHT / 2 + effectivePan.y}px) scale(${effectiveZoom}) translate(${-MAP_WIDTH / 2}px, ${-MAP_HEIGHT / 2}px)`,
            transition: draggingRef.current ? 'none' : 'transform 260ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Ocean Sphere */}
          <path d={spherePath} fill="url(#oceanSphereGrad)" stroke="#38BDF8" strokeOpacity="0.35" strokeWidth={1.2} />

          {/* Graticules */}
          <path d={graticulePath} fill="none" stroke="#7DD3FC" strokeOpacity="0.14" strokeWidth={0.55} />

          {/* Country Polygons */}
          {paths.map((item) => {
            const isSelected = selectedCountryId === item.numId && item.numId !== '';
            const isTargetCorrect =
              Boolean(targetCountry) &&
              selectionStatus === 'correct' &&
              item.numId === targetCountry?.numericId;
            const isHovered = isCountrySelectMode && hoveredId === item.key;

            let fill = item.baseColor;
            let fillOpacity = isCountrySelectMode ? 0.88 : 0.72;
            let stroke = '#08223F';
            let strokeWidth = 0.65 / Math.sqrt(effectiveZoom);
            let filter: string | undefined = undefined;

            if (isTargetCorrect || (isSelected && selectionStatus === 'correct')) {
              fill = '#10B981';
              fillOpacity = 1;
              stroke = '#D1FAE5';
              strokeWidth = 1.6 / Math.sqrt(effectiveZoom);
              filter = 'url(#countryGlowGreen)';
            } else if (isSelected && selectionStatus === 'incorrect') {
              fill = '#EF4444';
              fillOpacity = 1;
              stroke = '#FEE2E2';
              strokeWidth = 1.6 / Math.sqrt(effectiveZoom);
              filter = 'url(#countryGlowRed)';
            } else if (isHovered) {
              fill = '#38BDF8';
              fillOpacity = 1;
              stroke = '#F8FAFC';
              strokeWidth = 1.2 / Math.sqrt(effectiveZoom);
            }

            return (
              <path
                key={item.key}
                d={item.d}
                fill={fill}
                fillOpacity={fillOpacity}
                stroke={stroke}
                strokeWidth={strokeWidth}
                filter={filter}
                className={`transition-colors duration-150 ${isCountrySelectMode ? 'cursor-pointer' : ''}`}
                onMouseEnter={() => {
                  if (!isCountrySelectMode) return;
                  setHoveredId(item.key);
                  setHoveredName(item.rawName);
                }}
                onMouseLeave={() => {
                  if (!isCountrySelectMode) return;
                  setHoveredId(null);
                  setHoveredName(null);
                }}
                onClick={(e) => {
                  if (!onSelectCountry || !isCountrySelectMode) return;
                  e.stopPropagation();
                  if (didDragRef.current) return;
                  const known = item.numId ? COUNTRY_BY_NUMERIC_ID[item.numId] || null : null;
                  onSelectCountry(known, item.rawName);
                }}
              />
            );
          })}

          {/* Hint region compass beacon */}
          {hintActive && selectionStatus !== 'correct' && (
            <g className="pointer-events-none">
              <circle
                cx={hintPoint[0]}
                cy={hintPoint[1]}
                r={36 / Math.sqrt(effectiveZoom)}
                fill="rgba(251, 191, 36, 0.14)"
                stroke="#FBBF24"
                strokeWidth={1.8 / Math.sqrt(effectiveZoom)}
                strokeDasharray="4 3"
              />
            </g>
          )}

          {/* Target marker beacon when answered correctly in country mode */}
          {selectionStatus === 'correct' && targetCountry && (
            <g className="pointer-events-none">
              <circle
                cx={targetPoint[0]}
                cy={targetPoint[1]}
                r={12 / Math.sqrt(effectiveZoom)}
                fill="rgba(16, 185, 129, 0.3)"
                stroke="#6EE7B7"
                strokeWidth={2 / Math.sqrt(effectiveZoom)}
              />
              <circle
                cx={targetPoint[0]}
                cy={targetPoint[1]}
                r={3.5 / Math.sqrt(effectiveZoom)}
                fill="#FFFFFF"
              />
            </g>
          )}

          {/* Feature Hotspot Pins (map-select mode for mountains/rivers/cities/etc.) */}
          {projectedHotspots.map(({ item, xy }) => {
            const isSelected = selectedHotspotId === item.id;
            const isCorrectItem =
              Boolean(correctHotspotLabel) &&
              selectionStatus !== 'idle' &&
              item.label === correctHotspotLabel;
            const isWrongSelected =
              isSelected && selectionStatus === 'incorrect' && !isCorrectItem;

            const scaleInv = 1 / Math.sqrt(effectiveZoom);
            let pinFill = '#38BDF8';
            let pinStroke = '#061F3E';
            let radius = 7.5 * scaleInv;

            if (isCorrectItem) {
              pinFill = '#10B981';
              pinStroke = '#D1FAE5';
              radius = 10.5 * scaleInv;
            } else if (isWrongSelected) {
              pinFill = '#EF4444';
              pinStroke = '#FEE2E2';
              radius = 9.5 * scaleInv;
            } else if (isSelected) {
              pinFill = '#FBBF24';
              pinStroke = '#FEF3C7';
              radius = 9.5 * scaleInv;
            }

            return (
              <g
                key={item.id}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredName(item.label)}
                onMouseLeave={() => setHoveredName(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  if (didDragRef.current) return;
                  onSelectHotspot?.(item);
                }}
              >
                <circle
                  cx={xy[0]}
                  cy={xy[1]}
                  r={15 * scaleInv}
                  fill="transparent"
                />
                {(isCorrectItem || isWrongSelected) && (
                  <circle
                    cx={xy[0]}
                    cy={xy[1]}
                    r={16 * scaleInv}
                    fill={isCorrectItem ? 'rgba(16, 185, 129, 0.25)' : 'rgba(239, 68, 68, 0.25)'}
                    stroke={isCorrectItem ? '#34D399' : '#F87171'}
                    strokeWidth={1.6 * scaleInv}
                  />
                )}
                <circle
                  cx={xy[0]}
                  cy={xy[1]}
                  r={radius}
                  fill={pinFill}
                  stroke={pinStroke}
                  strokeWidth={2 * scaleInv}
                />
                {isCorrectItem && (
                  <g transform={`translate(${xy[0]}, ${xy[1] - 15 * scaleInv})`}>
                    <rect
                      x={-58 * scaleInv}
                      y={-15 * scaleInv}
                      width={116 * scaleInv}
                      height={16 * scaleInv}
                      rx={4 * scaleInv}
                      fill="#062E26"
                      stroke="#10B981"
                      strokeWidth={1 * scaleInv}
                    />
                    <text
                      textAnchor="middle"
                      y={-3.5 * scaleInv}
                      fill="#D1FAE5"
                      fontSize={9.5 * scaleInv}
                      fontWeight={700}
                    >
                      {item.label.length > 20 ? `${item.label.slice(0, 18)}…` : item.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}

          {/* Drag-and-Drop Target Slots (pins A, B, C, D) */}
          {projectedSlots.map(({ slot, xy }) => {
            const scaleInv = 1 / Math.sqrt(effectiveZoom);
            const assignedLabel = dragDropAssignments?.[slot.id];
            const isCorrect = dragDropRevealed && assignedLabel === slot.label;
            const isWrong = dragDropRevealed && assignedLabel !== slot.label;
            const isDragOver = dragOverSlotId === slot.id;

            let circleFill = '#0B223E';
            let circleStroke = '#38BDF8';
            if (isCorrect) {
              circleFill = '#065F46';
              circleStroke = '#34D399';
            } else if (isWrong) {
              circleFill = '#7F1D1D';
              circleStroke = '#F87171';
            } else if (isDragOver || assignedLabel) {
              circleFill = '#0E7490';
              circleStroke = '#FBBF24';
            }

            const shortAssigned = assignedLabel
              ? assignedLabel.length > 18
                ? `${assignedLabel.slice(0, 16)}…`
                : assignedLabel
              : null;

            return (
              <g
                key={slot.id}
                className="cursor-pointer"
                onDragOver={(e) => {
                  e.preventDefault();
                  if (dragOverSlotId !== slot.id) setDragOverSlotId(slot.id);
                }}
                onDragLeave={() => {
                  if (dragOverSlotId === slot.id) setDragOverSlotId(null);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragOverSlotId(null);
                  const dropped = e.dataTransfer.getData('text/plain');
                  onDropLabelOnSlot?.(slot.id, dropped || undefined);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (didDragRef.current) return;
                  onDropLabelOnSlot?.(slot.id);
                }}
              >
                <circle
                  cx={xy[0]}
                  cy={xy[1]}
                  r={22 * scaleInv}
                  fill="rgba(56, 189, 248, 0.14)"
                  stroke={circleStroke}
                  strokeOpacity={isDragOver ? 0.95 : 0.45}
                  strokeWidth={(isDragOver ? 2.4 : 1.4) * scaleInv}
                  strokeDasharray={assignedLabel ? undefined : '4 3'}
                />
                <circle
                  cx={xy[0]}
                  cy={xy[1]}
                  r={12.5 * scaleInv}
                  fill={circleFill}
                  stroke={circleStroke}
                  strokeWidth={2.2 * scaleInv}
                />
                <text
                  x={xy[0]}
                  y={xy[1] + 4 * scaleInv}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize={11 * scaleInv}
                  fontWeight={800}
                >
                  {slot.letter}
                </text>

                {shortAssigned && (
                  <g transform={`translate(${xy[0]}, ${xy[1] + 22 * scaleInv})`}>
                    <rect
                      x={-62 * scaleInv}
                      y={-8 * scaleInv}
                      width={124 * scaleInv}
                      height={18 * scaleInv}
                      rx={5 * scaleInv}
                      fill={isCorrect ? '#064E3B' : isWrong ? '#7F1D1D' : '#08223F'}
                      stroke={isCorrect ? '#34D399' : isWrong ? '#F87171' : '#FBBF24'}
                      strokeWidth={1.2 * scaleInv}
                    />
                    <text
                      textAnchor="middle"
                      y={4.5 * scaleInv}
                      fill="#F8FAFC"
                      fontSize={9.5 * scaleInv}
                      fontWeight={700}
                    >
                      {shortAssigned}
                    </text>
                  </g>
                )}

                {dragDropRevealed && isWrong && (
                  <g transform={`translate(${xy[0]}, ${xy[1] - 22 * scaleInv})`}>
                    <rect
                      x={-64 * scaleInv}
                      y={-10 * scaleInv}
                      width={128 * scaleInv}
                      height={17 * scaleInv}
                      rx={4 * scaleInv}
                      fill="#065F46"
                      stroke="#34D399"
                      strokeWidth={1 * scaleInv}
                    />
                    <text
                      textAnchor="middle"
                      y={2 * scaleInv}
                      fill="#D1FAE5"
                      fontSize={9 * scaleInv}
                      fontWeight={700}
                    >
                      {slot.label.length > 20 ? `${slot.label.slice(0, 18)}…` : slot.label}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};
