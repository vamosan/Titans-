import React, { useState } from 'react';
import { TitanPlayer } from '../../types/club';
import { TitansJerseyArt } from './TitansJerseyArt';

interface AnimatedPlayerStageProps {
  player: TitanPlayer;
  accent: string;
  /** When true, runs full stadium rays, rising embers, breathing motion, and cursor parallax */
  active?: boolean;
  variant: 'carousel' | 'card' | 'dossier';
  /** Bottom fade background color so waist blends seamlessly into container */
  fadeToColor?: string;
}

const EMBERS = [
  { left: '16%', size: 4, color: '#F4C430', dur: '3.9s', delay: '0s', drift: '14px' },
  { left: '32%', size: 3, color: '#E52534', dur: '4.6s', delay: '0.8s', drift: '-12px' },
  { left: '52%', size: 4.5, color: '#F4C430', dur: '4.1s', delay: '1.5s', drift: '18px' },
  { left: '68%', size: 3.5, color: '#F7F3E8', dur: '5.0s', delay: '0.4s', drift: '-16px' },
  { left: '82%', size: 4, color: '#E52534', dur: '4.3s', delay: '2.1s', drift: '10px' },
  { left: '24%', size: 3, color: '#F4C430', dur: '4.8s', delay: '2.7s', drift: '-8px' },
];

export const AnimatedPlayerStage: React.FC<AnimatedPlayerStageProps> = ({
  player,
  accent,
  active = true,
  variant,
  fadeToColor = '#0D0E12',
}) => {
  const [parallax, setParallax] = useState({ x: 0, y: 0, hovering: false });
  const isPngCutout = Boolean(player.photoUrl?.toLowerCase().endsWith('.png'));
  const showLiveFx = active || parallax.hovering;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1..1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2; // -1..1
    setParallax({ x: nx, y: ny, hovering: true });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0, hovering: false });
  };

  // Multi-plane parallax shifts: backdrop moves opposite to foreground cutout for real 3D pop!
  const bgShiftX = parallax.x * -10;
  const bgShiftY = parallax.y * -6;
  const fgShiftX = parallax.x * 8;
  const fgShiftY = parallax.y * 4;

  const jerseyNumText = String(player.jerseyNumber).padStart(2, '0');

  const pngHeightClass =
    variant === 'dossier'
      ? 'h-[268px] sm:h-[296px]'
      : variant === 'carousel'
      ? 'h-[220px] sm:h-[250px]'
      : 'h-[208px]';

  const watermarkSizeClass =
    variant === 'dossier'
      ? 'text-[148px] right-2 top-0'
      : variant === 'carousel'
      ? 'text-[96px] inset-x-0 top-1 text-center'
      : 'text-[124px] -right-1 -top-3';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full h-full flex items-end justify-center overflow-hidden select-none"
    >
      {/* BACK LAYER 1: Rotating Stadium Floodlight Beams + Pulsing Aura */}
      <div
        style={{
          transform: `translate3d(${bgShiftX}px, ${bgShiftY}px, 0)`,
          transition: parallax.hovering ? 'transform 120ms ease-out' : 'transform 500ms ease-out',
        }}
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        {showLiveFx && (
          <>
            {/* Slow Rotating Conic Stadium Floodlight Beams */}
            <div
              className="animate-stadium-rays absolute left-1/2 top-[56%] w-[460px] h-[460px] opacity-35"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(244,196,48,0.22) 22deg, transparent 52deg, transparent 120deg, rgba(229,37,52,0.2) 150deg, transparent 185deg, transparent 245deg, rgba(244,196,48,0.18) 275deg, transparent 315deg)',
              }}
            />
            {/* Center Backlight Rim Aura behind Player Shoulders */}
            <div
              className="animate-aura-breathe absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 w-[220px] h-[220px] rounded-full blur-[52px]"
              style={{
                background: `radial-gradient(circle, ${accent}55 0%, rgba(229,37,52,0.24) 48%, transparent 74%)`,
              }}
            />
          </>
        )}

        {/* Giant Drifting Jersey Number Watermark */}
        <div
          className={`pointer-events-none absolute font-display leading-none text-[#F7F3E8]/[0.05] ${watermarkSizeClass}`}
        >
          {jerseyNumText}
        </div>
      </div>

      {/* MID LAYER: Rising Gold & Crimson Stadium Embers */}
      {showLiveFx && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[5]">
          {EMBERS.map((ember, idx) => (
            <span
              key={idx}
              className="animate-ember-rise absolute bottom-4 rounded-full"
              style={
                {
                  left: ember.left,
                  width: `${ember.size}px`,
                  height: `${ember.size}px`,
                  backgroundColor: ember.color,
                  boxShadow: `0 0 ${ember.size * 2.5}px ${ember.color}`,
                  '--ember-dur': ember.dur,
                  '--ember-delay': ember.delay,
                  '--ember-drift': ember.drift,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      )}

      {/* FOREGROUND HERO LAYER: Animated Transparent Cutout / Photo / Bespoke Jersey */}
      <div
        key={`${player.id}-${variant}`}
        style={{
          transform: `translate3d(${fgShiftX}px, ${fgShiftY}px, 0)`,
          transition: parallax.hovering ? 'transform 110ms ease-out' : 'transform 480ms ease-out',
        }}
        className={`relative z-10 w-full h-full flex items-end justify-center ${
          showLiveFx ? 'animate-player-walkout' : ''
        }`}
      >
        {player.photoUrl ? (
          isPngCutout ? (
            <img
              src={player.photoUrl}
              alt={player.name}
              className={`${pngHeightClass} w-auto object-contain object-bottom ${
                showLiveFx
                  ? 'animate-player-breathe'
                  : 'drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]'
              }`}
            />
          ) : (
            <img
              src={player.photoUrl}
              alt={player.name}
              style={{ objectPosition: `50% ${player.photoPosY ?? 18}%` }}
              className={`w-full h-full object-cover ${
                showLiveFx ? 'animate-ken-burns' : ''
              }`}
            />
          )
        ) : (
          <div
            className={`w-full h-full flex items-center justify-center ${
              variant === 'card' ? 'pt-4 pb-1 px-4' : 'pb-2 pt-3'
            }`}
          >
            <TitansJerseyArt
              name={player.name}
              jerseyNumber={player.jerseyNumber}
              accent={accent}
              compact={variant === 'card'}
              className={`${
                variant === 'dossier'
                  ? 'w-[235px] h-[235px]'
                  : variant === 'carousel'
                  ? 'w-[185px] h-[185px] sm:w-[205px] sm:h-[205px]'
                  : 'w-[184px] h-[184px]'
              } drop-shadow-[0_18px_28px_rgba(0,0,0,0.82)] ${
                showLiveFx ? 'animate-float-gentle' : ''
              }`}
            />
          </div>
        )}
      </div>

      {/* FRONT LAYER: Subtle Diagonal Floodlight Lens Sheen + Seamless Bottom Mist */}
      {showLiveFx && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden z-[15]">
          <div
            className="animate-light-sweep absolute inset-y-0 w-24"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(244,196,48,0.16), rgba(247,243,232,0.14), transparent)',
            }}
          />
        </div>
      )}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 z-[16]"
        style={{
          background: `linear-gradient(to top, ${fadeToColor} 0%, transparent 100%)`,
        }}
      />
    </div>
  );
};
