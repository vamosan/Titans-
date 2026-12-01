import React, { useState, useEffect } from 'react';
import { Sparkles, Flame } from 'lucide-react';

export interface TitansAcrosticItem {
  letter: string;
  word: string;
  tagline: string;
  accent: 'gold' | 'crimson';
}

export const TITANS_WORDPLAY: TitansAcrosticItem[] = [
  {
    letter: 'T',
    word: 'TIMBER',
    tagline: 'Stumps flying at dusk — 14 pace wickets & counting.',
    accent: 'crimson',
  },
  {
    letter: 'I',
    word: 'IMPACT',
    tagline: '237.93 SR six-hitting firepower when the pressure peaks.',
    accent: 'gold',
  },
  {
    letter: 'T',
    word: 'TOGETHER',
    tagline: '22 characters, one loud huddle, zero ego.',
    accent: 'gold',
  },
  {
    letter: 'A',
    word: 'ALL-OUT',
    tagline: 'Diving stops on the rope & Saturday Frankfurt nets.',
    accent: 'crimson',
  },
  {
    letter: 'N',
    word: 'NEVER QUIT',
    tagline: 'Need 18 off the final over? Hand us the bat.',
    accent: 'gold',
  },
  {
    letter: 'S',
    word: 'STADIUM NIGHTS',
    tagline: 'Turning every Sunday in Frankfurt into floodlight magic.',
    accent: 'crimson',
  },
];

const CRICKET_CALLS = [
  'MAXIMUM SIX!!',
  'TIMBER!! BOWLED!',
  'HOWZAT?! OUT!',
  'STRAIGHT OVER LONG-ON!',
  'TITAN MODE ON!',
];

export const TitansWordplayBar: React.FC = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % TITANS_WORDPLAY.length);
    }, 3000);
    return () => window.clearInterval(id);
  }, [paused]);

  const current = TITANS_WORDPLAY[activeIdx];

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="mt-5 rounded-2xl bg-[#181920]/90 border border-white/12 p-3 sm:p-3.5 backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {TITANS_WORDPLAY.map((item, idx) => {
          const active = idx === activeIdx;
          return (
            <button
              key={`${item.letter}-${idx}`}
              type="button"
              onMouseEnter={() => setActiveIdx(idx)}
              onClick={() => setActiveIdx(idx)}
              aria-label={`${item.letter} stands for ${item.word}`}
              className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl font-display text-xl sm:text-2xl leading-none flex items-center justify-center transition-all duration-200 cursor-pointer ${
                active
                  ? item.accent === 'crimson'
                    ? 'bg-[#E52534] text-white scale-110 -rotate-3 shadow-[0_8px_20px_rgba(229,37,52,0.45)]'
                    : 'bg-[#F4C430] text-[#111113] scale-110 -rotate-3 shadow-[0_8px_20px_rgba(244,196,48,0.4)]'
                  : 'bg-[#111217] text-[#F7F3E8]/65 hover:text-[#F7F3E8] border border-white/10 hover:border-[#F4C430]/50'
              }`}
            >
              {item.letter}
            </button>
          );
        })}

        <div className="hidden sm:block h-6 w-px bg-white/10 mx-1" />

        <div key={activeIdx} className="flex-1 min-w-[200px] pl-0.5">
          <div className="flex items-center gap-2">
            <span
              className={`font-marker text-base sm:text-lg leading-none ${
                current.accent === 'crimson' ? 'text-[#E52534]' : 'text-[#F4C430]'
              }`}
            >
              {current.word}
            </span>
            <span className="font-mono text-[10px] uppercase tracking-widest text-[#9BA2AE]">
              · TITANS DNA
            </span>
          </div>
          <p className="text-xs sm:text-[13px] text-[#F7F3E8]/85 mt-0.5 leading-snug">
            {current.tagline}
          </p>
        </div>
      </div>
    </div>
  );
};

export const HeroCricketMedallion: React.FC = () => {
  const [burst, setBurst] = useState<{ text: string; seq: number } | null>(null);
  const [callIdx, setCallIdx] = useState(0);

  const triggerCricketBurst = () => {
    const text = CRICKET_CALLS[callIdx % CRICKET_CALLS.length];
    setCallIdx((c) => c + 1);
    setBurst({ text, seq: Date.now() });
  };

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Interactive Orbital Cricket Medallion */}
      <button
        type="button"
        onClick={triggerCricketBurst}
        title="Tap to launch a Titan shot!"
        aria-label="Interactive Titans cricket animation — click for matchday callout"
        className="group relative w-[300px] h-[300px] sm:w-[370px] sm:h-[370px] lg:w-[400px] lg:h-[400px] flex items-center justify-center cursor-pointer focus:outline-none"
      >
        {/* Breathing Gold & Crimson Stadium Aura */}
        <div className="pointer-events-none absolute inset-8 rounded-full bg-gradient-to-tr from-[#E52534]/25 via-[#F4C430]/25 to-transparent blur-2xl animate-aura-breathe" />

        {/* Outer Rotating SVG Typographic Wordplay Ring + Orbiting Crimson Cricket Ball */}
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute inset-0 w-full h-full overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <path
              id="titansOrbitTextPath"
              d="M 200,200 m -172,0 a 172,172 0 1,1 344,0 a 172,172 0 1,1 -344,0"
            />
          </defs>

          {/* Subtle Dashed Wagon-Wheel Stadium Boundary Ring */}
          <circle
            cx="200"
            cy="200"
            r="148"
            fill="none"
            stroke="rgba(244, 196, 48, 0.28)"
            strokeWidth="1.5"
            strokeDasharray="6 8"
            className="animate-ring-spin-reverse"
          />

          {/* Slowly Rotating Circular Titans Wordplay Typography */}
          <g className="animate-ring-spin">
            <text
              fill="#F7F3E8"
              fillOpacity="0.62"
              fontSize="13.5"
              fontWeight="800"
              letterSpacing="4.6"
              fontFamily="'JetBrains Mono', monospace"
            >
              <textPath href="#titansOrbitTextPath" startOffset="0%">
                ✦ TITANS FRANKFURT ✦ BUILT FOR THE BIG OVER ✦ 22 BROTHERS ✦ PLAY FOR THE ROPES
              </textPath>
            </text>
          </g>

          {/* Orbiting Crimson Cricket Ball with White Stitched Seam */}
          <g className="animate-ring-spin-reverse">
            {/* Glowing Golden Comet Tail Behind the Ball */}
            <path
              d="M 200 52 A 148 148 0 0 1 255 63"
              fill="none"
              stroke="url(#ballTrail)"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="ballTrail" x1="200" y1="52" x2="255" y2="63" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F4C430" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#E52534" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Vivid Red Leather Cricket Ball */}
            <g transform="translate(200, 52)">
              <circle r="11.5" fill="#E52534" stroke="#141416" strokeWidth="2" />
              <circle r="11.5" fill="none" stroke="#F4C430" strokeWidth="1" strokeOpacity="0.6" />
              {/* Stitched White Seam */}
              <path
                d="M -7 -6 Q 0 0 7 6"
                stroke="#F7F3E8"
                strokeWidth="1.8"
                strokeDasharray="2.2 2"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="-3.5" cy="-3.5" r="2.2" fill="#FFFFFF" fillOpacity="0.28" />
            </g>
          </g>
        </svg>

        {/* Center Blended Celebrating Cricketer in Gold Sun Circle */}
        <div className="relative w-[245px] h-[245px] sm:w-[295px] sm:h-[295px] lg:w-[315px] lg:h-[315px] flex items-center justify-center animate-float-gentle transition-transform duration-300 group-hover:scale-105">
          <img
            src="/art/titans-editorial-victory.jpg"
            alt="Titans celebratory batter artwork"
            style={{
              WebkitMaskImage:
                'radial-gradient(circle at 50% 50%, #000 52%, transparent 88%)',
              maskImage:
                'radial-gradient(circle at 50% 50%, #000 52%, transparent 88%)',
            }}
            className="w-full h-full object-contain mix-blend-lighten pointer-events-none"
          />
        </div>

        {/* Click-Triggered Cricket Callout Burst ("MAXIMUM SIX!!", "TIMBER!!", etc.) */}
        {burst && (
          <div
            key={burst.seq}
            className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 z-30 animate-burst-pop"
          >
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#E52534] text-white border-2 border-[#F4C430] font-marker text-base sm:text-lg whitespace-nowrap shadow-[0_12px_30px_rgba(229,37,52,0.55)]">
              <Flame className="w-4 h-4 text-[#F4C430]" />
              <span>{burst.text}</span>
            </div>
          </div>
        )}
      </button>

      {/* Subtle Interactive Hint Chip Underneath */}
      <div className="-mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#191A20]/85 border border-white/10 font-mono text-[10.5px] text-[#9BA2AE]">
        <Sparkles className="w-3 h-3 text-[#F4C430]" />
        <span>TAP THE BALL FOR MATCHDAY HYPE · EST. 2022</span>
      </div>
    </div>
  );
};
