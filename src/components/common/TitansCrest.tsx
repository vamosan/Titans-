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
  return (
    <img
      src={logoUrl || '/titans-logo.png'}
      alt="Titans Cricket Club Crest"
      style={{ width: size, height: size }}
      className={`object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] hover-wiggle select-none ${className}`}
    />
  );
};
