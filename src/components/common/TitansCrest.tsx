import React from 'react';

interface TitansCrestProps {
  logoUrl?: string;
  size?: number;
  className?: string;
}

export const TitansCrest: React.FC<TitansCrestProps> = ({
  logoUrl = '/titans-logo.png',
  size = 96,
  className = '',
}) => {
  const resolvedSrc =
    !logoUrl || logoUrl === '/titans-logo.svg' ? '/titans-logo.png' : logoUrl;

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
