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
      aria-label={`Titans Jersey #${jerseyNumber} ${name}`}
    >
      <defs>
        <linearGradient id={`${uid}-body`} x1="40" y1="22" x2="200" y2="225" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#262830" />
          <stop offset="52%" stopColor="#16171C" />
          <stop offset="100%" stopColor="#0D0E12" />
        </linearGradient>
        <linearGradient id={`${uid}-sleeve`} x1="20" y1="30" x2="90" y2="115" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E52534" />
          <stop offset="100%" stopColor="#8F111B" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="60" y1="20" x2="180" y2="210" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE17D" />
          <stop offset="55%" stopColor="#F4C430" />
          <stop offset="100%" stopColor="#C89212" />
        </linearGradient>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="46%" r="48%">
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient Spotlight Glow Behind Jersey */}
      <circle cx="120" cy="122" r="108" fill={`url(#${uid}-glow)`} />

      {/* Jersey Main Silhouette */}
      <path
        d="M84 30 L52 44 L16 86 L46 112 L64 92 L64 216 Q120 226 176 216 L176 92 L194 112 L224 86 L188 44 L156 30 Q120 48 84 30 Z"
        fill={`url(#${uid}-body)`}
        stroke="rgba(244,196,48,0.45)"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Crimson Raglan Sleeves */}
      <path
        d="M84 30 L52 44 L16 86 L46 112 L64 92 L72 64 Z"
        fill={`url(#${uid}-sleeve)`}
      />
      <path
        d="M156 30 L188 44 L224 86 L194 112 L176 92 L168 64 Z"
        fill={`url(#${uid}-sleeve)`}
      />

      {/* Sleeve Gold Cuff Trim */}
      <path d="M19 83 L48 108" stroke={`url(#${uid}-gold)`} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M221 83 L192 108" stroke={`url(#${uid}-gold)`} strokeWidth="4.5" strokeLinecap="round" />

      {/* Diagonal Armor Chevron Accents */}
      <path
        d="M65 168 L120 192 L175 168"
        stroke="rgba(229,37,52,0.55)"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M65 182 L120 206 L175 182"
        stroke="rgba(244,196,48,0.45)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Gold V-Collar */}
      <path
        d="M84 30 Q120 56 156 30 Q120 44 84 30 Z"
        fill={`url(#${uid}-gold)`}
      />
      <path
        d="M91 31 Q120 48 149 31"
        stroke="#111113"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
      />

      {/* Back-of-Shirt Player Name */}
      <text
        x="120"
        y={compact ? '86' : '84'}
        textAnchor="middle"
        fill="#F4C430"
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
        fill="#F7F3E8"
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
        stroke="rgba(229,37,52,0.45)"
        strokeWidth="2"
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
        fill="rgba(247,243,232,0.45)"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="700"
        fontSize="8.5"
        letterSpacing="2.4"
      >
        TITANS · FFM
      </text>
    </svg>
  );
};
