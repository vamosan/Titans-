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
  const ovr = getOverallRating(player);

  // Canvas-generated high-res downloadable Player Poster Card in FC88 Titans style
  const handleDownloadPoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finishRender = (img?: HTMLImageElement) => {
      // Charcoal chalkboard background
      ctx.fillStyle = '#181818';
      ctx.fillRect(0, 0, 900, 1200);

      // Left neon green FC88 rail accent
      ctx.fillStyle = '#00CF78';
      ctx.fillRect(0, 0, 32, 1200);

      // Border frame
      ctx.strokeStyle = '#00CF78';
      ctx.lineWidth = 6;
      ctx.strokeRect(56, 36, 808, 1128);

      // Top Header Strip
      ctx.fillStyle = '#00CF78';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('THIS IS TITANS · FRANKFURT CRICKET CLUB', 88, 102);

      // Giant Jersey Watermark
      ctx.fillStyle = 'rgba(206,238,198,0.06)';
      ctx.font = '900 280px sans-serif';
      ctx.fillText(`#${player.jerseyNumber}`, 470, 390);

      // OVR Box
      ctx.fillStyle = '#00CF78';
      ctx.fillRect(88, 138, 132, 132);
      ctx.fillStyle = '#00554B';
      ctx.font = '900 68px sans-serif';
      ctx.fillText(String(ovr), 112, 218);
      ctx.font = 'bold 22px monospace';
      ctx.fillText(meta.short, 112, 252);

      // Photo or Avatar
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(260, 148, 400, 400, 28);
        ctx.clip();
        const scale = Math.max(400 / img.width, 400 / img.height);
        const w = img.width * scale;
        const h = img.height * scale;
        ctx.drawImage(img, 260 + (400 - w) / 2, 148 + (400 - h) / 2, w, h);
        ctx.restore();
        ctx.strokeStyle = '#00CF78';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(260, 148, 400, 400, 28);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#00554B';
        ctx.beginPath();
        ctx.roundRect(280, 168, 360, 360, 32);
        ctx.fill();
        ctx.strokeStyle = '#00CF78';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = '#CEEEC6';
        ctx.font = '900 132px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(getInitials(player.name), 460, 392);
        ctx.textAlign = 'left';
      }

      // Nickname & Name
      ctx.fillStyle = '#00CF78';
      ctx.font = 'bold 30px monospace';
      ctx.fillText(`HELLO! MEET “${player.nickname.toUpperCase()}”  ·  #${player.jerseyNumber}`, 88, 636);

      ctx.fillStyle = '#CEEEC6';
      ctx.font = '900 66px sans-serif';
      ctx.fillText(player.name.toUpperCase().slice(0, 23), 88, 714);

      ctx.fillStyle = '#73836F';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`${meta.label}  ·  ${player.battingStyle}  ·  ${player.bowlingStyle}`, 88, 762);

      // Stats Grid
      const statBoxes = [
        { k: 'MATCHES', v: String(player.stats.matches) },
        { k: 'RUNS', v: String(player.stats.runs) },
        { k: 'WICKETS', v: String(player.stats.wickets) },
        { k: 'MVP PTS', v: player.stats.mvpPoints.toFixed(1) },
      ];
      statBoxes.forEach((box, i) => {
        const bx = 88 + i * 190;
        ctx.fillStyle = '#222522';
        ctx.fillRect(bx, 816, 174, 142);
        ctx.strokeStyle = '#73836F';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 816, 174, 142);
        ctx.fillStyle = '#CEEEC6';
        ctx.font = '900 50px monospace';
        ctx.fillText(box.v, bx + 18, 896);
        ctx.fillStyle = '#00CF78';
        ctx.font = 'bold 19px monospace';
        ctx.fillText(box.k, bx + 18, 936);
      });

      // Known For & Footer
      ctx.fillStyle = '#EB4545';
      ctx.font = 'italic 26px sans-serif';
      ctx.fillText(player.knownFor.slice(0, 56), 88, 1034);

      ctx.fillStyle = '#73836F';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`TITANSCRICKET.EU   ·   EST. 2022   ·   ${player.idPassNumber}`, 88, 1118);

      const link = document.createElement('a');
      link.download = `Titans-${player.name.replace(/\s+/g, '-')}.png`;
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

  // Diamond 4-Axis SVG Radar
  const radarCenter = 90;
  const maxR = 66;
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
      className="fixed inset-0 z-[105] bg-[#121212]/88 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[1020px] max-h-[92vh] overflow-y-auto rounded-[28px] chalk-grain border-2 border-[#73836F]/40 shadow-[0_32px_90px_rgba(0,0,0,0.9)] text-[#CEEEC6]"
      >
        {/* Top Bar Controls */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 px-5 sm:px-7 py-4 bg-[#181818]/95 backdrop-blur-md border-b border-dashed border-[#73836F]/35">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-[#00554B] text-[#CEEEC6] text-[11px] font-mono font-bold">
              {player.idPassNumber}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#73836F]">
              TITAN {idx + 1} OF {allPlayers.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => step(-1)}
              title="Previous Titan"
              className="w-9 h-9 rounded-full bg-[#222522] hover:bg-[#00CF78] hover:text-[#00554B] border border-[#73836F]/35 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => step(1)}
              title="Next Titan"
              className="w-9 h-9 rounded-full bg-[#222522] hover:bg-[#00CF78] hover:text-[#00554B] border border-[#73836F]/35 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {isAdmin && (
              <button
                onClick={() => onEdit(player)}
                className="fc-pill fc-pill-mint px-3.5 h-9 text-sm"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT TITAN</span>
              </button>
            )}

            {/* Signature FC88 Neon Green Circular Close Button */}
            <button
              onClick={onClose}
              aria-label="Close dossier"
              className="w-10 h-10 rounded-full bg-[#00CF78] text-[#00554B] hover:scale-110 flex items-center justify-center transition-transform cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-8 grid lg:grid-cols-12 gap-8">
          {/* Left Column: Cutout Card + Radar */}
          <div className="lg:col-span-5 space-y-5">
            <div className="relative rounded-3xl bg-[#141714] border-2 border-[#00CF78]/55 overflow-hidden">
              <div className="relative h-[290px] sm:h-[325px]">
                <div className="pointer-events-none absolute right-2 top-0 font-display text-[150px] leading-none text-[#CEEEC6]/[0.05] select-none">
                  {String(player.jerseyNumber).padStart(2, '0')}
                </div>

                {/* OVR */}
                <div className="absolute top-4 left-4 z-10 px-3 py-2 rounded-xl bg-[#00CF78] text-[#00554B] text-center">
                  <div className="font-display text-4xl leading-none">{ovr}</div>
                  <div className="font-marker text-[11px] leading-none mt-0.5">{meta.short}</div>
                </div>

                {/* Badges */}
                <div className="absolute top-4 right-4 z-10 flex flex-col items-end gap-1.5">
                  {player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#00CF78] text-[#00554B] font-marker text-xs -rotate-2">
                      <Crown className="w-3.5 h-3.5" />
                      CLUB CAPTAIN
                    </span>
                  )}
                  {player.isViceCaptain && !player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#CEEEC6] text-[#00554B] font-marker text-xs rotate-1">
                      <Shield className="w-3.5 h-3.5" />
                      VICE-CAPTAIN
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-lg bg-[#181818]/90 border border-[#73836F]/40 font-mono text-xs font-bold text-[#CEEEC6]">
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
                    <div className="w-36 h-36 rounded-3xl bg-[#00554B]/40 border-2 border-[#00CF78] flex flex-col items-center justify-center shadow-xl">
                      <span className="font-marker text-xs text-[#00CF78]">TITANS</span>
                      <span className="font-display text-[60px] leading-none text-[#CEEEC6]">
                        {getInitials(player.name)}
                      </span>
                      <span className="font-mono text-xs text-[#73836F]">
                        #{String(player.jerseyNumber).padStart(2, '0')}
                      </span>
                    </div>
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#141714] to-transparent" />
              </div>

              <div className="p-4 pt-2 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {player.badges.map((badge) => (
                    <span
                      key={badge}
                      className="px-2.5 py-1 rounded-lg bg-[#222522] border border-[#73836F]/35 text-[11px] font-mono font-bold text-[#00CF78]"
                    >
                      ✦ {badge}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handleDownloadPoster}
                  className="fc-pill fc-pill-green w-full h-11 text-base"
                >
                  {downloaded ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>POSTER SAVED FOR WHATSAPP / IG!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>DOWNLOAD PLAYER CARD (PNG)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 4-Axis Skill Diamond */}
            <div className="rounded-2xl bg-[#1e211e] border border-[#73836F]/35 p-4 flex items-center gap-4">
              <svg width="156" height="156" viewBox="0 0 180 180" className="shrink-0">
                {[0.33, 0.66, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={`90,${90 - maxR * scale} ${90 + maxR * scale},90 90,${90 + maxR * scale} ${90 - maxR * scale},90`}
                    fill="none"
                    stroke="rgba(115,131,111,0.35)"
                    strokeWidth="1.2"
                  />
                ))}
                <line x1="90" y1="22" x2="90" y2="158" stroke="rgba(115,131,111,0.25)" />
                <line x1="22" y1="90" x2="158" y2="90" stroke="rgba(115,131,111,0.25)" />
                <polygon
                  points={polygonPoints}
                  fill="rgba(0,207,120,0.25)"
                  stroke="#00CF78"
                  strokeWidth="2.5"
                />
                <text x="90" y="14" textAnchor="middle" fill="#00CF78" fontSize="10" fontFamily="monospace" fontWeight="700">BAT</text>
                <text x="167" y="94" textAnchor="middle" fill="#EB4545" fontSize="10" fontFamily="monospace" fontWeight="700">BWL</text>
                <text x="90" y="174" textAnchor="middle" fill="#CEEEC6" fontSize="10" fontFamily="monospace" fontWeight="700">FLD</text>
                <text x="13" y="94" textAnchor="middle" fill="#00CF78" fontSize="10" fontFamily="monospace" fontWeight="700">CLU</text>
              </svg>

              <div className="flex-1 space-y-2.5">
                {[
                  { label: 'Batting', val: player.skills.batting, color: '#00CF78' },
                  { label: 'Bowling', val: player.skills.bowling, color: '#EB4545' },
                  { label: 'Fielding', val: player.skills.fielding, color: '#CEEEC6' },
                  { label: 'Clutch', val: player.skills.clutch, color: '#00CF78' },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-[#73836F]">{s.label}</span>
                      <span className="font-extrabold text-[#CEEEC6]">{s.val}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#141714] mt-1 overflow-hidden">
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

          {/* Right Column: FC88-Style "HELLO! MEET..." Narrative & Stats */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <div className="font-marker text-2xl text-[#00CF78]">
                HELLO! MEET “{player.nickname}”…
              </div>
              <h2 className="font-display text-[48px] sm:text-[62px] leading-[0.88] text-[#CEEEC6] mt-1">
                {player.name}
              </h2>

              <div className="mt-3 flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-full bg-[#222522] border border-[#73836F]/35 text-[#CEEEC6]">
                  🏏 {player.battingStyle}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#222522] border border-[#73836F]/35 text-[#CEEEC6]">
                  ⚡ {player.bowlingStyle}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#00554B] text-[#CEEEC6]">
                  TITAN SINCE {player.joinedYear}
                </span>
              </div>

              <p className="mt-4 text-sm sm:text-[15px] text-[#CEEEC6]/85 leading-relaxed">
                {player.bio}
              </p>
            </div>

            {/* Teammate Quote */}
            <div className="rounded-2xl bg-[#1e211e] border-l-4 border-[#EB4545] p-4">
              <div className="flex items-start gap-3">
                <Quote className="w-5 h-5 text-[#EB4545] shrink-0 mt-0.5" />
                <div>
                  <div className="font-marker text-sm text-[#EB4545]">DRESSING ROOM VERDICT</div>
                  <p className="text-sm sm:text-[15px] italic text-[#CEEEC6] mt-1">
                    {player.teammateQuote}
                  </p>
                </div>
              </div>
            </div>

            {/* 2026 Stats */}
            <div>
              <div className="flex items-center gap-2 font-marker text-lg text-[#00CF78] mb-3">
                <Flame className="w-4 h-4 text-[#EB4545]" />
                2026 CAMPAIGN STATS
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
                    className="rounded-xl bg-[#1e211e] border border-[#73836F]/30 p-3"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#73836F]">
                      {item.label}
                    </div>
                    <div className="font-mono font-extrabold text-lg text-[#CEEEC6] mt-1">
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Locker Room Trivia */}
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#1e211e] border border-[#73836F]/30 p-4">
                <div className="flex items-center gap-2 font-marker text-base text-[#00CF78]">
                  <Zap className="w-4 h-4" />
                  SIGNATURE WEAPON
                </div>
                <p className="text-sm text-[#CEEEC6]/85 mt-1">{player.signatureShotOrBall}</p>
              </div>

              <div className="rounded-2xl bg-[#1e211e] border border-[#73836F]/30 p-4">
                <div className="flex items-center gap-2 font-marker text-base text-[#CEEEC6]">
                  <Music className="w-4 h-4 text-[#00CF78]" />
                  WALKOUT ANTHEM
                </div>
                <p className="text-sm text-[#CEEEC6]/85 mt-1">{player.walkoutAnthem}</p>
              </div>

              <div className="sm:col-span-2 rounded-2xl bg-[#1e211e] border border-[#73836F]/30 p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#00CF78]/15 text-[#00CF78] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-marker text-base text-[#00CF78]">FUN FACT</div>
                  <p className="text-sm text-[#CEEEC6]/80 mt-0.5">{player.funFact}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-[#73836F]/35 text-xs font-mono text-[#73836F]">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#00CF78]" />
                Season MVP Index:{' '}
                <strong className="text-[#CEEEC6] text-sm">{player.stats.mvpPoints.toFixed(2)} pts</strong>
              </span>
              <span>Use ← / → keys to flip squad</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
