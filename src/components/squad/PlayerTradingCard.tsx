import React from 'react';
import { Crown, Shield, Camera, Sparkles, ArrowUpRight } from 'lucide-react';
import { TitanPlayer, PlayerRole } from '../../types/club';
import { getInitials, compressImageFile } from '../../utils/imageUtils';
import { HoloTiltWrapper } from './HoloTiltWrapper';

export const ROLE_META: Record<
  PlayerRole,
  { label: string; short: string; holoClass: string; accent: string; bgGlow: string }
> = {
  batter: {
    label: 'Batter',
    short: 'BAT',
    holoClass: 'titan-holo-cobalt',
    accent: '#60a5fa',
    bgGlow: 'from-[#1d5bff]/35 via-[#0c1638]/90 to-[#060913]',
  },
  fast_bowler: {
    label: 'Fast Bowler',
    short: 'PACE',
    holoClass: 'titan-holo-crimson',
    accent: '#ff6a17',
    bgGlow: 'from-[#ff6a17]/30 via-[#1a1126]/90 to-[#060913]',
  },
  pace_allrounder: {
    label: 'Pace All-Rounder',
    short: 'ALL',
    holoClass: 'titan-holo-emerald',
    accent: '#34d399',
    bgGlow: 'from-[#10b981]/28 via-[#0a1d2e]/90 to-[#060913]',
  },
  spin_allrounder: {
    label: 'Spin All-Rounder',
    short: 'SPIN AR',
    holoClass: 'titan-holo-violet',
    accent: '#a78bfa',
    bgGlow: 'from-[#8b5cf6]/30 via-[#141236]/90 to-[#060913]',
  },
  spin_bowler: {
    label: 'Spin Bowler',
    short: 'SPIN',
    holoClass: 'titan-holo-violet',
    accent: '#c084fc',
    bgGlow: 'from-[#7c3aed]/30 via-[#121132]/90 to-[#060913]',
  },
  wk_batter: {
    label: 'WK-Batter',
    short: 'WK',
    holoClass: 'titan-holo-gold',
    accent: '#f5c542',
    bgGlow: 'from-[#f5c542]/28 via-[#19162b]/90 to-[#060913]',
  },
};

export function getOverallRating(p: TitanPlayer): number {
  const { batting, bowling, fielding, clutch } = p.skills;
  return Math.round((batting + bowling + fielding + clutch) / 4);
}

interface PlayerTradingCardProps {
  player: TitanPlayer;
  onSelect: (player: TitanPlayer) => void;
  isAdmin?: boolean;
  onQuickPhotoUpload?: (player: TitanPlayer, photoUrl: string) => void;
}

export const PlayerTradingCard: React.FC<PlayerTradingCardProps> = ({
  player,
  onSelect,
  isAdmin,
  onQuickPhotoUpload,
}) => {
  const meta = ROLE_META[player.role];
  const isGoldTier = player.isCaptain || player.isViceCaptain || player.stats.mvpPoints >= 12;
  const holoClass = isGoldTier ? 'titan-holo-gold' : meta.holoClass;
  const accentColor = isGoldTier ? '#f5c542' : meta.accent;
  const ovr = getOverallRating(player);

  const handleQuickUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (!file || !onQuickPhotoUpload) return;
    try {
      const compressed = await compressImageFile(file, 540, 680, 0.84);
      onQuickPhotoUpload(player, compressed);
    } catch {
      alert('Could not process photo. Please try a JPG or PNG image.');
    }
  };

  // Pick the 3 most exciting headline numbers for this specific individual
  const primaryStats = (() => {
    if (player.stats.catches >= 8) {
      return [
        { k: 'CATCHES', v: String(player.stats.catches) },
        { k: 'RUNS', v: String(player.stats.runs) },
        { k: 'SR', v: player.stats.strikeRate ? player.stats.strikeRate.toFixed(0) : '—' },
      ];
    }
    if (player.stats.wickets >= 3) {
      return [
        { k: 'WKTS', v: String(player.stats.wickets) },
        { k: 'ECON', v: player.stats.economy ? player.stats.economy.toFixed(2) : '—' },
        { k: 'MVP', v: player.stats.mvpPoints.toFixed(1) },
      ];
    }
    if (player.stats.runs >= 30) {
      return [
        { k: 'RUNS', v: String(player.stats.runs) },
        { k: 'SR', v: player.stats.strikeRate.toFixed(0) },
        { k: 'SIXES', v: String(player.stats.sixes) },
      ];
    }
    return [
      { k: 'MAT', v: String(player.stats.matches) },
      { k: 'RUNS', v: String(player.stats.runs) },
      { k: 'MVP', v: player.stats.mvpPoints > 0 ? player.stats.mvpPoints.toFixed(1) : 'NEW' },
    ];
  })();

  return (
    <HoloTiltWrapper className="h-full">
      <div
        onClick={() => onSelect(player)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onSelect(player);
          }
        }}
        className={`titan-holo-rim ${holoClass} h-full cursor-pointer group`}
      >
        <div className="relative h-full rounded-[17.5px] bg-[#070b18] holo-foil-pattern overflow-hidden flex flex-col">
          {/* Portrait Stage */}
          <div className={`relative h-[230px] bg-gradient-to-b ${meta.bgGlow} overflow-hidden`}>
            {/* Oversized Watermark Jersey Number */}
            <div className="pointer-events-none absolute -right-2 -top-4 font-stadium text-[128px] leading-none text-white/[0.06] select-none">
              {String(player.jerseyNumber).padStart(2, '0')}
            </div>

            {/* Top Left Rating & Role Pill */}
            <div className="absolute top-3 left-3 z-20 flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-[#060913]/82 backdrop-blur-md border border-white/15">
              <span className="font-stadium text-[26px] leading-none text-white">{ovr}</span>
              <span
                className="text-[9px] font-mono font-extrabold tracking-widest uppercase mt-0.5"
                style={{ color: accentColor }}
              >
                {meta.short}
              </span>
            </div>

            {/* Top Right Leadership / Jersey Badge */}
            <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
              {player.isCaptain && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#f5c542] text-[#060913] text-[10px] font-mono font-black uppercase tracking-wider shadow">
                  <Crown className="w-3 h-3" />
                  CAPTAIN
                </span>
              )}
              {player.isViceCaptain && !player.isCaptain && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#38bdf8] text-[#060913] text-[10px] font-mono font-black uppercase tracking-wider shadow">
                  <Shield className="w-3 h-3" />
                  VC
                </span>
              )}
              <span className="px-2 py-1 rounded-lg bg-[#060913]/80 backdrop-blur-md border border-white/15 text-white font-mono text-[11px] font-bold">
                #{player.jerseyNumber}
              </span>
            </div>

            {/* Admin Quick Portrait Upload */}
            {isAdmin && onQuickPhotoUpload && (
              <label
                onClick={(e) => e.stopPropagation()}
                title="Upload player portrait"
                className="absolute bottom-3 right-3 z-30 w-9 h-9 rounded-full bg-[#f5c542] text-[#060913] hover:bg-white flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-110"
              >
                <Camera className="w-4 h-4" />
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleQuickUpload}
                />
              </label>
            )}

            {/* Player Photo or Bespoke Stadium Jersey Avatar */}
            {player.photoUrl ? (
              <img
                src={player.photoUrl}
                alt={player.name}
                style={{ objectPosition: `50% ${player.photoPosY ?? 22}%` }}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center pt-5 pb-4 px-4 relative">
                {/* Glowing Halo Behind Jersey Avatar */}
                <div
                  className="w-28 h-28 rounded-full blur-2xl opacity-45 absolute"
                  style={{ backgroundColor: accentColor }}
                />
                {/* Stylized Jersey Crest */}
                <div className="relative w-[108px] h-[108px] rounded-2xl bg-gradient-to-br from-[#1d5bff]/50 via-[#0d193d] to-[#060913] border-2 border-white/20 flex flex-col items-center justify-center shadow-2xl group-hover:scale-105 transition-transform duration-300">
                  <span className="text-[10px] font-mono font-bold tracking-[0.2em] uppercase text-[#f5c542]">
                    TITANS
                  </span>
                  <span className="font-stadium text-[44px] leading-none text-white mt-0.5">
                    {getInitials(player.name)}
                  </span>
                  <span className="text-[10px] font-mono text-white/60 mt-0.5">
                    NO. {String(player.jerseyNumber).padStart(2, '0')}
                  </span>
                </div>
                <span className="relative mt-3 text-[11px] font-mono uppercase tracking-[0.16em] text-white/65">
                  {player.battingStyle}
                </span>
              </div>
            )}

            {/* Bottom Gradient Fade into Card Info */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#070b18] via-[#070b18]/75 to-transparent" />
          </div>

          {/* Info Body */}
          <div className="p-4 pt-1 flex-1 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[10px] font-mono font-bold uppercase tracking-[0.16em]"
                  style={{ color: accentColor }}
                >
                  “{player.nickname}”
                </span>
                <span className="text-[10px] font-mono text-white/40">
                  EST. {player.joinedYear}
                </span>
              </div>

              <h3 className="font-stadium text-[26px] leading-[0.98] text-white mt-1 group-hover:text-[#f5c542] transition-colors truncate">
                {player.name}
              </h3>

              <p className="text-xs text-white/65 mt-1.5 line-clamp-2 leading-relaxed min-h-[34px]">
                {player.knownFor}
              </p>

              {/* Micro Badges */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {player.badges.slice(0, 2).map((b) => (
                  <span
                    key={b}
                    className="px-2 py-0.5 rounded-md bg-white/[0.06] border border-white/10 text-[10px] font-mono font-semibold text-white/80"
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Stat Trio + Dossier CTA */}
            <div className="mt-4 pt-3 border-t border-white/10">
              <div className="grid grid-cols-3 gap-1.5 text-center">
                {primaryStats.map((s) => (
                  <div
                    key={s.k}
                    className="rounded-lg bg-white/[0.04] border border-white/[0.06] py-1.5 px-1"
                  >
                    <div className="font-mono font-extrabold text-[15px] text-white leading-none">
                      {s.v}
                    </div>
                    <div className="text-[9px] font-mono uppercase tracking-wider text-white/45 mt-1">
                      {s.k}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] font-mono font-bold text-white/60 group-hover:text-[#f5c542] transition-colors">
                <span className="flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  Full Player Dossier
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </HoloTiltWrapper>
  );
};
