import React from 'react';

interface TitansCrestProps {
  logoUrl?: string;
  size?: number;
  className?: string;
}

export const TitansCrest: React.FC<TitansCrestProps> = ({
  logoUrl,
  size = 44,
  className = '',
}) => {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="TSGN Titans Crest"
        style={{ width: size, height: size }}
        className={`rounded-xl object-cover border border-[#f5c542]/50 shadow-lg ${className}`}
      />
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="TSGN Titans Shield Crest"
    >
      <defs>
        <linearGradient id="tt-shield-bg" x1="16" y1="10" x2="104" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1d5bff" />
          <stop offset="55%" stopColor="#112a7c" />
          <stop offset="100%" stopColor="#070d24" />
        </linearGradient>
        <linearGradient id="tt-gold-rim" x1="16" y1="10" x2="104" y2="110" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff3b0" />
          <stop offset="45%" stopColor="#f5c542" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Outer Shield */}
      <path
        d="M60 8L104 24V58C104 83.5 84.5 102.5 60 112C35.5 102.5 16 83.5 16 58V24L60 8Z"
        fill="url(#tt-shield-bg)"
        stroke="url(#tt-gold-rim)"
        strokeWidth="5"
        strokeLinejoin="round"
      />

      {/* Inner Accent Arc */}
      <path
        d="M60 17L96 30V57C96 78 80 94 60 102.5C40 94 24 78 24 57V30L60 17Z"
        fill="none"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="1.5"
      />

      {/* Top Crown Star */}
      <path
        d="M60 22L62.6 27.6L68.8 28.4L64.2 32.6L65.4 38.7L60 35.7L54.6 38.7L55.8 32.6L51.2 28.4L57.4 27.6L60 22Z"
        fill="#f5c542"
      />

      {/* Monogram TT */}
      <text
        x="60"
        y="74"
        textAnchor="middle"
        fill="#ffffff"
        fontFamily="Barlow Condensed, Satoshi, sans-serif"
        fontWeight="900"
        fontSize="40"
        letterSpacing="-1"
      >
        TT
      </text>

      {/* Est. Ribbon */}
      <text
        x="60"
        y="91"
        textAnchor="middle"
        fill="#f5c542"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="700"
        fontSize="9.5"
        letterSpacing="2.2"
      >
        TITANS
      </text>
    </svg>
  );
};
