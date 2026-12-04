import React, { useState, useMemo } from 'react';
import {
  X,
  Download,
  Check,
  Sparkles,
  RotateCcw,
  Crown,
  Shield,
  Users,
  Plus,
} from 'lucide-react';
import { TitanPlayer } from '../../types/club';
import { ROLE_META, getOverallRating } from './PlayerTradingCard';
import { trackEvent } from '../../utils/analytics';

interface PlayingXIBuilderModalProps {
  isOpen: boolean;
  players: TitanPlayer[];
  logoUrl: string;
  onClose: () => void;
}

const loadImageSafe = (src: string): Promise<HTMLImageElement | null> =>
  new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

export const PlayingXIBuilderModal: React.FC<PlayingXIBuilderModalProps> = ({
  isOpen,
  players,
  logoUrl,
  onClose,
}) => {
  const defaultXI = useMemo(() => {
    const sorted = [...players].sort((a, b) => {
      if (a.isCaptain && !b.isCaptain) return -1;
      if (!a.isCaptain && b.isCaptain) return 1;
      return b.stats.mvpPoints - a.stats.mvpPoints || getOverallRating(b) - getOverallRating(a);
    });
    return sorted.slice(0, 11).map((p) => p.id);
  }, [players]);

  const [selectedIds, setSelectedIds] = useState<string[]>(() => defaultXI);
  const [captainId, setCaptainId] = useState<string>(() => {
    const c = players.find((p) => p.isCaptain);
    return c ? c.id : defaultXI[0] || '';
  });
  const [keeperId, setKeeperId] = useState<string>(() => {
    const wk = players.find((p) => p.role === 'wk_batter' || p.isWicketKeeper);
    return wk ? wk.id : '';
  });
  const [title, setTitle] = useState('TITANS SUNDAY PLAYING XI');
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState(false);

  if (!isOpen) return null;

  const selectedPlayers = selectedIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is TitanPlayer => Boolean(p));

  const togglePlayer = (id: string) => {
    setExported(false);
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (prev.length >= 11) return prev;
      return [...prev, id];
    });
  };

  const handleAutoPick = () => {
    setExported(false);
    setSelectedIds(defaultXI);
    const c = players.find((p) => p.isCaptain);
    if (c) setCaptainId(c.id);
  };

  const batters = selectedPlayers.filter((p) => p.role === 'batter' || p.role === 'wk_batter');
  const allRounders = selectedPlayers.filter(
    (p) => p.role === 'pace_allrounder' || p.role === 'spin_allrounder'
  );
  const bowlers = selectedPlayers.filter(
    (p) => p.role === 'fast_bowler' || p.role === 'spin_bowler'
  );

  const avgOvr = selectedPlayers.length
    ? Math.round(
        selectedPlayers.reduce((sum, p) => sum + getOverallRating(p), 0) / selectedPlayers.length
      )
    : 0;

  // Group onto 3 clean visual pitch rows so up to 11 players look balanced on the oval
  const pitchRows = [
    selectedPlayers.slice(0, 3),
    selectedPlayers.slice(3, 7),
    selectedPlayers.slice(7, 11),
  ];

  const handleDownloadPoster = async () => {
    if (selectedPlayers.length === 0) return;
    setExporting(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Obsidian backdrop
      ctx.fillStyle = '#111217';
      ctx.fillRect(0, 0, 1080, 1350);

      // Ambient Gold & Crimson stadium glows
      const goldGrad = ctx.createRadialGradient(540, 160, 40, 540, 160, 540);
      goldGrad.addColorStop(0, 'rgba(244, 196, 48, 0.22)');
      goldGrad.addColorStop(1, 'rgba(17, 18, 23, 0)');
      ctx.fillStyle = goldGrad;
      ctx.fillRect(0, 0, 1080, 700);

      const redGrad = ctx.createRadialGradient(880, 1050, 40, 880, 1050, 460);
      redGrad.addColorStop(0, 'rgba(229, 37, 52, 0.2)');
      redGrad.addColorStop(1, 'rgba(17, 18, 23, 0)');
      ctx.fillStyle = redGrad;
      ctx.fillRect(0, 600, 1080, 750);

      // Subtle Championship Gold top accent bar
      ctx.fillStyle = '#F4C430';
      ctx.fillRect(0, 0, 1080, 12);

      // Load crest + main sponsor logo
      const [crestImg, sponsorImg] = await Promise.all([
        loadImageSafe(logoUrl || '/titans-logo.png'),
        loadImageSafe('/sponsors/time-matters-dark.png'),
      ]);

      if (crestImg) {
        ctx.drawImage(crestImg, 64, 54, 124, 124);
      }

      // Header text
      ctx.fillStyle = '#E52534';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('TITANS CRICKET CLUB · FRANKFURT', 214, 96);

      ctx.fillStyle = '#F7F3E8';
      ctx.font = '900 58px Impact, Arial Black, sans-serif';
      ctx.fillText((title.trim() || 'TITANS PLAYING XI').toUpperCase().slice(0, 28), 214, 158);

      // XI Power Rating Pill top-right
      ctx.fillStyle = '#F4C430';
      ctx.beginPath();
      ctx.roundRect(890, 66, 126, 98, 18);
      ctx.fill();
      ctx.fillStyle = '#111113';
      ctx.font = '900 48px Impact, Arial Black, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(avgOvr), 953, 122);
      ctx.font = 'bold 18px monospace';
      ctx.fillText('XI OVR', 953, 148);
      ctx.textAlign = 'left';

      // Divider
      ctx.strokeStyle = 'rgba(244, 196, 48, 0.35)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(64, 214);
      ctx.lineTo(1016, 214);
      ctx.stroke();

      // 11 Player Rows (2 columns cleanly spaced!)
      const startY = 250;
      const rowH = 148;
      selectedPlayers.forEach((p, idx) => {
        const col = idx < 6 ? 0 : 1;
        const row = idx < 6 ? idx : idx - 6;
        const x = col === 0 ? 64 : 556;
        const y = startY + row * rowH;
        const cardW = 460;
        const cardH = 128;

        // Card bg
        ctx.fillStyle = '#191B23';
        ctx.strokeStyle =
          p.id === captainId ? '#F4C430' : p.id === keeperId ? '#E52534' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = p.id === captainId || p.id === keeperId ? 3 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, cardW, cardH, 20);
        ctx.fill();
        ctx.stroke();

        // Jersey Number Badge
        ctx.fillStyle = p.id === captainId ? '#F4C430' : '#262833';
        ctx.beginPath();
        ctx.roundRect(x + 18, y + 22, 82, 82, 16);
        ctx.fill();

        ctx.fillStyle = p.id === captainId ? '#111113' : '#F4C430';
        ctx.font = '900 40px Impact, Arial Black, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`#${p.jerseyNumber}`, x + 59, y + 76);
        ctx.textAlign = 'left';

        // Player Name & Role
        ctx.fillStyle = '#F7F3E8';
        ctx.font = '900 32px Impact, Arial Black, sans-serif';
        ctx.fillText(p.name.toUpperCase().slice(0, 19), x + 120, y + 60);

        const roleLabel = ROLE_META[p.role].label.toUpperCase();
        ctx.fillStyle = '#9BA2AE';
        ctx.font = 'bold 20px monospace';
        ctx.fillText(roleLabel, x + 120, y + 96);

        // Captain / WK tag
        if (p.id === captainId || p.id === keeperId) {
          const badgeText = p.id === captainId ? 'CAPT' : 'WK';
          ctx.fillStyle = p.id === captainId ? '#F4C430' : '#E52534';
          ctx.beginPath();
          ctx.roundRect(x + cardW - 88, y + 16, 72, 32, 10);
          ctx.fill();
          ctx.fillStyle = p.id === captainId ? '#111113' : '#FFFFFF';
          ctx.font = 'bold 18px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(badgeText, x + cardW - 52, y + 38);
          ctx.textAlign = 'left';
        }
      });

      // Bottom Sponsor Footer Strip
      ctx.fillStyle = '#0D0E12';
      ctx.fillRect(0, 1170, 1080, 180);
      ctx.fillStyle = '#E52534';
      ctx.fillRect(0, 1170, 1080, 4);

      ctx.fillStyle = '#9BA2AE';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('OFFICIAL MAIN SPONSOR', 540, 1212);

      if (sponsorImg) {
        const sw = 340;
        const sh = Math.round(sw * (sponsorImg.height / sponsorImg.width));
        ctx.drawImage(sponsorImg, (1080 - sw) / 2, 1228, sw, sh);
      } else {
        ctx.fillStyle = '#F4C430';
        ctx.font = '900 40px sans-serif';
        ctx.fillText('time:matters', 540, 1272);
      }

      ctx.fillStyle = '#F7F3E8';
      ctx.font = 'bold 20px monospace';
      ctx.fillText('titanscricket.eu · FRANKFURT · EST. 2022', 540, 1322);

      const link = document.createElement('a');
      link.download = `titans-playing-xi-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();

      trackEvent('xi_poster', 'download', title.trim());
      setExported(true);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pick Your Titans Playing XI"
      onClick={onClose}
      className="fixed inset-0 z-[115] bg-black/85 backdrop-blur-xl flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-6xl rounded-3xl bg-[#13141A] border border-white/15 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
      >
        {/* Top Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 bg-[#171922]">
          <div>
            <div className="inline-flex items-center gap-1.5 font-marker text-sm text-[#E52534]">
              <Sparkles className="w-3.5 h-3.5 text-[#F4C430]" />
              <span>MATCHDAY LINEUP BUILDER · WHATSAPP &amp; IG READY</span>
            </div>
            <h3 className="font-display text-3xl sm:text-4xl leading-none text-[#F7F3E8] mt-0.5">
              PICK YOUR <span className="text-[#F4C430]">PLAYING XI</span>
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleAutoPick}
              className="px-3.5 h-9 rounded-xl bg-[#F4C430] text-[#111113] font-marker text-sm hover:bg-[#ffd34d] transition-colors cursor-pointer"
            >
              AUTO-PICK BEST XI
            </button>
            <button
              type="button"
              onClick={() => setSelectedIds([])}
              className="px-3 h-9 rounded-xl bg-white/10 hover:bg-white/15 text-[#F7F3E8] font-mono text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>CLEAR</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close XI Builder"
              className="w-9 h-9 rounded-full bg-white/10 hover:bg-[#E52534] text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main 2-Column Body */}
        <div className="grid lg:grid-cols-12 flex-1 overflow-y-auto">
          {/* LEFT: Visual Floodlit Cricket Pitch Oval (7 cols) */}
          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4 border-b lg:border-b-0 lg:border-r border-white/10">
            {/* Editable Lineup Title + Live Balance Meter */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={32}
                aria-label="Lineup poster title"
                className="flex-1 min-w-[200px] h-10 px-3.5 rounded-xl bg-[#0D0E12] border border-white/15 font-display text-xl tracking-wide text-[#F4C430] focus:outline-none focus:border-[#F4C430]"
              />

              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2.5 py-1.5 rounded-lg bg-[#0D0E12] border border-white/10 text-[#F7F3E8] font-bold">
                  {selectedPlayers.length} / 11
                </span>
                <span className="px-2.5 py-1.5 rounded-lg bg-[#F4C430] text-[#111113] font-extrabold">
                  {avgOvr} OVR
                </span>
              </div>
            </div>

            {/* Visual Cricket Ground Formation */}
            <div className="relative rounded-3xl overflow-hidden border border-[#F4C430]/25 bg-gradient-to-b from-[#0e2017] via-[#10261b] to-[#0b1912] p-4 sm:p-6 min-h-[380px] flex flex-col justify-between">
              {/* Chalk 30-yard oval & pitch strip */}
              <div className="pointer-events-none absolute inset-4 rounded-[50%] border border-dashed border-[#F7F3E8]/20" />
              <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-36 rounded-md bg-[#c7a978]/20 border border-[#F4C430]/30" />

              {selectedPlayers.length === 0 ? (
                <div className="relative z-10 m-auto text-center space-y-2 py-12">
                  <Users className="w-10 h-10 text-[#F4C430]/70 mx-auto" />
                  <p className="font-display text-2xl text-[#F7F3E8]">TAP 11 TITANS FROM THE SQUAD</p>
                  <p className="text-xs font-mono text-[#D4D9E2]/70">
                    Or hit AUTO-PICK BEST XI above to load our strongest lineup
                  </p>
                </div>
              ) : (
                <div className="relative z-10 space-y-4 my-auto">
                  {pitchRows.map((row, rIdx) =>
                    row.length > 0 ? (
                      <div key={rIdx} className="flex flex-wrap items-center justify-center gap-2.5">
                        {row.map((p) => {
                          const isCap = p.id === captainId;
                          const isWk = p.id === keeperId;
                          return (
                            <div
                              key={p.id}
                              className={`group relative rounded-2xl px-2.5 py-2 bg-[#111217]/92 backdrop-blur-md border transition-all w-[112px] sm:w-[126px] text-center shadow-lg ${
                                isCap
                                  ? 'border-[#F4C430]'
                                  : isWk
                                  ? 'border-[#E52534]'
                                  : 'border-white/15'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => togglePlayer(p.id)}
                                title={`Remove ${p.name}`}
                                className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-[#191B23] hover:bg-[#E52534] border border-white/20 text-white text-[10px] flex items-center justify-center cursor-pointer"
                              >
                                ×
                              </button>

                              <div className="w-11 h-11 mx-auto rounded-full overflow-hidden bg-[#0D0E12] border border-white/15 flex items-center justify-center">
                                {p.photoUrl ? (
                                  <img
                                    src={p.photoUrl}
                                    alt={p.name}
                                    className="w-full h-full object-cover object-top"
                                  />
                                ) : (
                                  <span className="font-display text-lg text-[#F4C430]">
                                    #{p.jerseyNumber}
                                  </span>
                                )}
                              </div>

                              <div className="mt-1.5 font-display text-sm text-[#F7F3E8] truncate">
                                {p.name.split(' ')[0]}
                              </div>

                              <div className="mt-1 flex items-center justify-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setCaptainId(p.id)}
                                  title="Set as Captain"
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-extrabold cursor-pointer ${
                                    isCap
                                      ? 'bg-[#F4C430] text-[#111113]'
                                      : 'bg-white/10 text-white/60 hover:text-white'
                                  }`}
                                >
                                  C
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setKeeperId(isWk ? '' : p.id)}
                                  title="Toggle Wicketkeeper"
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-extrabold cursor-pointer ${
                                    isWk
                                      ? 'bg-[#E52534] text-white'
                                      : 'bg-white/10 text-white/60 hover:text-white'
                                  }`}
                                >
                                  WK
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : null
                  )}
                </div>
              )}

              {/* Pitch Bottom Balance Bar */}
              <div className="relative z-10 mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#D4D9E2]">
                <div className="flex items-center gap-3">
                  <span>BAT: <strong className="text-[#F4C430]">{batters.length}</strong></span>
                  <span>AR: <strong className="text-[#F4C430]">{allRounders.length}</strong></span>
                  <span>BWL: <strong className="text-[#E52534]">{bowlers.length}</strong></span>
                </div>
                <span className="text-[#9BA2AE]">Tap C / WK on any card to assign roles</span>
              </div>
            </div>

            {/* Download Poster Button */}
            <button
              type="button"
              disabled={selectedPlayers.length === 0 || exporting}
              onClick={handleDownloadPoster}
              className="fc-pill fc-pill-gold w-full h-12 text-lg shadow-[0_14px_34px_rgba(244,196,48,0.28)] disabled:opacity-45"
            >
              {exported ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>PLAYING XI POSTER SAVED — DROP IT IN WHATSAPP!</span>
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  <span>
                    {exporting
                      ? 'GENERATING HD POSTER…'
                      : `DOWNLOAD MATCHDAY XI POSTER (${selectedPlayers.length}/11)`}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* RIGHT: 22-Man Squad Picker Tray (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 bg-[#101116] flex flex-col gap-3 max-h-[560px] lg:max-h-none overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#F4C430]">
                SELECT FROM ALL {players.length} TITANS
              </span>
              <span className="font-mono text-[11px] text-[#9BA2AE]">
                {11 - selectedPlayers.length} slots left
              </span>
            </div>

            <div className="space-y-2">
              {players.map((p) => {
                const picked = selectedIds.includes(p.id);
                const full = selectedIds.length >= 11 && !picked;
                const meta = ROLE_META[p.role];
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={full}
                    onClick={() => togglePlayer(p.id)}
                    className={`w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-40 ${
                      picked
                        ? 'bg-[#F4C430]/14 border-[#F4C430]'
                        : 'bg-[#171922] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-[#0D0E12] overflow-hidden flex items-center justify-center shrink-0">
                        {p.photoUrl ? (
                          <img
                            src={p.photoUrl}
                            alt={p.name}
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <span className="font-mono text-xs font-bold text-[#F4C430]">
                            #{p.jerseyNumber}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-xs sm:text-sm text-[#F7F3E8] truncate flex items-center gap-1.5">
                          <span>{p.name}</span>
                          {p.isCaptain && <Crown className="w-3 h-3 text-[#F4C430] shrink-0" />}
                          {p.isViceCaptain && !p.isCaptain && (
                            <Shield className="w-3 h-3 text-[#E52534] shrink-0" />
                          )}
                        </div>
                        <div className="font-mono text-[10px] text-[#9BA2AE]">
                          #{p.jerseyNumber} · {meta.short} · {getOverallRating(p)} OVR
                        </div>
                      </div>
                    </div>

                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                        picked
                          ? 'bg-[#F4C430] text-[#111113]'
                          : 'bg-white/10 text-[#F7F3E8]'
                      }`}
                    >
                      {picked ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
