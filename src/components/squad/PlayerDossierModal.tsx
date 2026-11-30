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
import { TitansJerseyArt } from './TitansJerseyArt';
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

  const handleDownloadPoster = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finishRender = (img?: HTMLImageElement) => {
      ctx.fillStyle = '#141416';
      ctx.fillRect(0, 0, 900, 1200);
      ctx.fillStyle = '#F4C430';
      ctx.fillRect(0, 0, 30, 1200);
      ctx.strokeStyle = '#F4C430';
      ctx.lineWidth = 6;
      ctx.strokeRect(54, 36, 810, 1128);

      ctx.fillStyle = '#F4C430';
      ctx.font = 'bold 26px monospace';
      ctx.fillText('THIS IS TITANS · FRANKFURT CRICKET CLUB', 86, 100);

      ctx.fillStyle = 'rgba(247,243,232,0.06)';
      ctx.font = '900 280px sans-serif';
      ctx.fillText(`#${player.jerseyNumber}`, 470, 390);

      ctx.fillStyle = '#F4C430';
      ctx.fillRect(86, 136, 132, 132);
      ctx.fillStyle = '#111113';
      ctx.font = '900 68px sans-serif';
      ctx.fillText(String(ovr), 110, 216);
      ctx.fillStyle = '#E52534';
      ctx.font = 'bold 22px monospace';
      ctx.fillText(meta.short, 110, 250);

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
        ctx.strokeStyle = '#F4C430';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(260, 148, 400, 400, 28);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#1D1E22';
        ctx.beginPath();
        ctx.roundRect(280, 168, 360, 360, 32);
        ctx.fill();
        ctx.strokeStyle = '#F4C430';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = '#E52534';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TITANS', 460, 240);
        ctx.fillStyle = '#F7F3E8';
        ctx.font = '900 132px sans-serif';
        ctx.fillText(getInitials(player.name), 460, 392);
        ctx.fillStyle = '#F4C430';
        ctx.font = 'bold 34px monospace';
        ctx.fillText(`#${player.jerseyNumber}`, 460, 466);
        ctx.textAlign = 'left';
      }

      ctx.fillStyle = '#F4C430';
      ctx.font = 'bold 30px monospace';
      ctx.fillText(`HELLO! MEET “${player.nickname.toUpperCase()}”  ·  #${player.jerseyNumber}`, 86, 636);

      ctx.fillStyle = '#F7F3E8';
      ctx.font = '900 66px sans-serif';
      ctx.fillText(player.name.toUpperCase().slice(0, 23), 86, 714);

      ctx.fillStyle = '#9BA2AE';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(`${meta.label}  ·  ${player.battingStyle}  ·  ${player.bowlingStyle}`, 86, 762);

      const statBoxes = [
        { k: 'MATCHES', v: String(player.stats.matches) },
        { k: 'RUNS', v: String(player.stats.runs) },
        { k: 'WICKETS', v: String(player.stats.wickets) },
        { k: 'MVP PTS', v: player.stats.mvpPoints.toFixed(1) },
      ];
      statBoxes.forEach((box, i) => {
        const bx = 86 + i * 190;
        ctx.fillStyle = '#1D1E22';
        ctx.fillRect(bx, 816, 174, 142);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 816, 174, 142);
        ctx.fillStyle = '#F7F3E8';
        ctx.font = '900 50px monospace';
        ctx.fillText(box.v, bx + 18, 896);
        ctx.fillStyle = '#F4C430';
        ctx.font = 'bold 19px monospace';
        ctx.fillText(box.k, bx + 18, 936);
      });

      ctx.fillStyle = '#E52534';
      ctx.font = 'italic 26px sans-serif';
      ctx.fillText(player.knownFor.slice(0, 56), 86, 1034);

      ctx.fillStyle = '#9BA2AE';
      ctx.font = 'bold 20px monospace';
      ctx.fillText(`TITANSCRICKET.EU   ·   EST. 2022   ·   ${player.idPassNumber}`, 86, 1118);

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

  const radarCenter = 90;
  const maxR = 64;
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
      role="dialog"
      aria-modal="true"
      aria-label={`${player.name} Player Dossier`}
      className="fixed inset-0 z-[105] bg-black/88 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-[1000px] max-h-[92vh] overflow-y-auto rounded-[28px] chalk-grain border-2 border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.9)] text-[#F7F3E8]"
      >
        {/* Top Bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between gap-3 px-5 sm:px-7 py-3.5 bg-[#141416]/95 backdrop-blur-md border-b border-dashed border-white/15">
          <div className="flex items-center gap-2.5">
            <span className="px-2.5 py-1 rounded-lg bg-[#E52534] text-white text-[11px] font-mono font-bold">
              {player.idPassNumber}
            </span>
            <span className="hidden sm:inline text-xs font-mono text-[#9BA2AE]">
              TITAN {idx + 1} OF {allPlayers.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => step(-1)}
              title="Previous Titan"
              className="w-9 h-9 rounded-full bg-[#1C1D22] hover:bg-[#F4C430] hover:text-[#111113] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => step(1)}
              title="Next Titan"
              className="w-9 h-9 rounded-full bg-[#1C1D22] hover:bg-[#F4C430] hover:text-[#111113] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {isAdmin && (
              <button
                onClick={() => onEdit(player)}
                className="fc-pill fc-pill-ivory px-3.5 h-9 text-sm"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT TITAN</span>
              </button>
            )}

            <button
              onClick={onClose}
              aria-label="Close dossier"
              className="w-9 h-9 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-7 grid lg:grid-cols-12 gap-6">
          {/* Left Column (Studio-lit seamless portrait stage) */}
          <div className="lg:col-span-5 space-y-4">
            <div className="relative rounded-3xl bg-[#0D0E12] border border-white/15 overflow-hidden">
              <div className="relative h-[280px] sm:h-[310px]">
                <div className="pointer-events-none absolute right-2 top-0 font-display text-[144px] leading-none text-[#F7F3E8]/[0.045] select-none">
                  {String(player.jerseyNumber).padStart(2, '0')}
                </div>

                <div className="absolute top-3.5 left-3.5 z-10 px-2.5 py-1.5 rounded-xl bg-[#F4C430] text-[#111113] text-center">
                  <div className="font-display text-3xl leading-none">{ovr}</div>
                  <div className="font-marker text-[10px] leading-none text-[#E52534] mt-0.5">
                    {meta.short}
                  </div>
                </div>

                <div className="absolute top-3.5 right-3.5 z-10 flex flex-col items-end gap-1.5">
                  {player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F4C430] text-[#111113] font-marker text-xs -rotate-2">
                      <Crown className="w-3.5 h-3.5" />
                      CLUB CAPTAIN
                    </span>
                  )}
                  {player.isViceCaptain && !player.isCaptain && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#E52534] text-white font-marker text-xs rotate-1">
                      <Shield className="w-3.5 h-3.5" />
                      VICE-CAPTAIN
                    </span>
                  )}
                  <span className="px-2.5 py-1 rounded-lg bg-[#141416]/90 border border-white/15 font-mono text-xs font-bold text-[#F7F3E8]">
                    JERSEY #{player.jerseyNumber}
                  </span>
                </div>

                {player.photoUrl ? (
                  player.photoUrl.toLowerCase().endsWith('.png') ? (
                    <div className="w-full h-full flex items-end justify-center pt-4">
                      <img
                        src={player.photoUrl}
                        alt={player.name}
                        className="h-full w-auto object-contain object-bottom drop-shadow-[0_18px_28px_rgba(0,0,0,0.8)]"
                      />
                    </div>
                  ) : (
                    <img
                      src={player.photoUrl}
                      alt={player.name}
                      style={{ objectPosition: `50% ${player.photoPosY ?? 14}%` }}
                      className="w-full h-full object-cover"
                    />
                  )
                ) : (
                  <div className="w-full h-full flex items-center justify-center pt-3">
                    <TitansJerseyArt
                      name={player.name}
                      jerseyNumber={player.jerseyNumber}
                      accent={meta.accent}
                      className="w-[235px] h-[235px]"
                    />
                  </div>
                )}

                <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0D0E12] to-transparent" />
              </div>

              <div className="p-4 pt-1.5 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {player.badges.map((badge) => (
                    <span
                      key={badge}
                      className="px-2.5 py-1 rounded-lg bg-[#1C1D22] border border-white/12 text-[11px] font-mono font-bold text-[#F4C430]"
                    >
                      ✦ {badge}
                    </span>
                  ))}
                </div>

                <button
                  onClick={handleDownloadPoster}
                  className="fc-pill fc-pill-gold w-full h-10 text-base"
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

            {/* Compact Skill Diamond Radar (All 4 axes 100% visible) */}
            <div className="rounded-2xl bg-[#1C1D22] border border-white/12 p-3.5 flex items-center gap-3.5">
              <svg width="136" height="136" viewBox="0 0 180 180" className="shrink-0">
                {[0.33, 0.66, 1].map((scale) => (
                  <polygon
                    key={scale}
                    points={`90,${90 - maxR * scale} ${90 + maxR * scale},90 90,${90 + maxR * scale} ${90 - maxR * scale},90`}
                    fill="none"
                    stroke="rgba(155,162,174,0.32)"
                    strokeWidth="1.2"
                  />
                ))}
                <line x1="90" y1="24" x2="90" y2="156" stroke="rgba(155,162,174,0.25)" />
                <line x1="24" y1="90" x2="156" y2="90" stroke="rgba(155,162,174,0.25)" />
                <polygon
                  points={polygonPoints}
                  fill="rgba(244,196,48,0.24)"
                  stroke="#F4C430"
                  strokeWidth="2.5"
                />
                <text x="90" y="15" textAnchor="middle" fill="#F4C430" fontSize="11" fontFamily="monospace" fontWeight="700">BAT</text>
                <text x="167" y="94" textAnchor="middle" fill="#E52534" fontSize="11" fontFamily="monospace" fontWeight="700">BWL</text>
                <text x="90" y="175" textAnchor="middle" fill="#F7F3E8" fontSize="11" fontFamily="monospace" fontWeight="700">FLD</text>
                <text x="13" y="94" textAnchor="middle" fill="#F4C430" fontSize="11" fontFamily="monospace" fontWeight="700">CLU</text>
              </svg>

              <div className="flex-1 space-y-2">
                {[
                  { label: 'Batting', val: player.skills.batting, color: '#F4C430' },
                  { label: 'Bowling', val: player.skills.bowling, color: '#E52534' },
                  { label: 'Fielding', val: player.skills.fielding, color: '#F7F3E8' },
                  { label: 'Clutch', val: player.skills.clutch, color: '#F4C430' },
                ].map((s) => (
                  <div key={s.label}>
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-[#9BA2AE]">{s.label}</span>
                      <span className="font-extrabold text-[#F7F3E8]">{s.val}</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#121318] mt-1 overflow-hidden">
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

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <div className="font-marker text-2xl text-[#F4C430]">
                HELLO! MEET “{player.nickname}”…
              </div>
              <h2 className="font-display text-[44px] sm:text-[56px] leading-[0.88] text-[#F7F3E8] mt-1">
                {player.name}
              </h2>

              <div className="mt-2.5 flex flex-wrap gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-full bg-[#1C1D22] border border-white/12 text-[#F7F3E8]">
                  🏏 {player.battingStyle}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#1C1D22] border border-white/12 text-[#F7F3E8]">
                  ⚡ {player.bowlingStyle}
                </span>
                <span className="px-3 py-1 rounded-full bg-[#E52534] text-white font-bold">
                  TITAN SINCE {player.joinedYear}
                </span>
              </div>

              <p className="mt-3.5 text-sm sm:text-[15px] text-[#F7F3E8]/85 leading-relaxed">
                {player.bio}
              </p>
            </div>

            <div className="rounded-2xl bg-[#1C1D22] border-l-4 border-[#E52534] p-4">
              <div className="flex items-start gap-3">
                <Quote className="w-5 h-5 text-[#E52534] shrink-0 mt-0.5" />
                <div>
                  <div className="font-marker text-sm text-[#E52534]">DRESSING ROOM VERDICT</div>
                  <p className="text-sm sm:text-[15px] italic text-[#F7F3E8] mt-1">
                    {player.teammateQuote}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 font-marker text-lg text-[#F4C430] mb-2.5">
                <Flame className="w-4 h-4 text-[#E52534]" />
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
                    className="rounded-xl bg-[#1C1D22] border border-white/10 p-3"
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wider text-[#9BA2AE]">
                      {item.label}
                    </div>
                    <div className="font-mono font-extrabold text-lg text-[#F7F3E8] mt-1">
                      {item.val}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#1C1D22] border border-white/10 p-3.5">
                <div className="flex items-center gap-2 font-marker text-base text-[#F4C430]">
                  <Zap className="w-4 h-4" />
                  SIGNATURE WEAPON
                </div>
                <p className="text-sm text-[#F7F3E8]/85 mt-1">{player.signatureShotOrBall}</p>
              </div>

              <div className="rounded-2xl bg-[#1C1D22] border border-white/10 p-3.5">
                <div className="flex items-center gap-2 font-marker text-base text-[#F7F3E8]">
                  <Music className="w-4 h-4 text-[#E52534]" />
                  WALKOUT ANTHEM
                </div>
                <p className="text-sm text-[#F7F3E8]/85 mt-1">{player.walkoutAnthem}</p>
              </div>

              <div className="sm:col-span-2 rounded-2xl bg-[#1C1D22] border border-white/10 p-3.5 flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#F4C430]/15 text-[#F4C430] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-marker text-base text-[#F4C430]">FUN FACT</div>
                  <p className="text-sm text-[#F7F3E8]/80 mt-0.5">{player.funFact}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-dashed border-white/15 text-xs font-mono text-[#9BA2AE]">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#F4C430]" />
                Season MVP Index:{' '}
                <strong className="text-[#F7F3E8] text-sm">{player.stats.mvpPoints.toFixed(2)} pts</strong>
              </span>
              <span>Use ← / → keys to flip squad</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
