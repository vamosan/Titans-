import React, { useEffect, useState } from 'react';
import {
  X,
  Crown,
  Shield,
  Music,
  Quote,
  Sparkles,
  Zap,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  Award,
  Flame,
  Check,
} from 'lucide-react';
import { TitanPlayer } from '../../types/club';
import { ROLE_META, getOverallRating } from './PlayerTradingCard';
import { getInitials } from '../../utils/imageUtils';

interface PlayerDossierModalProps {
  player: TitanPlayer | null;
  allPlayers: TitanPlayer[];
  isAdmin: boolean;
  onClose: () => void;
  onNavigate: (player: TitanPlayer) => void;
  onEdit: (player: TitanPlayer) => void;
}

export const PlayerDossierModal: React.FC<PlayerDossierModalProps> = ({
  player,
  allPlayers,
  isAdmin,
  onClose,
  onNavigate,
  onEdit,
}) => {
  const [downloaded, setDownloaded] = useState(false);

  useEffect(() => {
    if (!player) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player, allPlayers]);

  if (!player) return null;

  const idx = allPlayers.findIndex((p) => p.id === player.id);
  const step = (delta: number) => {
    if (allPlayers.length === 0) return;
    const nextIdx = (idx + delta + allPlayers.length) % allPlayers.length;
    onNavigate(allPlayers[nextIdx]);
  };

  const meta = ROLE_META[player.role];
  const isGold = player.isCaptain || player.isViceCaptain || player.stats.mvpPoints >= 12;
  const accent = isGold ? '#f5c542' : meta.accent;
  const ovr = getOverallRating(player);

  // Canvas-generated high-res downloadable Player Poster Card for WhatsApp / Instagram
  const handleDownloadPoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finishRender = (img?: HTMLImageElement) => {
      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, 900, 1200);
      bg.addColorStop(0, '#0b1636');
      bg.addColorStop(0.5, '#070b18');
      bg.addColorStop(1, '#04060d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 900, 1200);

      // Gold / Cobalt Outer Frame
      ctx.strokeStyle = accent;
      ctx.lineWidth = 10;
      ctx.strokeRect(24, 24, 852, 1152);

      // Top Header Strip
      ctx.fillStyle = '#f5c542';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('TSGN TITANS · FRANKFURT CRICKET CLUB', 64, 92);

      // Giant Jersey Number Watermark
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.font = '900 280px sans-serif';
      ctx.fillText(`#${player.jerseyNumber}`, 470, 380);

      // OVR Rating Pill
      ctx.fillStyle = '#1d5bff';
      ctx.fillRect(64, 130, 130, 130);
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 68px sans-serif';
      ctx.fillText(String(ovr), 88, 210);
      ctx.fillStyle = '#f5c542';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(meta.short, 88, 244);

      // Avatar or Photo
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(240, 140, 420, 420, 28);
        ctx.clip();
        const scale = Math.max(420 / img.width, 420 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, 240 + (420 - w) / 2, 140 + (420 - h) / 2, w, h);
        ctx.restore();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(240, 140, 420, 420, 28);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#112255';
        ctx.beginPath();
        ctx.roundRect(270, 170, 360, 360, 32);
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 130px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getInitials(player.name), 450, 390);
        ctx.textAlign = 'left';
      }

      // Nickname & Name
      ctx.fillStyle = accent;
      ctx.font = 'bold 28px monospace';
      ctx.fillText(`“${player.nickname.toUpperCase()}”  ·  #${player.jerseyNumber}`, 64, 640);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 66px sans-serif';
      ctx.fillText(player.name.toUpperCase().slice(0, 24), 64, 718);

      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.font = '500 28px sans-serif';
      ctx.fillText(`${meta.label}  ·  ${player.battingStyle}  ·  ${player.bowlingStyle}`, 64, 766);

      // Stats Grid
      const statBoxes = [
        { k: 'MATCHES', v: String(player.stats.matches) },
        { k: 'RUNS', v: String(player.stats.runs) },
        { k: 'WICKETS', v: String(player.stats.wickets) },
        { k: 'MVP PTS', v: player.stats.mvpPoints.toFixed(1) },
      ];
      statBoxes.forEach((box, i) => {
        const bx = 64 + i * 198;
        ctx.fillStyle = 'rgba(255,255,255,0.06)';
        ctx.fillRect(bx, 820, 180, 145);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 820, 180, 145);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 52px monospace';
        ctx.fillText(box.v, bx + 20, 900);
        ctx.fillStyle = '#93c5fd';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(box.k, bx + 20, 940);
      });

      // Known For & Footer
      ctx.fillStyle = '#f5c542';
      ctx.font = 'italic 26px sans-serif';
      ctx.fillText(player.knownFor.slice(0, 58), 64, 1040);

      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`ID PASS: ${player.idPassNumber}   ·   EST. 2022   ·   TSGN TITANS`, 64, 1125);

      const link = document.createElement('a');
      link.download = `TSGN-Titans-${player.name.replace(/\s+/g, '-')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 2500);
    };

    if (player.photoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => finishRender(img);
      img.onerror = () => finishRender();
      img.src = player.photoUrl;
    } else {
      finishRender();
    }
  };

  // Diamond 4-Axis SVG Radar coordinates
  const radarCenter = 90;
  const maxR = 68;
  const rBat = (player.skills.batting / 100) * maxR;
  const rBowl = (player.skills.bowling / 100) * maxR;
  const rField = (player.skills.fielding / 100) * maxR;
  const rClutch = (player.skills.clutch / 100) * maxR;
  const polygonPoints = [
    `${radarCenter},${radarCenter - rBat}`,
    `${radarCenter + rBowl},${radarCenter}`,
    `${radarCenter},${radarCenter + rField}`,
    `${radarCenter - rClutch},${radarCenter}`,
  ].join(' ');

  return (
    <div
      className="fixed inset-0 z-[100] bg-[#040710]/88 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[1040px] max-h-[92vh] overflow-y-auto rounded-[28px] bg-[#080d1d] border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.9)] text-white"
      >
        {/* Top Bar Controls */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#080d1d]/92 backdrop-blur-md border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-[#1d5bff]/25 border border-[#1d5bff]/50 text-[#93c5fd] text-[11px] font-mono font-bold">
              {player.idPassNumber}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-white/45">
              TITAN {idx + 1} OF {allPlayers.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => step(-1)}
              title="Previous Titan"
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => step(1)}
              title="Next Titan"
              className="w-9 h-9 rounded-full bg-white/[0.06] hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {isAdmin && (
              <button
                onClick={() => onEdit(player)}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#f5c542] text-[#060913] text-xs font-extrabold hover:bg-[#ffd566] cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Titan
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Close dossier"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500/80 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-8 grid lg:grid-cols-12 gap-7">
          {/* Left Showcase Column */}
          <div className="lg:col-span-5 space-y-4">
            <div className={`titan-holo-rim ${isGold ? 'titan-holo-gold' : meta.holoClass}`}>
              <div className="rounded-[17.5px] bg-[#070b18] overflow-hidden">
                <div className={`relative h-[300px] sm:h-[340px] bg-gradient-to-b ${meta.bgGlow}`}>
                  <div className="pointer-events-none absolute right-2 top-0 font-stadium text-[150px] leading-none text-white/[0.06] select-none">
                    {String(player.jerseyNumber).padStart(2, '0')}
                  </div>

                  {/* Rating Box */}
                  <div className="absolute top-4 left-4 z-10 px-3 py-2 rounded-xl bg-[#060913]/85 border border-white/15 text-center">
                    <div className="font-stadium text-4xl leading-none text-white">{ovr}</div>
                    <div
                      className="text-[10px] font-mono font-extrabold uppercase tracking-widest mt-0.5"
                      style={{ color: accent }}
                    >
                      OVR · {meta.short}
                    </div>
                  </div>

                  {/* Role / Captain Badge */}
                  <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-1.5">
                    {player.isCaptain && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f5c542] text-[#060913] text-[11px] font-mono font-black">
                        <Crown className="w-3.5 h-3.5" />
                        CLUB CAPTAIN
                      </span>
                    )}
                    {player.isViceCaptain && !player.isCaptain && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#38bdf8] text-[#060913] text-[11px] font-mono font-black">
                        <Shield className="w-3.5 h-3.5" />
                        VICE-CAPTAIN
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-lg bg-[#060913]/80 border border-white/15 font-mono text-xs font-bold">
                      JERSEY #{player.jerseyNumber}
                    </span>
                  </div>

                  {player.photoUrl ? (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      style={{ objectPosition: `50% ${player.photoPosY ?? 22}%` }}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center">
                      <div
                        className="w-36 h-36 rounded-3xl bg-gradient-to-br from-[#1d5bff]/55 via-[#0d193d] to-[#060913] border-2 flex flex-col items-center justify-center shadow-2xl"
                        style={{ borderColor: accent }}
                      >
                        <span className="text-[11px] font-mono font-bold tracking-[0.22em] text-[#f5c542]">
                          TSGN TITANS
                        </span>
                        <span className="font-stadium text-[60px] leading-none text-white">
                          {getInitials(player.name)}
                        </span>
                        <span className="text-xs font-mono text-white/60">
                          #{String(player.jerseyNumber).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#070b18] to-transparent" />
                </div>

                {/* Bottom Card Meta */}
                <div className="p-5 pt-2 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {player.badges.map((badge) => (
                      <span
                        key={badge}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] font-mono font-bold text-[#f5c542]"
                      >
                        ✦ {badge}
                      </span>
                    ))}
                  </div>

                  <button
                    onClick={handleDownloadPoster}
                    className="w-full h-11 rounded-xl bg-[#1d5bff] hover:bg-[#346eff] text-white font-bold text-xs font-mono uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {downloaded ? (
                      <>
                        <Check className="w-4 h-4 text-[#c8ff3d]" />
                        Poster Saved — Ready for WhatsApp / IG!
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Download Shareable Player Card (PNG)
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Skill Diamond Radar Card */}
            <div className="rounded-2xl bg-white/[0.035] border border-white/10 p-4 flex items-center gap-4">
              <svg width="160" height="160" viewBox="0 0 180 180" className="shrink-0">
                {[0.33, 0.66, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={`90,${90 - maxR * scale} ${90 + maxR * scale},90 90,${90 + maxR * scale} ${90 - maxR * scale},90`}
                    fill="none"
                    stroke="rgba(255,255,255,0.12)"
                    strokeWidth="1"
                  />
                ))}
                <line x1="90" y1="22" x2="90" y2="158" stroke="rgba(255,255,255,0.1)" />
                <line x1="22" y1="90" x2="158" y2="90" stroke="rgba(255,255,255,0.1)" />
                <polygon
                  points={polygonPoints}
                  fill={`${accent}33`}
                  stroke={accent}
                  strokeWidth="2.5"
                />
                <text x="90" y="14" textAnchor="middle" fill="#93c5fd" fontSize="10" fontFamily="monospace" fontWeight="700">BAT</text>
                <text x="167" y="94" textAnchor="middle" fill="#ff6a17" fontSize="10" fontFamily="monospace" fontWeight="700">BWL</text>
                <text x="90" y="174" textAnchor="middle" fill="#34d399" fontSize="10" fontFamily="monospace" fontWeight="700">FLD</text>
                <text x="13" y="94" textAnchor="middle" fill="#f5c542" fontSize="10" fontFamily="monospace" fontWeight="700">CLU</text>
              </svg>

              <div className="flex-1 space-y-2.5">
                {[
                  { label: 'Batting', val: player.skills.batting, color: '#60a5fa' },
                  { label: 'Bowling', val: player.skills.bowling, color: '#ff6a17' },
                  { label: 'Fielding', val: player.skills.fielding, color: '#34d399' },
                  { label: 'Clutch', val: player.skills.clutch, color: '#f5c542' },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-white/65">{s.label}</span>
                      <span className="font-extrabold text-white">{s.val}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/10 mt-1 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${s.val}%`, backgroundColor: s.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Dossier Details Column */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                <span style={{ color: accent }} className="font-extrabold uppercase tracking-[0.18em]">
                  “{player.nickname}”
                </span>
                <span className="text-white/30">·</span>
                <span className="text-white/60">{meta.label}</span>
                <span className="text-white/30">·</span>
                <span className="text-white/60">Titan Since {player.joinedYear}</span>
              </div>

              <h2 className="font-stadium text-[44px] sm:text-[56px] leading-[0.9] text-white mt-1.5">
                {player.name}
              </h2>

              <div className="mt-3 flex flex-wrap gap-2 text-xs text-white/75">
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">
                  🏏 {player.battingStyle}
                </span>
                <span className="px-3 py-1 rounded-full bg-white/[0.06] border border-white/10">
                  ⚡ {player.bowlingStyle}
                </span>
              </div>

              <p className="mt-4 text-sm sm:text-[15px] text-white/78 leading-relaxed">
                {player.bio}
              </p>
            </div>

            {/* Teammate Quote Callout */}
            <div className="rounded-2xl bg-gradient-to-r from-[#1d5bff]/20 via-[#1d5bff]/8 to-transparent border-l-4 border-[#f5c542] p-4">
              <div className="flex items-start gap-3">
                <Quote className="w-5 h-5 text-[#f5c542] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#f5c542] font-bold">
                    Dressing Room Verdict
                  </div>
                  <p className="text-sm sm:text-[15px] italic text-white/90 mt-1">
                    {player.teammateQuote}
                  </p>
                </div>
              </div>
            </div>

            {/* 2026 Season Numbers */}
            <div>
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-[0.16em] text-[#93c5fd] mb-3">
                <Flame className="w-4 h-4 text-[#ff6a17]" />
                Ruchi Masters T20 · 2026 Campaign Stats
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  { label: 'Matches', val: player.stats.matches },
                  { label: 'Runs', val: player.stats.runs },
                  { label: 'Highest', val: player.stats.highestScore },
                  { label: 'Strike Rate', val: player.stats.strikeRate ? player.stats.strikeRate.toFixed(1) : '—' },
                  { label: '4s / 6s', val: `${player.stats.fours} / ${player.stats.sixes}` },
                  { label: 'Wickets', val: player.stats.wickets },
                  { label: 'Best / Econ', val: `${player.stats.bestBowling} · ${player.stats.economy || '—'}` },
                  { label: 'Catches / RO', val: `${player.stats.catches} / ${player.stats.runOuts}` },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-white/[0.04] border border-white/10 p-3"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wider text-white/45">
                      {item.label}
                    </div>
                    <div className="font-mono font-extrabold text-lg text-white mt-1">
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Personality & Locker Room Trivia Grid */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white/[0.035] border border-white/10 p-4">
                <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#60a5fa]">
                  <Zap className="w-3.5 h-3.5" />
                  Signature Weapon
                </div>
                <p className="text-sm text-white/85 mt-1.5 font-medium">
                  {player.signatureShotOrBall}
                </p>
              </div>

              <div className="rounded-2xl bg-white/[0.035] border border-white/10 p-4">
                <div className="flex items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#f5c542]">
                  <Music className="w-3.5 h-3.5" />
                  Walkout Anthem
                </div>
                <p className="text-sm text-white/85 mt-1.5 font-medium">
                  {player.walkoutAnthem}
                </p>
              </div>

              <div className="sm:col-span-2 rounded-2xl bg-white/[0.035] border border-white/10 p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#f5c542]/15 text-[#f5c542] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#f5c542]">
                    Locker Room Fun Fact
                  </div>
                  <p className="text-sm text-white/80 mt-0.5">{player.funFact}</p>
                </div>
              </div>
            </div>

            {/* MVP Pill */}
            <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs font-mono text-white/55">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#f5c542]" />
                Season MVP Index:{' '}
                <strong className="text-white text-sm">{player.stats.mvpPoints.toFixed(2)} pts</strong>
              </span>
              <span>Use ← / → keys to flip squad</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
