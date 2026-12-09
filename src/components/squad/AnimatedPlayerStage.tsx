import React, { useEffect, useRef, useState } from 'react';
import { TitanPlayer } from '../../types/club';
import { TitansJerseyArt } from './TitansJerseyArt';

interface AnimatedPlayerStageProps {
  player: TitanPlayer;
  accent: string;
  /** When true, plays live pose video (if available) and illuminates the broadcast arch & pedestal */
  active?: boolean;
  variant: 'carousel' | 'card' | 'dossier';
  /** Bottom fade background color so pedestal sits seamlessly on card footer */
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

  // Authentic TATA IPL broadcast playback:
  // Plays head-down -> head-up smoothly, holds the final confident smile for 3.2s,
  // then replays cleanly (and replays fresh whenever this player enters center stage).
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
    // Hold the confident smile pose for 3.2 seconds before repeating the head-up reveal
    replayTimerRef.current = window.setTimeout(() => {
      if (!videoRef.current) return;
      videoRef.current.currentTime = 0;
      videoRef.current.play().catch(() => {});
    }, 3200);
  };

  const isHighlighted = active || hovering;
  const jerseyNumText = String(player.jerseyNumber).padStart(2, '0');
  const ringAccent = player.isCaptain ? '#F4C430' : player.isViceCaptain ? '#E52534' : accent;

  const pngHeightClass =
    variant === 'dossier'
      ? 'h-[260px] sm:h-[288px]'
      : variant === 'carousel'
      ? 'h-[214px] sm:h-[244px]'
      : 'h-[202px]';

  return (
    <div
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      className="relative w-full h-full flex items-end justify-center overflow-hidden select-none bg-[#101116]"
    >
      {/* =====================================================================
          TATA IPL BROADCAST BACKDROP: CURVED CHROME + NEON ARCH & CREST
          ===================================================================== */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Subtle dark floodlit night glow behind arch */}
        <div
          className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 w-[260px] h-[220px] rounded-full blur-[65px] transition-opacity duration-500"
          style={{
            opacity: isHighlighted ? 0.55 : 0.22,
            background: `radial-gradient(circle, ${ringAccent}66 0%, rgba(244,196,48,0.25) 45%, transparent 75%)`,
          }}
        />

        {/* Curved Chrome & Gold/Crimson Broadcast Arch Frame */}
        <div
          className="absolute inset-x-3 top-2.5 bottom-4 rounded-t-[42px] rounded-b-[20px] border transition-all duration-500"
          style={{
            borderColor: isHighlighted ? 'rgba(247,243,232,0.42)' : 'rgba(255,255,255,0.14)',
            background:
              'linear-gradient(180deg, rgba(24,25,32,0.82) 0%, rgba(16,17,22,0.92) 72%, rgba(13,14,18,0.98) 100%)',
            boxShadow: isHighlighted
              ? `inset 0 1px 0 rgba(255,255,255,0.28), inset 0 0 28px ${ringAccent}28, 0 0 24px ${ringAccent}1F`
              : 'inset 0 1px 0 rgba(255,255,255,0.1)',
          }}
        >
          {/* Inner Neon Gold / Crimson Top-Arch Rim */}
          <div
            className="absolute inset-[3px] rounded-t-[39px] rounded-b-[17px] border opacity-75 transition-opacity duration-500"
            style={{
              borderColor: isHighlighted ? `${ringAccent}88` : `${ringAccent}28`,
              maskImage: 'linear-gradient(to bottom, black 0%, black 55%, transparent 100%)',
              WebkitMaskImage: 'linear-gradient(to bottom, black 0%, black 55%, transparent 100%)',
            }}
          />

          {/* Faint Concentric Broadcast Radar Arcs inside Arch */}
          <svg
            viewBox="0 0 260 220"
            fill="none"
            className="absolute inset-0 w-full h-full opacity-25"
            preserveAspectRatio="xMidYMid slice"
          >
            <circle cx="130" cy="128" r="76" stroke="#F7F3E8" strokeOpacity="0.22" strokeWidth="1" />
            <circle
              cx="130"
              cy="128"
              r="98"
              stroke={ringAccent}
              strokeOpacity="0.35"
              strokeWidth="1.2"
              strokeDasharray="44 18"
            />
            <circle cx="130" cy="128" r="118" stroke="#F7F3E8" strokeOpacity="0.14" strokeWidth="0.9" />
          </svg>

          {/* Translucent Official Titans Crest Floating Behind Player's Shoulder */}
          <img
            src="/titans-logo.png"
            alt=""
            aria-hidden="true"
            className="absolute right-3 top-6 w-20 sm:w-24 h-auto opacity-[0.22] drop-shadow-[0_0_16px_rgba(244,196,48,0.45)] transition-transform duration-700"
            style={{
              transform: isHighlighted ? 'scale(1.04) rotate(4deg)' : 'scale(0.96) rotate(0deg)',
            }}
          />

          {/* Subtle Jersey Number Watermark Left */}
          <div className="absolute left-3.5 top-8 font-display text-[68px] leading-none text-[#F7F3E8]/[0.055]">
            {jerseyNumText}
          </div>
        </div>
      </div>

      {/* =====================================================================
          HERO LAYER: LIVE IPL VIDEO POSE CLIP (OR STUDIO CUTOUT / JERSEY)
          ===================================================================== */}
      {hasPoseVideo ? (
        <div
          className="relative z-10 w-[calc(100%-26px)] h-[calc(100%-16px)] mb-2 rounded-t-[39px] rounded-b-[16px] overflow-hidden flex items-end justify-center"
          style={{
            // Soft bottom & side edge blend so the studio backdrop melts cleanly into the broadcast arch
            maskImage:
              'linear-gradient(to bottom, transparent 0%, black 7%, black 88%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to bottom, transparent 0%, black 7%, black 88%, transparent 100%)',
          }}
        >
          {/* Fallback static cutout underneath until video paints first frame */}
          {player.photoUrl && !videoReady && (
            <img
              src={player.photoUrl}
              alt={player.name}
              className={`absolute bottom-1 ${pngHeightClass} w-auto object-contain object-bottom z-0`}
            />
          )}

          {/* Live Head-Down -> Head-Up Broadcast Video Clip (center-cropped so corners/watermarks vanish) */}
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
            style={{
              opacity: videoReady ? 1 : 0,
              // Keep studio backdrop rich and crisp inside the dark glass arch
              filter: 'contrast(1.06) saturate(1.06)',
            }}
          />

          {/* Subtle vignette ring around video inside the arch so edges melt seamlessly */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              boxShadow: 'inset 0 0 28px 10px rgba(16,17,22,0.88)',
            }}
          />

          {/* Crisp LIVE POSE pill in bottom-right above pedestal */}
          <div className="pointer-events-none absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#111113]/80 border border-[#F4C430]/45 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E52534] animate-pulse" />
            <span className="font-mono text-[8.5px] font-extrabold tracking-wider text-[#F4C430]">
              LIVE POSE
            </span>
          </div>
        </div>
      ) : (
        <div
          key={`${player.id}-${variant}`}
          className={`relative z-10 w-full h-full flex items-end justify-center pb-2 ${
            isHighlighted ? 'animate-player-walkout' : ''
          }`}
        >
          {player.photoUrl ? (
            isPngCutout ? (
              <img
                src={player.photoUrl}
                alt={player.name}
                className={`${pngHeightClass} w-auto object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.9)] transition-transform duration-500 ${
                  isHighlighted ? 'scale-[1.02]' : 'scale-100'
                }`}
              />
            ) : (
              <img
                src={player.photoUrl}
                alt={player.name}
                style={{ objectPosition: `50% ${player.photoPosY ?? 18}%` }}
                className="w-[calc(100%-26px)] h-[calc(100%-18px)] rounded-t-[38px] object-cover"
              />
            )
          ) : (
            <div className="w-full h-full flex items-center justify-center pt-4 pb-3 px-4">
              <TitansJerseyArt
                name={player.name}
                jerseyNumber={player.jerseyNumber}
                accent={accent}
                compact={variant === 'card'}
                className={`${
                  variant === 'dossier'
                    ? 'w-[225px] h-[225px]'
                    : variant === 'carousel'
                    ? 'w-[180px] h-[180px] sm:w-[198px] sm:h-[198px]'
                    : 'w-[176px] h-[176px]'
                } drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]`}
              />
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          TATA IPL 3D GLOWING METALLIC CIRCULAR PEDESTAL DISC (WAIST GROUNDING)
          ===================================================================== */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 z-20 flex flex-col items-center justify-end">
        {/* Seamless dark footer fade underneath pedestal */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, ${fadeToColor} 22%, rgba(13,14,18,0.6) 62%, transparent 100%)`,
          }}
        />

        {/* Elliptical 3D Metallic Chrome & Gold/Crimson Ring Disc */}
        <div className="relative w-[78%] max-w-[235px] h-[22px] mb-1">
          {/* Outer Neon Under-Glow */}
          <div
            className="absolute inset-x-1 -bottom-1 h-4 rounded-full blur-md transition-opacity duration-500"
            style={{
              opacity: isHighlighted ? 0.85 : 0.4,
              background: `linear-gradient(90deg, transparent, ${ringAccent}, #F4C430, transparent)`,
            }}
          />
          {/* Top Elliptical Chrome/Metallic Bezel */}
          <div
            className="absolute inset-0 rounded-[50%] border-2"
            style={{
              borderColor: isHighlighted ? '#F4C430' : 'rgba(244,196,48,0.45)',
              background: `radial-gradient(ellipse at 50% 35%, rgba(247,243,232,0.28) 0%, ${ringAccent}44 45%, rgba(17,17,19,0.92) 82%)`,
              boxShadow: isHighlighted
                ? `0 2px 14px ${ringAccent}88, inset 0 1px 4px rgba(255,255,255,0.65)`
                : 'inset 0 1px 2px rgba(255,255,255,0.3)',
            }}
          />
          {/* Inner Chrome Specular Ring */}
          <div
            className="absolute inset-x-3 inset-y-[4px] rounded-[50%] border"
            style={{
              borderColor: 'rgba(247,243,232,0.45)',
            }}
          />
        </div>
      </div>
    </div>
  );
};
