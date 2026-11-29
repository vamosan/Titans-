import React from 'react';
import { Crown, Shield, Camera, ArrowUpRight } from 'lucide-react';
import { TitanPlayer, PlayerRole } from '../../types/club';
import { getInitials, compressImageFile } from '../../utils/imageUtils';
import { HoloTiltWrapper } from './HoloTiltWrapper';

export const ROLE_META: Record<
  PlayerRole,
  { label: string; short: string; accent: string }
> = {
  batter: { label: 'Batter', short: 'BAT', accent: '#F4C430' },
  fast_bowler: { label: 'Fast Bowler', short: 'PACE', accent: '#E52534' },
  pace_allrounder: { label: 'Pace All-Rounder', short: 'ALL', accent: '#F4C430' },
  spin_allrounder: { label: 'Spin All-Rounder', short: 'SPIN AR', accent: '#E52534' },
  spin_bowler: { label: 'Spin Bowler', short: 'SPIN', accent: '#C8CED6' },
  wk_batter: { label: 'WK-Batter', short: 'WK', accent: '#F4C430' },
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
  const accent = isStar ? '#F4C430' : meta.accent;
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
    <HoloTiltWrapper maxTilt={6} className="h-full">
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
        className={`group relative h-full rounded-[20px] bg-[#1D1E22] border-2 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col ${
          isStar
            ? 'border-[#F4C430]/70 hover:border-[#F4C430] shadow-[0_14px_34px_rgba(244,196,48,0.14)]'
            : 'border-white/12 hover:border-[#F4C430] shadow-[0_14px_30px_rgba(0,0,0,0.45)]'
        }`}
      >
        {/* Portrait Stage */}
        <div className="relative h-[210px] bg-[#121316] overflow-hidden">
          <div className="pointer-events-none absolute -right-1 -top-3 font-display text-[122px] leading-none text-[#F7F3E8]/[0.05] select-none">
            {String(player.jerseyNumber).padStart(2, '0')}
          </div>

          {/* OVR Stamp */}
          <div className="absolute top-3 left-3 z-20 flex flex-col items-center px-2.5 py-1.5 rounded-xl bg-[#141416]/92 border border-white/15">
            <span className="font-display text-[24px] leading-none text-[#F7F3E8]">{ovr}</span>
            <span
              className="text-[10px] font-marker tracking-wider uppercase mt-0.5"
              style={{ color: accent }}
            >
              {meta.short}
            </span>
          </div>

          {/* Role / Jersey */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
            {player.isCaptain && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F4C430] text-[#111113] font-marker text-xs -rotate-2">
                <Crown className="w-3 h-3" />
                CAPT
              </span>
            )}
            {player.isViceCaptain && !player.isCaptain && (
              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#E52534] text-white font-marker text-xs rotate-2">
                <Shield className="w-3 h-3" />
                VC
              </span>
            )}
            <span className="px-2 py-1 rounded-lg bg-[#141416]/90 border border-white/15 text-[#F7F3E8] font-mono text-[11px] font-bold">
              #{player.jerseyNumber}
            </span>
          </div>

          {/* Quick Portrait Upload */}
          {isAdmin && onQuickPhotoUpload && (
            <label
              onClick={(e) => e.stopPropagation()}
              title="Upload player portrait"
              className="absolute bottom-3 right-3 z-30 w-9 h-9 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center shadow-lg cursor-pointer transition-colors"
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
                className="relative w-[100px] h-[100px] rounded-2xl bg-gradient-to-br from-[#2a2b31] to-[#121316] border-2 flex flex-col items-center justify-center transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-2"
                style={{ borderColor: accent }}
              >
                <span className="font-marker text-[11px] text-[#E52534] leading-none">
                  TITANS
                </span>
                <span className="font-display text-[42px] leading-none text-[#F7F3E8] mt-0.5">
                  {getInitials(player.name)}
                </span>
                <span className="font-mono text-[10px] text-[#8E95A0] mt-0.5">
                  NO.{String(player.jerseyNumber).padStart(2, '0')}
                </span>
              </div>
              <span className="mt-2.5 text-[11px] font-mono text-[#8E95A0]">
                {player.battingStyle}
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#1D1E22] via-[#1D1E22]/75 to-transparent" />
        </div>

        {/* Info Body */}
        <div className="p-4 pt-1 flex-1 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="font-marker text-sm" style={{ color: accent }}>
                “{player.nickname}”
              </span>
              <span className="font-mono text-[10px] text-[#8E95A0]">
                EST. {player.joinedYear}
              </span>
            </div>

            <h3 className="font-display text-[25px] leading-[0.96] text-[#F7F3E8] mt-1 group-hover:text-[#F4C430] transition-colors truncate">
              {player.name}
            </h3>

            <p className="text-xs text-[#F7F3E8]/68 mt-1.5 line-clamp-2 leading-relaxed min-h-[34px]">
              {player.knownFor}
            </p>

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {player.badges.slice(0, 2).map((b) => (
                <span
                  key={b}
                  className="px-2 py-0.5 rounded-md bg-[#141416] border border-white/12 text-[10px] font-mono font-bold text-[#F7F3E8]/85"
                >
                  {b}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-dashed border-white/15">
            <div className="grid grid-cols-3 gap-1.5 text-center">
              {primaryStats.map((s) => (
                <div
                  key={s.k}
                  className="rounded-lg bg-[#141416] border border-white/10 py-1.5 px-1"
                >
                  <div className="font-mono font-extrabold text-[14px] text-[#F7F3E8] leading-none">
                    {s.v}
                  </div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-[#8E95A0] mt-1">
                    {s.k}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3 flex items-center justify-between text-xs font-marker text-[#8E95A0] group-hover:text-[#F4C430] transition-colors">
              <span>OPEN PLAYER DOSSIER</span>
              <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </div>
        </div>
      </div>
    </HoloTiltWrapper>
  );
};
