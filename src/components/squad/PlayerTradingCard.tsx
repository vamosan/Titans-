import React from 'react';
import { Crown, Shield, Camera, ArrowUpRight } from 'lucide-react';
import { TitanPlayer, PlayerRole } from '../../types/club';
import { getInitials, compressImageFile } from '../../utils/imageUtils';
import { HoloTiltWrapper } from './HoloTiltWrapper';

export const ROLE_META: Record<
  PlayerRole,
  { label: string; short: string; accent: string; chipBg: string; chipText: string }
> = {
  batter: {
    label: 'Batter',
    short: 'BAT',
    accent: '#00CF78',
    chipBg: '#00CF78',
    chipText: '#00554B',
  },
  fast_bowler: {
    label: 'Fast Bowler',
    short: 'PACE',
    accent: '#EB4545',
    chipBg: '#EB4545',
    chipText: '#ffffff',
  },
  pace_allrounder: {
    label: 'Pace All-Rounder',
    short: 'ALL',
    accent: '#CEEEC6',
    chipBg: '#CEEEC6',
    chipText: '#00554B',
  },
  spin_allrounder: {
    label: 'Spin All-Rounder',
    short: 'SPIN AR',
    accent: '#00CF78',
    chipBg: '#00554B',
    chipText: '#CEEEC6',
  },
  spin_bowler: {
    label: 'Spin Bowler',
    short: 'SPIN',
    accent: '#CEEEC6',
    chipBg: '#00554B',
    chipText: '#00CF78',
  },
  wk_batter: {
    label: 'WK-Batter',
    short: 'WK',
    accent: '#00CF78',
    chipBg: '#00CF78',
    chipText: '#00554B',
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
  const isStar = player.isCaptain || player.isViceCaptain || player.stats.mvpPoints >= 12;
  const accent = isStar ? '#00CF78' : meta.accent;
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
    <HoloTiltWrapper maxTilt={7} className="h-full">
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
        className={`group relative h-full rounded-[20px] bg-[#1e211e] border-2 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col ${
          isStar
            ? 'border-[#00CF78]/65 hover:border-[#00CF78] shadow-[0_14px_34px_rgba(0,207,120,0.14)]'
            : 'border-[#73836F]/35 hover:border-[#00CF78] shadow-[0_14px_30px_rgba(0,0,0,0.45)]'
        }`}
      >
        {/* Portrait Stage */}
        <div className="relative h-[215px] bg-[#141714] overflow-hidden">
          {/* Oversized Jersey Number Watermark */}
          <div className="pointer-events-none absolute -right-1 -top-3 font-display text-[124px] leading-none text-[#CEEEC6]/[0.055] select-none">
            {String(player.jerseyNumber).padStart(2, '0')}
          </div>

          {/* Top Left OVR Stamp */}
          <div className="absolute top-3 left-3 z-20 flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-[#181818]/92 border border-[#73836F]/40">
            <span className="font-display text-[26px] leading-none text-[#CEEEC6]">{ovr}</span>
            <span
              className="text-[10px] font-marker tracking-wider uppercase mt-0.5"
              style={{ color: accent }}
            >
              {meta.short}
            </span>
          </div>

          {/* Top Right Leadership / Jersey */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            {player.isCaptain && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#00CF78] text-[#00554B] font-marker text-xs -rotate-2">
                <Crown className="w-3 h-3" />
                CAPT
              </span>
            )}
            {player.isViceCaptain && !player.isCaptain && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#CEEEC6] text-[#00554B] font-marker text-xs rotate-2">
                <Shield className="w-3 h-3" />
                VC
              </span>
            )}
            <span className="px-2 py-1 rounded-lg bg-[#181818]/90 border border-[#73836F]/35 text-[#CEEEC6] font-mono text-[11px] font-bold">
              #{player.jerseyNumber}
            </span>
          </div>

          {/* Admin Quick Portrait Upload */}
          {isAdmin && onQuickPhotoUpload && (
            <label
              onClick={(e) => e.stopPropagation()}
              title="Upload player portrait"
              className="absolute bottom-3 right-3 z-30 w-9 h-9 rounded-full bg-[#00CF78] text-[#00554B] hover:bg-[#CEEEC6] flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-110"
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

          {/* Photo or Bespoke FC88 Jersey Badge */}
          {player.photoUrl ? (
            <img
              src={player.photoUrl}
              alt={player.name}
              style={{ objectPosition: `50% ${player.photoPosY ?? 22}%` }}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center pt-5 pb-3 px-4">
              <div
                className="relative w-[104px] h-[104px] rounded-2xl bg-[#00554B]/35 border-2 flex flex-col items-center justify-center transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2"
                style={{ borderColor: accent }}
              >
                <span className="font-marker text-[11px] text-[#00CF78] leading-none">
                  TITANS
                </span>
                <span className="font-display text-[44px] leading-none text-[#CEEEC6] mt-0.5">
                  {getInitials(player.name)}
                </span>
                <span className="font-mono text-[10px] text-[#73836F] mt-0.5">
                  NO.{String(player.jerseyNumber).padStart(2, '0')}
                </span>
              </div>
              <span className="mt-2.5 text-[11px] font-mono text-[#73836F]">
                {player.battingStyle}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1e211e] via-[#1e211e]/75 to-transparent" />
        </div>

        {/* Info Body */}
        <div className="p-4 pt-1 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-marker text-sm" style={{ color: accent }}>
                “{player.nickname}”
              </span>
              <span className="font-mono text-[10px] text-[#73836F]">
                EST. {player.joinedYear}
              </span>
            </div>

            <h3 className="font-display text-[26px] leading-[0.95] text-[#CEEEC6] mt-1 group-hover:text-[#00CF78] transition-colors truncate">
              {player.name}
            </h3>

            <p className="text-xs text-[#CEEEC6]/65 mt-1.5 line-clamp-2 leading-relaxed min-h-[34px]">
              {player.knownFor}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {player.badges.slice(0, 2).map((b) => (
                <span
                  key={b}
                  className="px-2 py-0.5 rounded-md bg-[#181818] border border-[#73836F]/35 text-[10px] font-mono font-bold text-[#CEEEC6]/80"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          {/* Bottom Stat Trio */}
          <div className="mt-4 pt-3 border-t border-dashed border-[#73836F]/35">
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {primaryStats.map((s) => (
                <div
                  key={s.k}
                  className="rounded-lg bg-[#161916] border border-[#73836F]/25 py-1.5 px-1"
                >
                  <div className="font-mono font-extrabold text-[14px] text-[#CEEEC6] leading-none">
                    {s.v}
                  </div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-[#73836F] mt-1">
                    {s.k}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-marker text-[#73836F] group-hover:text-[#00CF78] transition-colors">
              <span>OPEN PLAYER DOSSIER</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>
      </div>
    </HoloTiltWrapper>
  );
};
