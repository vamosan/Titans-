import React from 'react';

interface TitansJerseyArtProps {
  name: string;
  jerseyNumber: number;
  accent?: string;
  compact?: boolean;
  className?: string;
}

export const TitansJerseyArt: React.FC<TitansJerseyArtProps> = ({
  name,
  jerseyNumber,
  accent = '#F4C430',
  compact = false,
  className = '',
}) => {
  const backName = (name.trim().split(/\s+/)[0] || 'TITAN').toUpperCase().slice(0, 11);
  const numStr = String(jerseyNumber);
  const uid = `tj-${jerseyNumber}-${compact ? 'c' : 'f'}`;

  return (
    <svg
      viewBox="0 0 240 240"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none ${className}`}
      aria-label={`Titans Official Kit #${jerseyNumber} ${name}`}
    >
      <defs>
        {/* Real Titans Storm Grey Kit Body */}
        <linearGradient id={`${uid}-body`} x1="40" y1="22" x2="200" y2="225" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#9AA2AE" />
          <stop offset="48%" stopColor="#7C838F" />
          <stop offset="100%" stopColor="#565C66" />
        </linearGradient>
        <linearGradient id={`${uid}-sleeve`} x1="20" y1="30" x2="90" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#858D99" />
          <stop offset="100%" stopColor="#5F6570" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="60" y1="20" x2="180" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE17D" />
          <stop offset="55%" stopColor="#F4C430" />
          <stop offset="100%" stopColor="#D49B1A" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient Spotlight Glow */}
      <circle cx="120" cy="122" r="108" fill={`url(#${uid}-glow)`} />

      {/* Jersey Main Silhouette */}
      <path
        d="M84 30 L52 44 L16 86 L46 112 L64 92 L64 216 Q120 226 176 216 L176 92 L194 112 L224 86 L188 44 L156 30 Q120 48 84 30 Z"
        fill={`url(#${uid}-body)`}
        stroke="#14151A"
        strokeWidth="3"
        strokeLinejoin="round"
      />

      {/* Sleeves */}
      <path
        d="M84 30 L52 44 L16 86 L46 112 L64 92 L72 64 Z"
        fill={`url(#${uid}-sleeve)`}
      />
      <path
        d="M156 30 L188 44 L224 86 L194 112 L176 92 L168 64 Z"
        fill={`url(#${uid}-sleeve)`}
      />

      {/* Signature Real Titans Gold Lightning Bolts on Both Lower Sides! */}
      <path
        d="M64 152 L82 174 L72 177 L88 214 L64 215 Z"
        fill={`url(#${uid}-gold)`}
      />
      <path
        d="M176 152 L158 174 L168 177 L152 214 L176 215 Z"
        fill={`url(#${uid}-gold)`}
      />

      {/* Crimson Sleeve Patch Accents */}
      <path d="M22 83 L47 104" stroke="#E52534" strokeWidth="4.5" strokeLinecap="round" />
      <path d="M218 83 L193 104" stroke="#111113" strokeWidth="4.5" strokeLinecap="round" />

      {/* Black V-Collar Matching Real Titans Jersey */}
      <path
        d="M84 30 Q120 58 156 30 Q120 44 84 30 Z"
        fill="#111113"
      />
      <path
        d="M92 31 Q120 48 148 31"
        stroke="#F4C430"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Back-of-Shirt Player Name */}
      <text
        x="120"
        y={compact ? '86' : '84'}
        textAnchor="middle"
        fill="#111113"
        fontFamily="Anton, Impact, sans-serif"
        fontSize={compact ? '20' : '22'}
        letterSpacing="1.8"
      >
        {backName}
      </text>

      {/* Giant Back-of-Shirt Jersey Number */}
      <text
        x="120"
        y={compact ? '164' : '162'}
        textAnchor="middle"
        fill="#111113"
        fontFamily="Anton, Impact, sans-serif"
        fontSize={numStr.length > 1 ? '86' : '92'}
        letterSpacing="-1"
      >
        {numStr}
      </text>
      <text
        x="120"
        y={compact ? '164' : '162'}
        textAnchor="middle"
        fill="none"
        stroke="#F4C430"
        strokeWidth="2.5"
        fontFamily="Anton, Impact, sans-serif"
        fontSize={numStr.length > 1 ? '86' : '92'}
        letterSpacing="-1"
      >
        {numStr}
      </text>

      {/* Micro Club Tag */}
      <text
        x="120"
        y="211"
        textAnchor="middle"
        fill="rgba(17,17,19,0.65)"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="800"
        fontSize="8.5"
        letterSpacing="2.4"
      >
        TITANS · FFM
      </text>
    </svg>
  );
};
