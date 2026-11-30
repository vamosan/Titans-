import React from 'react';

interface TitansCrestProps {
  logoUrl?: string;
  size?: number;
  className?: string;
}

export const TitansCrest: React.FC<TitansCrestProps> = ({
  logoUrl = '/titans-logo.svg',
  size = 96,
  className = '',
}) => {
  // Automatically upgrade legacy raster default to crisp retina vector SVG
  const resolvedSrc =
    !logoUrl || logoUrl === '/titans-logo.png' ? '/titans-logo.svg' : logoUrl;

  return (
    <img
      src={resolvedSrc}
      alt="Titans Cricket Club Crest"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] hover-wiggle select-none ${className}`}
    />
  );
};
