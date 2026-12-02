import React, { useState, useRef } from 'react';

export const HeroChalkMural: React.FC = () => {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setOffset({ x: nx * 12, y: ny * 8 });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <div
      ref={wrapRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-[590px] flex items-center justify-center select-none"
    >
      {/* Layer 1 (Behind transparent chalk lines): Breathing Gold & Crimson Stadium Floodlights */}
      <div
        className="pointer-events-none absolute inset-0 flex items-center justify-center transition-transform duration-500 ease-out"
        style={{
          transform: `translate3d(${-offset.x * 1.1}px, ${-offset.y * 1.1}px, 0)`,
        }}
      >
        {/* Central Gold Stadium Halo shining directly through the concentric chalk emblem */}
        <div className="w-[54%] aspect-square rounded-full bg-[#F4C430]/16 blur-[64px] animate-floodlight-pulse" />
        {/* Warm Crimson Glow right behind the soaring red cricket ball */}
        <div className="absolute right-[16%] top-[6%] w-[24%] aspect-square rounded-full bg-[#E52534]/22 blur-[42px] animate-aura-breathe" />
      </div>

      {/* Layer 2: True Alpha-Transparent Chalk Line-Art PNG + Synchronized Live SVG Motion Overlay */}
      <div
        className="relative z-10 w-full animate-chalk-reveal transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${offset.x * 0.45}px, ${offset.y * 0.45}px, 0)`,
        }}
      >
        <img
          src="/art/titans-hero-lineart.png"
          alt="Titans Frankfurt minimalist cricket chalk mural"
          className="w-full h-auto block pointer-events-none drop-shadow-[0_10px_28px_rgba(0,0,0,0.45)]"
        />

        {/* Layer 3: Precision-Mapped Live Cricket Energy Overlay (1176×591 exact coordinate match!) */}
        <svg
          viewBox="0 0 1176 591"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id="sparkGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            {/* Exact curving trajectory up to the soaring crimson cricket ball */}
            <path
              id="sixerArcPath"
              d="M 730 330 Q 752 248 842 184 Q 908 136 878 112"
            />
            {/* Exact curving delivery line on left side */}
            <path
              id="leftDeliveryPath"
              d="M 332 456 Q 270 398 188 432 Q 112 465 36 476"
            />
          </defs>

          {/* Subtle Stadium Floodlight Shimmer Dots on Left & Right Towers */}
          <circle
            cx="374"
            cy="206"
            r="34"
            fill="#F4C430"
            fillOpacity="0.14"
            filter="url(#sparkGlow)"
            className="animate-floodlight-pulse"
          />
          <circle
            cx="682"
            cy="198"
            r="34"
            fill="#F4C430"
            fillOpacity="0.14"
            filter="url(#sparkGlow)"
            className="animate-floodlight-pulse"
          />

          {/* Pulsing Titan Crimson Ripple Ring Around the Soaring Cricket Ball */}
          <circle
            cx="872"
            cy="112"
            r="16"
            fill="none"
            stroke="#E52534"
            className="animate-ball-ripple"
          />
          <circle
            cx="872"
            cy="112"
            r="16"
            fill="none"
            stroke="#F4C430"
            className="animate-ball-ripple"
            style={{ animationDelay: '1.3s' }}
          />

          {/* Glowing Gold Energy Spark Racing Up the Sixer Trajectory to the Ball */}
          <circle r="5" fill="#F4C430" filter="url(#sparkGlow)">
            <animateMotion dur="2.6s" repeatCount="indefinite" keyTimes="0;1" keySplines="0.25 0.1 0.25 1" calcMode="spline">
              <mpath href="#sixerArcPath" />
            </animateMotion>
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.82;1" dur="2.6s" repeatCount="indefinite" />
          </circle>

          {/* Subtle Ivory Spark Gliding Along the Left Bowling Flow Line */}
          <circle r="3.5" fill="#F7F3E8" filter="url(#sparkGlow)">
            <animateMotion dur="3.4s" repeatCount="indefinite">
              <mpath href="#leftDeliveryPath" />
            </animateMotion>
            <animate attributeName="opacity" values="0;0.85;0.85;0" keyTimes="0;0.2;0.8;1" dur="3.4s" repeatCount="indefinite" />
          </circle>
        </svg>
      </div>
    </div>
  );
};
