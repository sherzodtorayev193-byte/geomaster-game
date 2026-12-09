import React from 'react';
import { GeoDiagramId } from '../../types/game';

interface GeoDiagramVisualProps {
  diagramId: GeoDiagramId;
  revealAnswer?: boolean;
}

export const GeoDiagramVisual: React.FC<GeoDiagramVisualProps> = ({
  diagramId,
  revealAnswer = false,
}) => {
  const renderScene = () => {
    switch (diagramId) {
      case 'volcano-cross-section':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <path d="M0,185 L480,185 L480,220 L0,220 Z" fill="#451A03" />
            <ellipse cx="240" cy="198" rx="70" ry="18" fill="#DC2626" />
            <path d="M100,185 L215,52 L265,52 L380,185 Z" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
            <path d="M231,185 L234,52 L246,52 L249,185 Z" fill="#F97316" />
            <path d="M240,120 L315,135" stroke="#F97316" strokeWidth="6" strokeLinecap="round" />
            <path d="M215,52 Q240,36 265,52" fill="#EF4444" />
            <path d="M225,42 C205,18 275,18 255,42" fill="#94A3B8" fillOpacity="0.55" />
            <text x="15" y="25" fill="#F8FAFC" fontSize="12" fontWeight="700">Vulqon tuzilishi sxemasi</text>
            <text x="240" y="202" textAnchor="middle" fill="#FEF3C7" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Magma o‘chog‘i' : '? (Yer osti o‘chog‘i)'}
            </text>
            <text x="335" y="138" fill="#FDBA74" fontSize="10">Yon kanal</text>
            <text x="295" y="55" fill="#FCA5A5" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Krater (og‘iz)' : 'Krater'}
            </text>
          </g>
        );

      case 'subduction-trench':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <rect x="0" y="70" width="235" height="45" fill="#0284C7" fillOpacity="0.65" />
            <path d="M0,115 L175,115 Q215,125 265,185 L220,210 Q180,155 155,140 L0,140 Z" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.4" />
            <path d="M205,115 L480,105 L480,165 L235,165 Z" fill="#334155" stroke="#94A3B8" strokeWidth="1.2" />
            <path d="M265,105 L315,65 L355,105 Z" fill="#64748B" />
            <circle cx="315" cy="145" r="14" fill="#EF4444" fillOpacity="0.85" />
            <path d="M315,132 L315,75" stroke="#F97316" strokeWidth="4" strokeDasharray="5 3" />
            <path d="M60,127 L145,127" stroke="#38BDF8" strokeWidth="3" />
            <polygon points="145,122 157,127 145,132" fill="#38BDF8" />
            <text x="45" y="96" fill="#E0F2FE" fontSize="11" fontWeight="700">Okean plitasi</text>
            <text x="345" y="135" fill="#F1F5F9" fontSize="11" fontWeight="700">Materik plitasi</text>
            <text x="195" y="62" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Chuqur suvosti botig‘i' : '? (Botiq va vulqon yoyi)'}
            </text>
          </g>
        );

      case 'divergent-rift':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <rect x="0" y="60" width="480" height="65" fill="#0369A1" fillOpacity="0.55" />
            <path d="M0,125 L205,125 L220,105 L232,120 L232,200 L0,200 Z" fill="#334155" />
            <path d="M480,125 L275,125 L260,105 L248,120 L248,200 L480,200 Z" fill="#334155" />
            <path d="M232,205 L240,115 L248,205 Z" fill="#F97316" />
            <path d="M140,155 L75,155" stroke="#38BDF8" strokeWidth="3" />
            <polygon points="75,150 63,155 75,160" fill="#38BDF8" />
            <path d="M340,155 L405,155" stroke="#38BDF8" strokeWidth="3" />
            <polygon points="405,150 417,155 405,160" fill="#38BDF8" />
            <text x="240" y="38" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Divergent chegara (Spreding / Rift)' : 'Plitalar ajralish zonasi (?)'}
            </text>
            <text x="240" y="95" textAnchor="middle" fill="#FED7AA" fontSize="10">Yangi okean po‘stlog‘i</text>
          </g>
        );

      case 'orographic-rain':
        return (
          <g>
            <rect width="480" height="220" fill="#072240" />
            <rect x="0" y="170" width="90" height="50" fill="#0284C7" />
            <path d="M90,175 L235,62 L390,175 L480,175 L480,220 L90,220 Z" fill="#475569" />
            <path d="M205,85 L235,62 L265,85 L248,92 L235,82 L222,92 Z" fill="#F8FAFC" />
            <path d="M30,145 Q110,125 180,82" fill="none" stroke="#38BDF8" strokeWidth="3" strokeDasharray="5 3" />
            <ellipse cx="165" cy="70" rx="45" ry="18" fill="#CBD5E1" />
            <line x1="145" y1="92" x2="138" y2="125" stroke="#60A5FA" strokeWidth="2" />
            <line x1="165" y1="92" x2="158" y2="125" stroke="#60A5FA" strokeWidth="2" />
            <line x1="185" y1="92" x2="178" y2="125" stroke="#60A5FA" strokeWidth="2" />
            <path d="M275,78 Q340,120 410,152" fill="none" stroke="#F97316" strokeWidth="3" strokeDasharray="5 3" />
            <text x="115" y="198" fill="#6EE7B7" fontSize="11" fontWeight="700">Nam yonbag‘ir</text>
            <text x="360" y="198" fill="#FBBF24" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Yomg‘ir soyasi (quruq)' : '? hudud (quruq)'}
            </text>
          </g>
        );

      case 'climate-belts':
        return (
          <g>
            <rect width="480" height="220" fill="#051B34" />
            <circle cx="240" cy="110" r="88" fill="#0C4A6E" stroke="#38BDF8" strokeWidth="2" />
            <clipPath id="globeClipBelts">
              <circle cx="240" cy="110" r="88" />
            </clipPath>
            <g clipPath="url(#globeClipBelts)">
              <rect x="140" y="20" width="200" height="25" fill="#E2E8F0" fillOpacity="0.85" />
              <rect x="140" y="45" width="200" height="28" fill="#10B981" fillOpacity="0.7" />
              <rect x="140" y="73" width="200" height="24" fill="#F59E0B" fillOpacity="0.78" />
              <rect x="140" y="97" width="200" height="26" fill="#059669" fillOpacity="0.95" />
              <rect x="140" y="123" width="200" height="24" fill="#F59E0B" fillOpacity="0.78" />
              <rect x="140" y="147" width="200" height="28" fill="#10B981" fillOpacity="0.7" />
              <rect x="140" y="175" width="200" height="25" fill="#E2E8F0" fillOpacity="0.85" />
            </g>
            <line x1="130" y1="110" x2="350" y2="110" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="365" y="114" fill="#6EE7B7" fontSize="11" fontWeight="700">0° Ekvator</text>
            <text x="365" y="86" fill="#FCD34D" fontSize="10">23,5° Tropik</text>
            <text x="365" y="60" fill="#A7F3D0" fontSize="10">Mo‘tadil</text>
            <text x="365" y="34" fill="#E2E8F0" fontSize="10">Qutbiy</text>
          </g>
        );

      case 'altitudinal-zonation':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <path d="M55,195 L240,30 L425,195 Z" fill="#334155" />
            <path d="M55,195 L95,155 L385,155 L425,195 Z" fill="#D97706" fillOpacity="0.7" />
            <path d="M95,155 L140,115 L340,115 L385,155 Z" fill="#15803D" fillOpacity="0.82" />
            <path d="M140,115 L182,78 L298,78 L340,115 Z" fill="#65A30D" fillOpacity="0.8" />
            <path d="M182,78 L240,30 L298,78 Z" fill="#F8FAFC" />
            <text x="240" y="64" textAnchor="middle" fill="#0F172A" fontSize="10" fontWeight="700">Muzliklar</text>
            <text x="240" y="102" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontWeight="700">Alp o‘tloqlari</text>
            <text x="240" y="140" textAnchor="middle" fill="#ECFDF5" fontSize="10" fontWeight="700">Tog‘ o‘rmonlari</text>
            <text x="240" y="180" textAnchor="middle" fill="#FEF3C7" fontSize="10" fontWeight="700">Cho‘l / Adir etagi</text>
            <text x="25" y="25" fill="#7DD3FC" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Balandlik mintaqalanishi' : '? hodisasi (tog‘ zonalari)'}
            </text>
          </g>
        );

      case 'lat-lon-grid':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <circle cx="240" cy="110" r="85" fill="#073B66" stroke="#38BDF8" strokeWidth="2" />
            <ellipse cx="240" cy="110" rx="45" ry="85" fill="none" stroke="#38BDF8" strokeOpacity="0.65" strokeWidth="1.2" />
            <line x1="240" y1="25" x2="240" y2="195" stroke="#FBBF24" strokeWidth="2.2" />
            <line x1="155" y1="110" x2="325" y2="110" stroke="#10B981" strokeWidth="2.2" />
            <ellipse cx="240" cy="70" rx="75" ry="12" fill="none" stroke="#6EE7B7" strokeOpacity="0.65" strokeWidth="1.2" />
            <ellipse cx="240" cy="150" rx="75" ry="12" fill="none" stroke="#6EE7B7" strokeOpacity="0.65" strokeWidth="1.2" />
            <text x="342" y="114" fill="#6EE7B7" fontSize="11" fontWeight="700">Ekvator (0° kenglik)</text>
            <text x="240" y="18" textAnchor="middle" fill="#FCD34D" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Bosh meridian (0°)' : '0° chiziq (?)'}
            </text>
          </g>
        );

      case 'river-delta':
        return (
          <g>
            <rect width="480" height="220" fill="#062242" />
            <rect x="275" y="0" width="205" height="220" fill="#0284C7" fillOpacity="0.7" />
            <path d="M0,100 Q120,108 185,112 L275,55 L310,115 L285,175 L185,120 L0,122 Z" fill="#10B981" fillOpacity="0.65" />
            <path d="M0,110 Q110,114 190,114 L295,62 M190,114 L320,112 M190,114 L295,168" fill="none" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
            <text x="24" y="34" fill="#F8FAFC" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Daryo deltasi (tarmoqlangan quyilish)' : 'Daryo quyilish qismi (?)'}
            </text>
            <text x="360" y="115" fill="#E0F2FE" fontSize="12" fontWeight="700">Dengiz / Okean</text>
          </g>
        );

      case 'tsunami-wave':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <path d="M0,185 L280,185 L410,130 L480,130 L480,220 L0,220 Z" fill="#334155" />
            <path d="M0,115 L250,112 Q325,112 360,65 Q385,65 395,132 L0,185 Z" fill="#0284C7" fillOpacity="0.82" />
            <circle cx="95" cy="185" r="10" fill="#EF4444" />
            <path d="M95,180 L95,130" stroke="#FBBF24" strokeWidth="3" strokeDasharray="4 3" />
            <text x="28" y="28" fill="#F8FAFC" fontSize="12" fontWeight="700">Okean tubidagi zilziladan keyin:</text>
            <text x="350" y="55" textAnchor="middle" fill="#67E8F9" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Sunami to‘lqini' : '? to‘lqini'}
            </text>
            <text x="95" y="208" textAnchor="middle" fill="#FCA5A5" fontSize="10">Zilzila o‘chog‘i</text>
          </g>
        );

      case 'tropical-cyclone':
        return (
          <g>
            <rect width="480" height="220" fill="#051B34" />
            <circle cx="240" cy="110" r="78" fill="#0EA5E9" fillOpacity="0.22" stroke="#38BDF8" strokeWidth="2" strokeDasharray="16 8" />
            <circle cx="240" cy="110" r="52" fill="#38BDF8" fillOpacity="0.24" stroke="#E0F2FE" strokeWidth="2.5" strokeDasharray="14 6" />
            <circle cx="240" cy="110" r="18" fill="#04152A" stroke="#FBBF24" strokeWidth="2" />
            <text x="240" y="114" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="800">Ko‘zi</text>
            <text x="240" y="24" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Tropik siklon (Tayfun / Uragan)' : 'Spiral atmosfera girdobi (?)'}
            </text>
            <text x="355" y="185" fill="#93C5FD" fontSize="10">Past bosim markazi (L)</text>
          </g>
        );

      case 'monsoon-winds':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <rect x="0" y="125" width="480" height="95" fill="#0369A1" fillOpacity="0.5" />
            <path d="M40,125 L125,45 L395,55 L450,125 Z" fill="#15803D" fillOpacity="0.72" />
            <path d="M160,185 Q200,135 235,92" fill="none" stroke="#34D399" strokeWidth="4" />
            <polygon points="232,86 244,85 239,98" fill="#34D399" />
            <path d="M315,82 Q290,130 265,180" fill="none" stroke="#FBBF24" strokeWidth="4" strokeDasharray="6 4" />
            <polygon points="260,175 262,188 272,180" fill="#FBBF24" />
            <text x="135" y="175" fill="#6EE7B7" fontSize="11" fontWeight="700">Yoz: okeandan nam shamol</text>
            <text x="305" y="160" fill="#FDE68A" fontSize="11" fontWeight="700">Qish: quruq shamol</text>
            <text x="240" y="28" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Musson shamollari' : 'Mavsumiy shamollar (?)'}
            </text>
          </g>
        );

      case 'taiga-biome':
        return (
          <g>
            <rect width="480" height="220" fill="#062238" />
            <rect x="0" y="170" width="480" height="50" fill="#78350F" fillOpacity="0.7" />
            {[75, 145, 225, 310, 395].map((x, idx) => (
              <g key={x} transform={`translate(${x}, ${idx % 2 === 0 ? 170 : 175})`}>
                <rect x="-4" y="-22" width="8" height="24" fill="#92400E" />
                <polygon points="0,-105 -26,-52 26,-52" fill="#065F46" />
                <polygon points="0,-78 -32,-22 32,-22" fill="#047857" />
              </g>
            ))}
            <text x="240" y="28" textAnchor="middle" fill="#A7F3D0" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Tayga — ignabargli o‘rmon biomi' : 'Ignabargli shimol o‘rmoni (?)'}
            </text>
            <text x="240" y="200" textAnchor="middle" fill="#FDE68A" fontSize="10">Podzol tuproq · Qarag‘ay, archa, tilog‘och</text>
          </g>
        );

      case 'savanna-biome':
        return (
          <g>
            <rect width="480" height="220" fill="#1E293B" />
            <rect x="0" y="0" width="480" height="150" fill="#0369A1" fillOpacity="0.4" />
            <circle cx="400" cy="52" r="24" fill="#F59E0B" />
            <rect x="0" y="150" width="480" height="70" fill="#B45309" fillOpacity="0.6" />
            <path d="M140,152 L144,92 L162,92 L168,152 Z" fill="#78350F" />
            <ellipse cx="153" cy="85" rx="48" ry="18" fill="#15803D" />
            <path d="M295,152 L298,112 L306,112 L309,152 Z" fill="#78350F" />
            <ellipse cx="302" cy="108" rx="46" ry="11" fill="#65A30D" />
            <text x="240" y="28" textAnchor="middle" fill="#FDE68A" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Savanna — baobab va akatsiyalar zonasi' : 'Subekvatorial o‘tzor va siyrak daraxtlar (?)'}
            </text>
          </g>
        );

      case 'coral-reef':
        return (
          <g>
            <rect width="480" height="220" fill="#062E4E" />
            <circle cx="240" cy="120" r="68" fill="#0284C7" stroke="#2DD4BF" strokeWidth="10" strokeDasharray="12 6" />
            <circle cx="240" cy="120" r="52" fill="#0EA5E9" fillOpacity="0.5" />
            <text x="240" y="124" textAnchor="middle" fill="#E0F2FE" fontSize="11" fontWeight="700">Laguna</text>
            <text x="240" y="26" textAnchor="middle" fill="#5EEAD4" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Marjon oroli — Atoll' : 'Halqasimon marjon rifi (?)'}
            </text>
          </g>
        );

      case 'map-scale-bar':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <rect x="40" y="65" width="400" height="82" rx="10" fill="#0B223E" stroke="#38BDF8" strokeOpacity="0.5" />
            <rect x="75" y="102" width="110" height="14" fill="#F8FAFC" />
            <rect x="185" y="102" width="110" height="14" fill="#0284C7" />
            <rect x="295" y="102" width="110" height="14" fill="#F8FAFC" />
            <text x="75" y="95" fill="#CBD5E1" fontSize="11">0</text>
            <text x="185" y="95" textAnchor="middle" fill="#CBD5E1" fontSize="11">10 km</text>
            <text x="295" y="95" textAnchor="middle" fill="#CBD5E1" fontSize="11">20 km</text>
            <text x="405" y="95" textAnchor="middle" fill="#CBD5E1" fontSize="11">30 km</text>
            <text x="240" y="175" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Chiziqli masshtab (1 : 1 000 000 → 1 sm = 10 km)' : '1 sm = 10 km bo‘lsa, sonli masshtab qanday?'}
            </text>
          </g>
        );

      case 'timezone-meridians':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            {[-2, -1, 0, 1, 2].map((off, i) => {
              const x = 90 + i * 75;
              return (
                <g key={off}>
                  <rect x={x - 32} y="45" width="64" height="135" fill={off === 0 ? '#0369A1' : '#0B223E'} stroke="#38BDF8" strokeOpacity="0.4" />
                  <text x={x} y="75" textAnchor="middle" fill="#FBBF24" fontSize="11" fontWeight="700">
                    {off * 15}°
                  </text>
                  <text x={x} y="115" textAnchor="middle" fill="#F8FAFC" fontSize="12" fontWeight="800">
                    UTC{off >= 0 ? `+${off}` : off}
                  </text>
                  <text x={x} y="150" textAnchor="middle" fill="#6EE7B7" fontSize="11">
                    {12 + off}:00
                  </text>
                </g>
              );
            })}
            <text x="240" y="25" textAnchor="middle" fill="#E0F2FE" fontSize="12" fontWeight="700">
              Har 15° uzunlik = 1 soat vaqt farqi
            </text>
          </g>
        );

      case 'desert-dune':
        return (
          <g>
            <rect width="480" height="220" fill="#1E293B" />
            <rect x="0" y="0" width="480" height="145" fill="#0C4A6E" fillOpacity="0.45" />
            <path d="M0,185 Q125,85 245,125 L265,185 Z" fill="#D97706" />
            <path d="M245,125 Q300,155 375,185 L265,185 Z" fill="#92400E" />
            <path d="M35,100 L145,100" stroke="#FDE68A" strokeWidth="3" />
            <polygon points="145,95 157,100 145,105" fill="#FDE68A" />
            <text x="95" y="88" textAnchor="middle" fill="#FEF3C7" fontSize="10">Shamol yo‘nalishi</text>
            <text x="240" y="205" textAnchor="middle" fill="#FBBF24" fontSize="12" fontWeight="700">
              {revealAnswer ? 'Barxan (shamol yaratgan yarimoysimon qum tepa)' : 'Shamol hosil qiluvchi qum relyefi (?)'}
            </text>
          </g>
        );

      case 'glacier-moraine':
        return (
          <g>
            <rect width="480" height="220" fill="#061D38" />
            <path d="M0,45 L145,120 L290,175 L480,175 L480,220 L0,220 Z" fill="#334155" />
            <path d="M0,40 Q120,90 250,155 L210,165 Q95,112 0,68 Z" fill="#E0F2FE" />
            <ellipse cx="262" cy="164" rx="28" ry="12" fill="#78716C" stroke="#CBD5E1" strokeWidth="1" />
            <text x="115" y="135" fill="#7DD3FC" fontSize="11" fontWeight="700">Tog‘ muzligi</text>
            <text x="320" y="155" fill="#FBBF24" fontSize="11" fontWeight="700">
              {revealAnswer ? 'Morena (muzlik keltirgan jinslar)' : 'Muzlik to‘plagan tosh uyumi (?)'}
            </text>
          </g>
        );
    }
  };

  return (
    <div className="w-full rounded-xl overflow-hidden border border-cyan-400/25 bg-[#061D38]">
      <svg viewBox="0 0 480 220" className="w-full h-44 sm:h-52 block">
        {renderScene()}
      </svg>
    </div>
  );
};
