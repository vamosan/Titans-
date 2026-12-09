import React, { useEffect, useRef, useState } from 'react';
import { TitanPlayer } from '../../types/club';
import { TitansJerseyArt } from './TitansJerseyArt';

interface AnimatedPlayerStageProps {
  player: TitanPlayer;
  accent: string;
  /** When true, plays live pose video (if available) */
  active?: boolean;
  variant: 'carousel' | 'card' | 'dossier';
  /** Bottom fade background color so portrait/video blends seamlessly into card footer */
  fadeToColor?: string;
}

export const AnimatedPlayerStage: React.FC<AnimatedPlayerStageProps> = ({
  player,
  accent,
  active = true,
  variant,
  fadeToColor = '#0D0E12',
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const replayTimerRef = useRef<number | null>(null);
  const [hovering, setHovering] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  const hasPoseVideo = Boolean(player.poseVideoUrl);
  const isPngCutout = Boolean(player.photoUrl?.toLowerCase().endsWith('.png'));
  const shouldPlayVideo = hasPoseVideo && (active || hovering);

  // Clean playback: plays head-down -> head-up smoothly, holds the smile for 3.2s, then replays
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !hasPoseVideo) return;

    const clearTimer = () => {
      if (replayTimerRef.current !== null) {
        window.clearTimeout(replayTimerRef.current);
        replayTimerRef.current = null;
      }
    };

    if (shouldPlayVideo) {
      clearTimer();
      try {
        vid.currentTime = 0;
      } catch {
        // ignore if metadata not loaded yet
      }
      vid.play().catch(() => {});
    } else {
      clearTimer();
      vid.pause();
    }

    return () => {
      clearTimer();
    };
  }, [shouldPlayVideo, hasPoseVideo, player.id]);

  const handleVideoEnded = () => {
    const vid = videoRef.current;
    if (!vid || !shouldPlayVideo) return;
    if (replayTimerRef.current !== null) {
      window.clearTimeout(replayTimerRef.current);
    }
    replayTimerRef.current = window.setTimeout(() => {
      if (!videoRef.current) return;
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }, 3200);
  };

  const jerseyNumText = String(player.jerseyNumber).padStart(2, '0');

  const pngHeightClass =
    variant === 'dossier'
      ? 'h-[268px] sm:h-[296px]'
      : variant === 'carousel'
      ? 'h-[218px] sm:h-[248px]'
      : 'h-[208px]';

  const watermarkClass =
    variant === 'dossier'
      ? 'right-2 top-0 text-[144px]'
      : variant === 'carousel'
      ? 'inset-x-0 top-1 text-center text-[92px]'
      : '-right-1 -top-3 text-[124px]';

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="relative w-full h-full flex items-end justify-center overflow-hidden select-none"
    >
      {/* Subtle Jersey Number Watermark (only for still cutouts / jerseys) */}
      {!hasPoseVideo && (
        <div
          className={`pointer-events-none absolute font-display leading-none text-[#F7F3E8]/[0.045] ${watermarkClass}`}
        >
          {jerseyNumText}
        </div>
      )}

      {/* Clean Full-Bleed Live Video Pose OR Studio Cutout OR Bespoke Jersey */}
      {hasPoseVideo ? (
        <div
          className="relative z-10 w-full h-full flex items-end justify-center overflow-hidden"
          style={{
            // Soft outer fade so the dark studio background melts invisibly into the card with zero borders
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 10%, black 84%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 10%, black 84%, transparent 100%)',
          }}
        >
          {player.photoUrl && !videoReady && (
            <img
              src={player.photoUrl}
              alt={player.name}
              className={`absolute bottom-0 ${pngHeightClass} w-auto object-contain object-bottom z-0`}
            />
          )}

          <video
            ref={videoRef}
            src={player.poseVideoUrl}
            poster={player.photoUrl}
            muted
            playsInline
            preload="auto"
            onLoadedData={() => setVideoReady(true)}
            onEnded={handleVideoEnded}
            className="w-full h-full object-cover object-top scale-[1.08] transition-opacity duration-300"
            style={{ opacity: videoReady ? 1 : 0 }}
          />

          {/* Soft side & top edge blend into dark card surface */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 72% 78% at 50% 48%, transparent 56%, rgba(13,14,18,0.88) 100%)',
            }}
          />
        </div>
      ) : (
        <div className="relative z-10 w-full h-full flex items-end justify-center">
          {player.photoUrl ? (
            isPngCutout ? (
              <img
                src={player.photoUrl}
                alt={player.name}
                className={`${pngHeightClass} w-auto object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)] transition-transform duration-500 group-hover:scale-[1.03]`}
              />
            ) : (
              <img
                src={player.photoUrl}
                alt={player.name}
                style={{ objectPosition: `50% ${player.photoPosY ?? 18}%` }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center pt-4 pb-2 px-4">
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
                } drop-shadow-[0_18px_28px_rgba(0,0,0,0.82)] transition-transform duration-500 group-hover:scale-105`}
              />
            </div>
          )}
        </div>
      )}

      {/* Clean Bottom Mist Fade into Card Footer */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 z-20"
        style={{
          background: `linear-gradient(to top, ${fadeToColor} 0%, transparent 100%)`,
        }}
      />
    </div>
  );
};
