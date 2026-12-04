import React, { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Shield,
  ArrowUpRight,
  Users,
  Sparkles,
  Mouse,
} from 'lucide-react';
import { TitanPlayer } from '../../types/club';
import { ROLE_META, getOverallRating } from './PlayerTradingCard';
import { TitansJerseyArt } from './TitansJerseyArt';

interface SquadCoverflowCarouselProps {
  players: TitanPlayer[];
  onSelectPlayer: (player: TitanPlayer) => void;
  onOpenFullSquad: () => void;
  onOpenXIBuilder: () => void;
}

type RoleFilter = 'all' | 'batters' | 'bowlers' | 'allrounders' | 'keepers';

const ROLE_TABS: { id: RoleFilter; label: string }[] = [
  { id: 'all', label: 'ALL SQUAD' },
  { id: 'batters', label: 'BATTERS' },
  { id: 'bowlers', label: 'BOWLERS' },
  { id: 'allrounders', label: 'ALL-ROUNDERS' },
  { id: 'keepers', label: 'KEEPERS' },
];

export const SquadCoverflowCarousel: React.FC<SquadCoverflowCarouselProps> = ({
  players,
  onSelectPlayer,
  onOpenFullSquad,
  onOpenXIBuilder,
}) => {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const dragStartX = useRef<number | null>(null);
  const didDragRef = useRef(false);
  const wheelLockUntilRef = useRef(0);
  const wheelAccumRef = useRef(0);

  // Keep Captain / real-photo players at the front so the carousel opens with impact
  const filtered = useMemo(() => {
    const base =
      roleFilter === 'all'
        ? players
        : roleFilter === 'batters'
        ? players.filter((p) => p.role === 'batter' || p.role === 'wk_batter')
        : roleFilter === 'bowlers'
        ? players.filter((p) => p.role === 'fast_bowler' || p.role === 'spin_bowler')
        : roleFilter === 'allrounders'
        ? players.filter((p) => p.role === 'pace_allrounder' || p.role === 'spin_allrounder')
        : players.filter((p) => p.role === 'wk_batter' || p.isWicketKeeper);
    return [...base].sort((a, b) => {
      if (a.photoUrl && !b.photoUrl) return -1;
      if (!a.photoUrl && b.photoUrl) return 1;
      if (a.isCaptain && !b.isCaptain) return -1;
      if (!a.isCaptain && b.isCaptain) return 1;
      return b.stats.mvpPoints - a.stats.mvpPoints || a.jerseyNumber - b.jerseyNumber;
    });
  }, [players, roleFilter]);

  const count = filtered.length;
  const safeIndex = count > 0 ? ((activeIndex % count) + count) % count : 0;
  const centerPlayer = filtered[safeIndex];

  const step = useCallback(
    (delta: number) => {
      if (count <= 1) return;
      setActiveIndex((prev) => (prev + delta + count) % count);
    },
    [count]
  );

  // Mouse wheel (vertical or horizontal trackpad) spins the 3D Coverflow smoothly
  useEffect(() => {
    const el = stageRef.current;
    if (!el || count <= 1) return;

    const onWheel = (e: WheelEvent) => {
      const primaryDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(primaryDelta) < 2) return;

      e.preventDefault();

      const now = Date.now();
      if (now < wheelLockUntilRef.current) return;

      wheelAccumRef.current += primaryDelta;
      if (Math.abs(wheelAccumRef.current) >= 36) {
        step(wheelAccumRef.current > 0 ? 1 : -1);
        wheelAccumRef.current = 0;
        wheelLockUntilRef.current = now + 175;
      }
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [count, step]);

  const handleRoleChange = (next: RoleFilter) => {
    setRoleFilter(next);
    setActiveIndex(0);
  };

  // Compute circular shortest signed offset in [-floor(n/2), +floor(n/2)]
  const getSignedOffset = (idx: number) => {
    let diff = idx - safeIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  if (!centerPlayer) return null;

  return (
    <section className="relative px-5 sm:px-8 lg:px-12 pt-4 pb-10 overflow-hidden">
      <div className="max-w-[1060px] mx-auto">
        {/* Header + Role Filter Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 font-marker text-lg sm:text-xl text-[#E52534]">
              <Sparkles className="w-4 h-4 text-[#F4C430]" />
              <span>INTERACTIVE SQUAD SELECTOR · {players.length} TITANS</span>
            </div>
            <h2 className="font-display text-[40px] sm:text-[54px] leading-[0.88] text-[#F7F3E8] mt-1">
              MEET THE <span className="text-[#F4C430]">SQUAD</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {ROLE_TABS.map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleRoleChange(tab.id)}
                  className={`px-3 py-1.5 rounded-xl font-marker text-xs sm:text-sm tracking-wide transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F4C430] text-[#111113] shadow-md'
                      : 'bg-[#191A20] text-[#F7F3E8]/75 hover:text-[#F7F3E8] border border-white/10 hover:border-white/25'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3D Coverflow Carousel Stage */}
        <div
          ref={stageRef}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              step(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              step(-1);
            }
          }}
          onMouseDown={(e) => {
            dragStartX.current = e.clientX;
            didDragRef.current = false;
          }}
          onMouseMove={(e) => {
            if (dragStartX.current === null) return;
            const dx = e.clientX - dragStartX.current;
            if (Math.abs(dx) > 48) {
              didDragRef.current = true;
              step(dx < 0 ? 1 : -1);
              dragStartX.current = e.clientX;
            }
          }}
          onMouseUp={() => {
            dragStartX.current = null;
          }}
          onMouseLeave={() => {
            dragStartX.current = null;
          }}
          className="relative rounded-[28px] bg-[#0D0E12] border border-white/12 px-3 sm:px-6 pt-6 pb-6 overflow-hidden shadow-[0_28px_80px_rgba(0,0,0,0.75)] focus:outline-none focus:border-[#F4C430]/50 cursor-grab active:cursor-grabbing"
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0].clientX;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchStartX.current;
            if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1);
            touchStartX.current = null;
          }}
        >
          {/* Ambient Center Stadium Spotlight + Giant Watermark */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-[480px] h-[300px] rounded-full bg-[#F4C430]/12 blur-[110px]" />
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[360px] h-[180px] rounded-full bg-[#E52534]/12 blur-[100px]" />
            <div className="absolute inset-x-0 top-4 text-center font-display text-[140px] sm:text-[210px] leading-none text-white/[0.03] select-none tracking-tight">
              #{String(centerPlayer.jerseyNumber).padStart(2, '0')}
            </div>
          </div>

          {/* Left / Right Navigation Arrows */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous Titan"
                className="absolute left-3 sm:left-5 top-[46%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-[#191A20]/90 hover:bg-[#F4C430] text-[#F4C430] hover:text-[#111113] border border-white/15 hover:border-[#F4C430] flex items-center justify-center shadow-xl transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next Titan"
                className="absolute right-3 sm:right-5 top-[46%] -translate-y-1/2 z-40 w-11 h-11 rounded-full bg-[#191A20]/90 hover:bg-[#F4C430] text-[#F4C430] hover:text-[#111113] border border-white/15 hover:border-[#F4C430] flex items-center justify-center shadow-xl transition-all hover:scale-105 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* 3D Perspective Track */}
          <div
            className="relative h-[375px] sm:h-[420px] flex items-center justify-center"
            style={{ perspective: '1300px' }}
          >
            {filtered.map((player, idx) => {
              const offset = getSignedOffset(idx);
              const abs = Math.abs(offset);
              if (abs > 2) return null;

              const isCenter = offset === 0;
              const meta = ROLE_META[player.role];
              const ovr = getOverallRating(player);
              const isPngCutout = Boolean(player.photoUrl?.toLowerCase().endsWith('.png'));

              // Coverflow geometry
              const translateX =
                offset === 0
                  ? 0
                  : offset === -1
                  ? -66
                  : offset === 1
                  ? 66
                  : offset === -2
                  ? -120
                  : 120;
              const scale = isCenter ? 1 : abs === 1 ? 0.83 : 0.68;
              const rotateY = offset === 0 ? 0 : offset < 0 ? 22 : -22;
              const opacity = isCenter ? 1 : abs === 1 ? 0.78 : 0.42;
              const zIndex = isCenter ? 30 : abs === 1 ? 20 : 10;

              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => {
                    if (didDragRef.current) {
                      didDragRef.current = false;
                      return;
                    }
                    if (isCenter) onSelectPlayer(player);
                    else setActiveIndex(idx);
                  }}
                  style={{
                    transform: `translateX(${translateX}%) scale(${scale}) rotateY(${rotateY}deg)`,
                    opacity,
                    zIndex,
                    transition:
                      'transform 0.48s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease, border-color 0.25s ease',
                  }}
                  className={`absolute w-[248px] sm:w-[290px] h-[350px] sm:h-[395px] rounded-[24px] text-left overflow-hidden flex flex-col justify-between cursor-pointer select-none ${
                    abs === 2 ? 'hidden md:flex' : 'flex'
                  } ${
                    isCenter
                      ? 'bg-gradient-to-b from-[#171922] via-[#12131A] to-[#0D0E12] border-2 border-[#F4C430] shadow-[0_24px_65px_rgba(244,196,48,0.22)]'
                      : 'bg-[#15171F] border border-white/12 hover:border-[#F4C430]/60 shadow-[0_18px_40px_rgba(0,0,0,0.65)]'
                  }`}
                >
                  {/* Card Top Bar */}
                  <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-3.5">
                    <div className="flex items-center gap-1.5">
                      {player.isCaptain ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F4C430] text-[#111113] font-marker text-[11px]">
                          <Crown className="w-3 h-3" /> CAPT
                        </span>
                      ) : player.isViceCaptain ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E52534] text-white font-marker text-[11px]">
                          <Shield className="w-3 h-3" /> VC
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-md bg-white/10 font-mono text-[10px] font-bold text-[#F7F3E8]">
                          {meta.short}
                        </span>
                      )}
                      <span className="font-mono text-xs font-extrabold text-[#9BA2AE]">
                        #{String(player.jerseyNumber).padStart(2, '0')}
                      </span>
                    </div>

                    <div className="px-2 py-0.5 rounded-lg bg-[#0D0E12]/90 border border-[#F4C430]/35 font-mono text-[11px] font-extrabold text-[#F4C430]">
                      {ovr} OVR
                    </div>
                  </div>

                  {/* Player Visual Stage */}
                  <div className="relative flex-1 flex items-end justify-center overflow-hidden px-3">
                    <div className="pointer-events-none absolute inset-x-0 top-1 text-center font-display text-[92px] leading-none text-white/[0.04]">
                      {String(player.jerseyNumber).padStart(2, '0')}
                    </div>

                    {player.photoUrl ? (
                      isPngCutout ? (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          className="relative z-10 h-[215px] sm:h-[245px] w-auto object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
                        />
                      ) : (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          style={{ objectPosition: `50% ${player.photoPosY ?? 15}%` }}
                          className="relative z-10 w-full h-[210px] sm:h-[235px] object-cover rounded-xl"
                        />
                      )
                    ) : (
                      <div className="relative z-10 pb-2">
                        <TitansJerseyArt
                          name={player.name}
                          jerseyNumber={player.jerseyNumber}
                          accent={meta.accent}
                          className="w-[185px] h-[185px] sm:w-[205px] sm:h-[205px] drop-shadow-[0_18px_28px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#0D0E12] to-transparent z-10" />
                  </div>

                  {/* Card Footer Info */}
                  <div className="relative z-20 px-4 pb-4 pt-2 bg-[#0D0E12] border-t border-white/10">
                    <div className="flex items-baseline justify-between gap-2">
                      <div className="font-display text-2xl sm:text-[26px] leading-none text-[#F7F3E8] truncate">
                        {player.name}
                      </div>
                      {isCenter && (
                        <ArrowUpRight className="w-4 h-4 text-[#F4C430] shrink-0" />
                      )}
                    </div>
                    <div className="font-marker text-xs text-[#F4C430] mt-0.5 truncate">
                      “{player.nickname}” · {meta.label}
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-1.5 text-center">
                      <div className="rounded-lg bg-[#161820] py-1 px-1.5">
                        <div className="font-mono font-extrabold text-xs text-[#F7F3E8]">
                          {player.stats.runs}
                        </div>
                        <div className="font-mono text-[8.5px] text-[#9BA2AE]">RUNS</div>
                      </div>
                      <div className="rounded-lg bg-[#161820] py-1 px-1.5">
                        <div className="font-mono font-extrabold text-xs text-[#E52534]">
                          {player.stats.wickets}
                        </div>
                        <div className="font-mono text-[8.5px] text-[#9BA2AE]">WKTS</div>
                      </div>
                      <div className="rounded-lg bg-[#161820] py-1 px-1.5">
                        <div className="font-mono font-extrabold text-xs text-[#F4C430]">
                          {player.stats.mvpPoints.toFixed(1)}
                        </div>
                        <div className="font-mono text-[8.5px] text-[#9BA2AE]">MVP</div>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Bottom Controls + Quick Actions */}
          <div className="relative z-20 mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 font-mono text-xs text-[#9BA2AE]">
              <span className="text-[#F4C430] font-extrabold">
                {String(safeIndex + 1).padStart(2, '0')}
              </span>
              <span>/</span>
              <span>{String(count).padStart(2, '0')}</span>
              <span className="text-white/25">·</span>
              <span className="inline-flex items-center gap-1.5 text-[#F7F3E8] font-bold">
                <Mouse className="w-3.5 h-3.5 text-[#F4C430] shrink-0" />
                <span>Scroll mouse wheel, drag, or use arrows</span>
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenXIBuilder}
                className="fc-pill fc-pill-crimson px-4 h-9 text-sm"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>PICK PLAYING XI</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectPlayer(centerPlayer)}
                className="fc-pill fc-pill-gold px-4 h-9 text-sm"
              >
                <span>OPEN DOSSIER</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenFullSquad}
                className="fc-pill fc-pill-ghost px-4 h-9 text-sm"
              >
                <Users className="w-3.5 h-3.5" />
                <span>FULL LOCKER ROOM</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
