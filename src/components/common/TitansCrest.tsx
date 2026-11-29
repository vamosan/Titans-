import React from 'react';

interface TitansCrestProps {
  logoUrl?: string;
  size?: number;
  variant?: 'sidebar' | 'dark';
  className?: string;
}

export const TitansCrest: React.FC<TitansCrestProps> = ({
  logoUrl,
  size = 86,
  variant = 'sidebar',
  className = '',
}) => {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt="Titans Crest"
        style={{ width: size, height: size }}
        className={`rounded-2xl object-cover border-2 border-[#00554B] shadow-md hover-wiggle ${className}`}
      />
    );
  }

  const ink = variant === 'sidebar' ? '#00554B' : '#00CF78';
  const fill = variant === 'sidebar' ? 'none' : 'rgba(0, 207, 120, 0.08)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 130 138"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`hover-wiggle ${className}`}
      aria-label="This is Titans Crest"
    >
      {/* Top 'THIS IS' text just like FC88's iconic shield */}
      <text
        x="14"
        y="22"
        fill={ink}
        fontFamily="Anton, Impact, sans-serif"
        fontSize="16"
        letterSpacing="0.5"
      >
        THIS
      </text>
      <text
        x="14"
        y="37"
        fill={ink}
        fontFamily="Anton, Impact, sans-serif"
        fontSize="13"
        letterSpacing="0.5"
      >
        IS
      </text>

      {/* Hand-drawn Shield Outline */}
      <path
        d="M46 15 H110 V76 C110 99 90 116 68 128 C46 116 26 99 26 76 V43"
        fill={fill}
        stroke={ink}
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Top Bold 'TITANS' Stacked Inside Shield */}
      <text
        x="68"
        y="66"
        textAnchor="middle"
        fill={ink}
        fontFamily="Anton, Impact, sans-serif"
        fontSize="36"
        letterSpacing="1"
      >
        TIT
      </text>
      <text
        x="68"
        y="102"
        textAnchor="middle"
        fill={ink}
        fontFamily="Anton, Impact, sans-serif"
        fontSize="36"
        letterSpacing="1"
      >
        ANS
      </text>
    </svg>
  );
};
