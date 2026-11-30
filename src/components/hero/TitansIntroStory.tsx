import React, { useMemo, useState, useRef } from 'react';
import {
  SkipForward,
  ArrowRight,
  X,
  Crown,
  Flame,
  Shield,
  Users,
  Swords,
  Handshake,
  BarChart3,
  Calendar,
  Camera,
  Sparkles,
  Maximize2,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { TitansCrest } from '../common/TitansCrest';
import { TitansJerseyArt } from '../squad/TitansJerseyArt';
import { NavSection } from '../layout/SidebarNavigation';

export type QuickIntent = 'trial' | 'friendly' | 'sponsor';

interface TitansIntroStoryProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onQuickAction: (intent: QuickIntent) => void;
  onNavigate: (section: NavSection) => void;
}

export const TitansIntroStory: React.FC<TitansIntroStoryProps> = ({
  onSelectPlayer,
  onQuickAction,
  onNavigate,
}) => {
  const { data } = useClub();
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);

  // Subtle 3D mouse-tilt + spotlight state for the Real Team Photo Showcase
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 30, hovering: false });

  const { club, players } = data;

  // Build dynamic team showcase reel (starts with real uploaded team photos!)
  const teamShowcasePhotos = useMemo(() => {
    const realTeamPics = data.moments.filter(
      (m) =>
        m.type === 'photo' &&
        (m.url.startsWith('/team/') ||
          m.url.startsWith('data:image/') ||
          (m.category === 'Team Photos' && !m.url.startsWith('/art/')))
    );
    if (realTeamPics.length > 0) return realTeamPics;
    return [
      {
        id: 'default-team-1',
        type: 'photo' as const,
        title: 'TITANS SQUAD · FRANKFURT TROPHY NIGHT',
        caption:
          'Eleven brothers, silverware in hand, and the unmistakable spirit of Titans Cricket Club Frankfurt.',
        year: '2024',
        category: 'Team Photos' as const,
        url: '/team/titans-squad-celebration.jpg',
      },
    ];
  }, [data.moments]);

  const currentTeamPhoto =
    teamShowcasePhotos[activeSlide % teamShowcasePhotos.length] || teamShowcasePhotos[0];

  const handleTiltMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 5.5,
      ry: (x - 0.5) * 6.5,
      gx: Math.round(x * 100),
      gy: Math.round(y * 100),
      hovering: true,
    });
  };

  const handleTiltLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 30, hovering: false });
  };

  const totals = useMemo(() => {
    const wickets = players.reduce((s, p) => s + p.stats.wickets, 0);
    const sixes = players.reduce((s, p) => s + p.stats.sixes, 0);
    return { wickets, sixes };
  }, [players]);

  const headliners = useMemo(() => {
    const captain = players.find((p) => p.isCaptain);
    const mvp = [...players].sort((a, b) => b.stats.mvpPoints - a.stats.mvpPoints)[0];
    const topScorer = [...players].sort((a, b) => b.stats.runs - a.stats.runs)[0];
    const list: { tag: string; accent: string; player: TitanPlayer }[] = [];
    const seen = new Set<string>();
    const add = (tag: string, accent: string, p?: TitanPlayer) => {
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        list.push({ tag, accent, player: p });
      }
    };
    add('CAPTAIN', '#F4C430', captain);
    add('MVP · 7W', '#E52534', mvp);
    add('69 (29)', '#F4C430', topScorer);
    return list;
  }, [players]);

  return (
    <div className="relative">
      {/* =====================================================================
          SECTION 1: #intro — CINEMATIC FLOODLIT HERO + QUICK ACTIONS + HEADLINERS
          ===================================================================== */}
      <section
        id="intro"
        className="relative flex flex-col justify-center px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-10 overflow-hidden"
      >
        {/* Atmospheric Bespoke Stadium Artwork Backdrop */}
        <div className="pointer-events-none absolute inset-0">
          <img
            src={club.heroBannerUrl || '/art/titans-six.jpg'}
            alt=""
            className="w-full h-full object-cover object-center opacity-[0.28]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#141416] via-[#141416]/82 to-[#141416]/55" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-[#141416]/75" />
          <div className="absolute -top-24 right-12 w-[420px] h-[420px] rounded-full bg-[#F4C430]/14 blur-[120px]" />
          <div className="absolute bottom-10 left-1/3 w-[340px] h-[340px] rounded-full bg-[#E52534]/12 blur-[120px]" />
        </div>

        <div className="relative max-w-[1040px] mx-auto w-full">
          {/* Top Row */}
          <div className="flex items-center justify-between gap-4 mb-6">
            <div className="inline-flex items-center gap-2 text-[#D4D9E2] -rotate-2">
              <svg width="24" height="24" viewBox="0 0 28 28" fill="none" className="shrink-0">
                <path
                  d="M11 22V8L23 5V18"
                  stroke="#F4C430"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="8" cy="22" r="3" stroke="#F4C430" strokeWidth="2.4" />
                <circle cx="20" cy="18" r="3" stroke="#F4C430" strokeWidth="2.4" />
              </svg>
              <span className="font-marker text-base sm:text-lg leading-tight text-[#F7F3E8]/85">
                *UMPIRE’S CALL — PLAY!*
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('squad')}
              className="fc-pill fc-pill-ghost px-4 h-9 text-sm sm:text-base shrink-0 backdrop-blur-md"
            >
              <SkipForward className="w-4 h-4" />
              <span>ENTER LOCKER ROOM</span>
            </button>
          </div>

          {/* Monumental Semantic H1 Lockup (SEO-friendly for "Cricket Club Frankfurt") */}
          <h1 className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-7">
            <span className="font-display text-[128px] sm:text-[174px] xl:text-[204px] leading-[0.82] text-[#F7F3E8] tracking-tighter drop-shadow-[0_14px_34px_rgba(0,0,0,0.65)] select-none">
              {players.length}
            </span>
            <span className="font-display text-[46px] sm:text-[64px] xl:text-[80px] leading-[0.88] text-[#F7F3E8] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
              <span className="block">TITANS</span>
              <span className="block">ONE CLUB</span>
              <span className="block text-[#F4C430]">FRANKFURT</span>
            </span>
            <span className="sr-only"> — Cricket Club in Frankfurt, Germany</span>
          </h1>

          {/* Signature Club Manifesto Line */}
          <p className="mt-5 text-base sm:text-lg text-[#F7F3E8]/90 max-w-2xl leading-relaxed border-l-4 border-[#F4C430] pl-4">
            More than a cricket squad — a brotherhood forged on Frankfurt turf since{' '}
            {club.establishedYear}. Fearless chases, lethal death spells, and {players.length}{' '}
            characters who turn every Sunday into stadium night.
          </p>

          {/* Above-the-Fold "New here?" Quick-Action Bar (Trials · Friendlies · Sponsors) */}
          <div className="mt-5 rounded-2xl bg-[#191A20]/90 backdrop-blur-md border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="font-marker text-base sm:text-lg text-[#F4C430]">NEW HERE?</span>
              <span className="hidden sm:inline text-xs font-mono text-[#9BA2AE]">
                Jump straight in:
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onQuickAction('trial')}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#F4C430] hover:bg-[#ffd34d] text-[#111113] font-marker text-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>TRIALS &amp; NETS</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickAction('friendly')}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#E52534] hover:bg-[#f43645] text-white font-marker text-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <Swords className="w-3.5 h-3.5" />
                <span>BOOK A FRIENDLY</span>
              </button>
              <button
                type="button"
                onClick={() => onQuickAction('sponsor')}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-[#121318] hover:bg-[#23252d] text-[#F7F3E8] border border-white/15 hover:border-[#F4C430] font-marker text-sm transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                <Handshake className="w-3.5 h-3.5 text-[#F4C430]" />
                <span>SPONSORS</span>
              </button>
            </div>
          </div>

          {/* Spaced Headliner Cards + Club Pitch */}
          <div className="mt-8 grid lg:grid-cols-12 gap-7 items-center">
            <div className="lg:col-span-7 grid grid-cols-3 gap-3 sm:gap-4">
              {headliners.map(({ tag, accent, player }, i) => (
                <button
                  key={player.id}
                  onClick={() => onSelectPlayer(player)}
                  title={`Open ${player.name}'s dossier`}
                  className={`group relative rounded-2xl bg-[#191A20]/92 backdrop-blur-md border-2 border-white/15 hover:border-[#F4C430] p-2.5 sm:p-3 text-left shadow-[0_18px_40px_rgba(0,0,0,0.6)] transition-all duration-300 hover:-translate-y-1.5 cursor-pointer ${
                    i === 1 ? 'lg:-translate-y-2 border-[#F4C430]/65' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span
                      className="px-2 py-0.5 rounded-md font-marker text-[11px] leading-none"
                      style={{
                        backgroundColor: accent === '#E52534' ? '#E52534' : '#F4C430',
                        color: accent === '#E52534' ? '#ffffff' : '#111113',
                      }}
                    >
                      {tag}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-[#9BA2AE]">
                      #{player.jerseyNumber}
                    </span>
                  </div>

                  <div className="relative h-[96px] sm:h-[118px] rounded-xl overflow-hidden bg-[#0D0E12] flex items-end justify-center">
                    {player.photoUrl ? (
                      player.photoUrl.toLowerCase().endsWith('.png') ? (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          className="h-[92px] sm:h-[114px] w-auto object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          style={{ objectPosition: `50% ${player.photoPosY ?? 14}%` }}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )
                    ) : (
                      <TitansJerseyArt
                        name={player.name}
                        jerseyNumber={player.jerseyNumber}
                        accent={accent}
                        compact
                        className="w-[96px] h-[96px] sm:w-[114px] sm:h-[114px] transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>

                  <div className="mt-2 font-display text-base sm:text-lg text-[#F7F3E8] truncate group-hover:text-[#F4C430]">
                    {player.name.split(' ')[0]}
                  </div>
                  <div className="font-marker text-[11px] sm:text-xs text-[#9BA2AE] truncate">
                    “{player.nickname}”
                  </div>
                </button>
              ))}
            </div>

            <div className="lg:col-span-5 space-y-3">
              <p className="font-marker text-2xl sm:text-[26px] leading-[1.1] text-[#F4C430]">
                FORGED ON FRANKFURT TURF SINCE {club.establishedYear}. EVERY OVER PLAYED LIKE A FINAL,
              </p>
              <div className="flex items-center gap-3">
                <span className="font-marker text-3xl sm:text-4xl text-[#E52534] crimson-wave -rotate-1 inline-block">
                  RIGHT?!
                </span>
                <button
                  type="button"
                  onClick={() => setStoryModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#1C1D22] hover:bg-[#F4C430] text-[#F7F3E8] hover:text-[#111113] border border-white/15 font-mono text-xs font-bold transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F4C430]" />
                  <span>OUR STORY</span>
                </button>
              </div>
              <p className="text-xs font-mono text-[#D4D9E2]/75">
                Tap any headliner above for their dossier, or scroll slightly to meet the real squad ↓
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: CINEMATIC ANIMATED REAL TEAM PHOTO SHOWCASE
          ===================================================================== */}
      <section className="relative px-5 sm:px-8 lg:px-12 pt-2 pb-10">
        <div className="max-w-[1040px] mx-auto">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 font-marker text-lg sm:text-xl text-[#E52534]">
                <span className="w-2 h-2 rounded-full bg-[#F4C430] animate-ping" />
                <span>THE REAL SQUAD · FRANKFURT</span>
              </div>
              <h2 className="font-display text-[36px] sm:text-[50px] leading-[0.9] text-[#F7F3E8] mt-1">
                BROTHERHOOD <span className="text-[#F4C430]">IN FULL COLOUR</span>
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="fc-pill fc-pill-ghost px-4 h-9 text-sm self-start sm:self-auto"
            >
              <Camera className="w-4 h-4" />
              <span>FULL TEAM GALLERY</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 3D Tilt + Floodlight Aura + Seamless Obsidian-Blended Cinematic Frame */}
          <div className="relative" style={{ perspective: '1200px' }}>
            {/* Breathing Gold & Crimson Stadium Aura Behind Frame */}
            <div className="pointer-events-none absolute -inset-3 rounded-[34px] bg-gradient-to-r from-[#F4C430]/22 via-[#E52534]/18 to-[#F4C430]/22 blur-2xl animate-aura-breathe" />

            <div
              ref={cardRef}
              onMouseMove={handleTiltMove}
              onMouseLeave={handleTiltLeave}
              style={{
                transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                transition: tilt.hovering
                  ? 'transform 0.14s ease-out'
                  : 'transform 0.65s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="group relative rounded-[28px] overflow-hidden bg-[#0D0E12] border border-white/15 hover:border-[#F4C430]/60 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
            >
              {/* Interactive Cursor Spotlight Border Glow */}
              <div
                className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
                style={{
                  opacity: tilt.hovering ? 1 : 0,
                  background: `radial-gradient(480px circle at ${tilt.gx}% ${tilt.gy}%, rgba(244,196,48,0.16), transparent 65%)`,
                }}
              />

              {/* Photo Stage with Smooth Ken Burns Drift + Seamless Dark Edge Vignettes */}
              <div
                onClick={() => setPhotoLightboxOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setPhotoLightboxOpen(true);
                }}
                aria-label="View full team photo"
                className="relative w-full aspect-[4/3] sm:aspect-[16/11] overflow-hidden cursor-zoom-in"
              >
                <img
                  key={currentTeamPhoto.id}
                  src={currentTeamPhoto.url}
                  alt={currentTeamPhoto.title}
                  className="w-full h-full object-cover object-[50%_46%] animate-ken-burns select-none"
                />

                {/* Animated Stadium Floodlight Sheen Sweeping Across Dusk Sky */}
                <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                  <div className="w-[42%] h-full bg-gradient-to-r from-transparent via-[#F4C430]/18 to-transparent animate-light-sweep" />
                </div>

                {/* Seamless Obsidian Edge Vignette Blending into #141416 */}
                <div className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-b from-[#141416]/75 via-transparent via-35% to-[#0D0E12]/92" />
                <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_88%_82%_at_50%_48%,transparent_58%,rgba(13,14,18,0.72)_100%)]" />

                {/* Top Overlay Pills (Inside Twilight Sky — Zero Face Overlap) */}
                <div className="absolute top-4 inset-x-4 sm:top-5 sm:inset-x-6 z-20 flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#111113]/75 backdrop-blur-md border border-[#F4C430]/40">
                    <TitansCrest logoUrl={club.logoUrl} size={22} />
                    <span className="font-mono text-[10.5px] sm:text-xs font-bold uppercase tracking-widest text-[#F4C430]">
                      TITANS CRICKET CLUB · FRANKFURT
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111113]/75 backdrop-blur-md border border-white/15 text-[11px] font-mono font-bold text-[#F7F3E8] group-hover:bg-[#F4C430] group-hover:text-[#111113] transition-colors">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">EXPAND</span>
                  </span>
                </div>

                {/* Slide Controls (automatically appear as more real team pics are added!) */}
                {teamShowcasePhotos.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide(
                          (s) => (s - 1 + teamShowcasePhotos.length) % teamShowcasePhotos.length
                        );
                      }}
                      aria-label="Previous team photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#111113]/75 hover:bg-[#F4C430] text-white hover:text-[#111113] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSlide((s) => (s + 1) % teamShowcasePhotos.length);
                      }}
                      aria-label="Next team photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#111113]/75 hover:bg-[#F4C430] text-white hover:text-[#111113] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Clean Sleek Caption Bar Below Photo (Never Covers Trophy or Shoes!) */}
              <div className="relative z-20 bg-[#121318] border-t border-white/10 px-5 sm:px-7 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#E52534] text-white font-marker text-[11px] leading-none">
                      {currentTeamPhoto.year}
                    </span>
                    <span className="font-display text-xl sm:text-2xl text-[#F7F3E8] truncate">
                      {currentTeamPhoto.title}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#9BA2AE] mt-1 leading-snug">
                    {currentTeamPhoto.caption}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onNavigate('squad')}
                    className="fc-pill fc-pill-gold px-4 h-9 text-sm"
                  >
                    <span>MEET ALL {players.length} TITANS</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: CURATED CLUB PORTAL GRID (Fast 1-Click Navigation!)
          ===================================================================== */}
      <section className="px-5 sm:px-8 lg:px-12 pt-2 pb-12">
        <div className="max-w-[1040px] mx-auto">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <button
              type="button"
              onClick={() => onNavigate('squad')}
              className="group text-left rounded-2xl bg-[#191A20] border border-white/12 hover:border-[#F4C430] p-4 transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[#F4C430] text-[#111113] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </span>
                <span className="font-mono text-[11px] font-bold text-[#F4C430]">
                  {players.length} PLAYERS
                </span>
              </div>
              <div>
                <div className="font-display text-2xl text-[#F7F3E8] group-hover:text-[#F4C430]">
                  THE SQUAD
                </div>
                <p className="text-xs text-[#9BA2AE] mt-1 leading-snug">
                  Broadcast spotlights, ratings &amp; full player dossiers.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#F7F3E8] group-hover:text-[#F4C430]">
                <span>Meet the Titans</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('stats')}
              className="group text-left rounded-2xl bg-[#191A20] border border-white/12 hover:border-[#E52534] p-4 transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[#E52534] text-white flex items-center justify-center">
                  <BarChart3 className="w-4 h-4" />
                </span>
                <span className="font-mono text-[11px] font-bold text-[#E52534]">
                  {club.seasonRecord.runsScored}R · {totals.wickets}W
                </span>
              </div>
              <div>
                <div className="font-display text-2xl text-[#F7F3E8] group-hover:text-[#F4C430]">
                  STATS &amp; HONORS
                </div>
                <p className="text-xs text-[#9BA2AE] mt-1 leading-snug">
                  2026 Honor Roll awards &amp; live squad leaderboards.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#F7F3E8] group-hover:text-[#F4C430]">
                <span>Open charts</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('matchday')}
              className="group text-left rounded-2xl bg-[#191A20] border border-white/12 hover:border-[#F4C430] p-4 transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[#121318] border border-white/15 text-[#F4C430] flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </span>
                <span className="font-mono text-[11px] font-bold text-[#9BA2AE]">
                  {totals.sixes} SIXES · 2026
                </span>
              </div>
              <div>
                <div className="font-display text-2xl text-[#F7F3E8] group-hover:text-[#F4C430]">
                  MATCHDAY
                </div>
                <p className="text-xs text-[#9BA2AE] mt-1 leading-snug">
                  Ruchi Masters fixtures, results &amp; Sunday schedule.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#F7F3E8] group-hover:text-[#F4C430]">
                <span>View fixtures</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('gallery')}
              className="group text-left rounded-2xl bg-[#191A20] border border-white/12 hover:border-[#F4C430] p-4 transition-all hover:-translate-y-1 cursor-pointer flex flex-col justify-between gap-3"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[#121318] border border-white/15 text-[#F4C430] flex items-center justify-center">
                  <Camera className="w-4 h-4" />
                </span>
                <span className="font-mono text-[11px] font-bold text-[#9BA2AE]">
                  6 ALBUMS
                </span>
              </div>
              <div>
                <div className="font-display text-2xl text-[#F7F3E8] group-hover:text-[#F4C430]">
                  GALLERY
                </div>
                <p className="text-xs text-[#9BA2AE] mt-1 leading-snug">
                  Team photos, matchday action, nets &amp; celebrations.
                </p>
              </div>
              <div className="inline-flex items-center gap-1 text-xs font-mono font-bold text-[#F7F3E8] group-hover:text-[#F4C430]">
                <span>Browse photos</span>
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* FULLSCREEN TEAM PHOTO LIGHTBOX */}
      {photoLightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={currentTeamPhoto.title}
          onClick={() => setPhotoLightboxOpen(false)}
          className="fixed inset-0 z-[110] bg-black/92 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setPhotoLightboxOpen(false)}
            aria-label="Close Fullscreen Photo"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 stroke-[2.8]" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full space-y-3 text-center"
          >
            <img
              src={currentTeamPhoto.url}
              alt={currentTeamPhoto.title}
              className="w-full max-h-[82vh] object-contain rounded-2xl border border-white/15 shadow-2xl mx-auto"
            />
            <div className="font-display text-2xl text-[#F4C430]">{currentTeamPhoto.title}</div>
            <p className="text-sm text-[#D4D9E2]">{currentTeamPhoto.caption}</p>
          </div>
        </div>
      )}

      {/* ORIGIN STORY MODAL */}
      {storyModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Titans Origin Story"
          onClick={() => setStoryModalOpen(false)}
          className="fixed inset-0 z-[105] bg-black/85 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-3xl chalk-grain border border-white/15 p-6 sm:p-10 shadow-2xl"
          >
            <button
              onClick={() => setStoryModalOpen(false)}
              aria-label="Close Story"
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5 relative">
                <div className="rounded-3xl overflow-hidden border-2 border-[#F4C430]/50 bg-[#111113]">
                  <img
                    src="/team/titans-squad-celebration.jpg"
                    alt="Titans Squad Celebration"
                    className="w-full h-[250px] sm:h-[300px] object-cover"
                  />
                </div>
                <div className="absolute -bottom-5 -left-3 flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-[#141416] border-2 border-[#F4C430] -rotate-3 shadow-xl">
                  <TitansCrest logoUrl={club.logoUrl} size={42} />
                  <div>
                    <div className="font-display text-xl text-[#F7F3E8] leading-none">TITANS</div>
                    <div className="font-marker text-xs text-[#E52534]">EST. 2022</div>
                  </div>
                </div>
              </div>

              <div className="md:col-span-7 space-y-4">
                <div>
                  <div className="font-marker text-2xl text-[#F4C430]">HELLO! WE ARE…</div>
                  <h3 className="font-display text-[46px] sm:text-[58px] leading-[0.88] text-[#F7F3E8] mt-1">
                    TITANS FRANKFURT
                  </h3>
                </div>

                <p className="text-sm sm:text-[15px] text-[#F7F3E8]/85 leading-relaxed">
                  {club.aboutStory}
                </p>

                <div className="grid grid-cols-3 gap-2.5 pt-2">
                  {[
                    { icon: Crown, label: 'Captain', val: 'Ankit Joshi' },
                    { icon: Flame, label: 'Home Turf', val: 'Apex Oval' },
                    { icon: Shield, label: 'Squad', val: `${players.length} Titans` },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.label}
                        className="rounded-xl bg-[#1C1D22] border border-white/10 p-3"
                      >
                        <Icon className="w-4 h-4 text-[#F4C430] mb-1" />
                        <div className="text-[10px] font-mono uppercase text-[#9BA2AE]">
                          {item.label}
                        </div>
                        <div className="font-bold text-xs sm:text-sm text-[#F7F3E8]">
                          {item.val}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
