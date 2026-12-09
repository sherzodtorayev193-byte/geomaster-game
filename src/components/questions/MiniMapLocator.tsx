import React, { useMemo } from 'react';
import { geoNaturalEarth1, geoPath } from 'd3-geo';
import { CONTINENT_MAP } from '../../data/continents';
import { getFeatureContinent, getWorldAtlasFeatures } from '../../utils/geography';

interface MiniMapLocatorProps {
  coords: [number, number];
  label?: string;
}

const W = 320;
const H = 152;

export const MiniMapLocator: React.FC<MiniMapLocatorProps> = ({ coords, label }) => {
  const { paths, sphereD, pin } = useMemo(() => {
    const proj = geoNaturalEarth1().fitExtent(
      [
        [8, 6],
        [W - 8, H - 6],
      ],
      { type: 'Sphere' }
    );
    const pathGen = geoPath(proj);
    const features = getWorldAtlasFeatures();

    const mapped = features.map((f, idx) => {
      const cont = getFeatureContinent(f);
      return {
        key: `${f.id || 'u'}-${idx}`,
        d: pathGen(f) || '',
        color: cont ? CONTINENT_MAP[cont].color : '#10B981',
      };
    });

    return {
      paths: mapped,
      sphereD: pathGen({ type: 'Sphere' }) || '',
      pin: proj(coords) || [W / 2, H / 2],
    };
  }, [coords]);

  return (
    <div className="rounded-xl bg-[#04172E] border border-cyan-400/25 overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-32 block">
        <path d={sphereD} fill="#072D54" stroke="#38BDF8" strokeOpacity="0.3" strokeWidth={0.8} />
        {paths.map((p) => (
          <path
            key={p.key}
            d={p.d}
            fill={p.color}
            fillOpacity={0.78}
            stroke="#04172E"
            strokeWidth={0.35}
          />
        ))}
        <circle
          cx={pin[0]}
          cy={pin[1]}
          r={10}
          fill="rgba(251, 191, 36, 0.25)"
          stroke="#FBBF24"
          strokeWidth={1.3}
        />
        <circle cx={pin[0]} cy={pin[1]} r={4} fill="#FBBF24" stroke="#04172E" strokeWidth={1.2} />
      </svg>
      {label && (
        <div className="px-2.5 py-1 text-[11px] font-medium text-cyan-200 border-t border-cyan-400/15 truncate">
          {label} ({coords[1].toFixed(1)}°, {coords[0].toFixed(1)}°)
        </div>
      )}
    </div>
  );
};
