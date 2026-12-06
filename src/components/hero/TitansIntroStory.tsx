import React, { useMemo, useRef, useState } from 'react';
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
  ImagePlus,
  Play,
  Pause,
  Film,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { TitansCrest } from '../common/TitansCrest';
import { SquadCoverflowCarousel } from '../squad/SquadCoverflowCarousel';
import { NavSection } from '../layout/SidebarNavigation';
import { MainStatsPulse } from './MainStatsPulse';
import { SocialClubhouseStrip } from '../common/SocialClubhouseStrip';

export type QuickIntent = 'trial' | 'friendly' | 'sponsor';

interface TitansIntroStoryProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onQuickAction: (intent: QuickIntent) => void;
  onNavigate: (section: NavSection) => void;
  onOpenXIBuilder: () => void;
}

export const TitansIntroStory: React.FC<TitansIntroStoryProps> = ({
  onSelectPlayer,
  onQuickAction,
  onNavigate,
  onOpenXIBuilder,
}) => {
  const { data } = useClub();
  const [storyModalOpen, setStoryModalOpen] = useState(false);
  const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false);
  const [reelModalOpen, setReelModalOpen] = useState(false);
  const [heroVideoPaused, setHeroVideoPaused] = useState(false);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);

  const toggleHeroVideo = () => {
    const el = heroVideoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().catch(() => {});
      setHeroVideoPaused(false);
    } else {
      el.pause();
      setHeroVideoPaused(true);
    }
  };

  const { club, players } = data;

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

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const currentTeamPhoto =
    teamShowcasePhotos[activePhotoIdx % teamShowcasePhotos.length] || teamShowcasePhotos[0];

  const totals = useMemo(() => {
    const wickets = players.reduce((s, p) => s + p.stats.wickets, 0);
    const sixes = players.reduce((s, p) => s + p.stats.sixes, 0);
    return { wickets, sixes };
  }, [players]);

  return (
    <div className="relative">
      {/* =====================================================================
          SECTION 1: #intro — FLOODLIT LOOPING BACKGROUND INTRO VIDEO HERO
          ===================================================================== */}
      <section
        id="intro"
        className="relative flex flex-col justify-center min-h-[560px] lg:min-h-[640px] px-5 sm:px-8 lg:px-12 pt-28 lg:pt-14 pb-10 overflow-hidden"
      >
        {/* Full-Bleed Looping Karmayudh-Style Intro Video Background */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden bg-[#0D0E12]">
          <video
            ref={heroVideoRef}
            src="/video/titans-hero-loop.mp4"
            poster="/team/titans-squad-celebration.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-hidden="true"
            className="w-full h-full object-cover object-center opacity-75 scale-[1.01]"
          />
          {/* Cinematic Directional Readability Scrims (Left dark for H1 legibility, right open for video!) */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#111113]/95 via-[#111113]/68 to-[#111113]/25" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#111113]/75 via-transparent via-45% to-[#111113]" />
          {/* Subtle Ambient Floodlight Atmosphere */}
          <div className="absolute -top-24 right-12 w-[420px] h-[420px] rounded-full bg-[#F4C430]/10 blur-[130px]" />
          <div className="absolute bottom-0 left-1/4 w-[340px] h-[340px] rounded-full bg-[#E52534]/10 blur-[130px]" />
        </div>

        <div className="relative z-10 max-w-[1060px] mx-auto w-full">
          {/* Top Utility Row */}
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
              <span className="font-marker text-base sm:text-lg leading-tight text-[#F7F3E8]/90 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                *UMPIRE’S CALL — PLAY!*
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReelModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#E52534]/90 hover:bg-[#F4C430] text-white hover:text-[#111113] border border-white/20 font-mono text-xs font-bold transition-colors cursor-pointer backdrop-blur-md shadow-lg"
              >
                <Film className="w-3.5 h-3.5" />
                <span>WATCH REEL</span>
              </button>
              <button
                type="button"
                onClick={() => setStoryModalOpen(true)}
                className="hidden sm:inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#1C1D22]/85 hover:bg-[#F4C430] text-[#F7F3E8] hover:text-[#111113] border border-white/15 font-mono text-xs font-bold transition-colors cursor-pointer backdrop-blur-md"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F4C430]" />
                <span>OUR STORY</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('squad')}
                className="fc-pill fc-pill-ghost px-4 h-9 text-sm sm:text-base shrink-0 backdrop-blur-md"
              >
                <SkipForward className="w-4 h-4" />
                <span>LOCKER ROOM</span>
              </button>
            </div>
          </div>

          {/* 12-Col Hero Split: Monumental H1 Left | Open Cinema Window Right for Looping Promo */}
          <div className="grid lg:grid-cols-12 gap-6 items-end py-4 lg:py-10">
            <div className="lg:col-span-7">
              <h1 className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                <span className="font-display text-[120px] sm:text-[160px] xl:text-[184px] leading-[0.82] text-[#F7F3E8] tracking-tighter drop-shadow-[0_14px_34px_rgba(0,0,0,0.85)] select-none">
                  {players.length}
                </span>
                <span className="font-display text-[44px] sm:text-[58px] xl:text-[70px] leading-[0.88] text-[#F7F3E8] drop-shadow-[0_10px_28px_rgba(0,0,0,0.85)]">
                  <span className="block">TITANS</span>
                  <span className="block">ONE CLUB</span>
                  <span className="block text-[#F4C430]">FRANKFURT</span>
                </span>
                <span className="sr-only"> — Cricket Club in Frankfurt, Germany</span>
              </h1>

              {/* Signature Club Manifesto Line */}
              <p className="mt-5 text-base sm:text-lg text-[#F7F3E8]/95 max-w-lg leading-relaxed border-l-4 border-[#F4C430] pl-4 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                More than a cricket squad — a brotherhood forged on Frankfurt turf since{' '}
                {club.establishedYear}. Fearless chases, lethal death spells, and {players.length}{' '}
                characters who turn every Sunday into stadium night.
              </p>
            </div>

            {/* Right Cinema Controls Pill — Keeps Right 40% Open So Looping Video Shines Through */}
            <div className="lg:col-span-5 flex lg:justify-end items-end">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#111113]/75 backdrop-blur-md border border-white/15 px-3 py-1.5 shadow-xl">
                <span className="w-2 h-2 rounded-full bg-[#E52534] animate-pulse" />
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-[#F7F3E8]/85">
                  2026 ANTHEM LOOP
                </span>
                <button
                  type="button"
                  onClick={toggleHeroVideo}
                  aria-label={heroVideoPaused ? 'Play background video' : 'Pause background video'}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-[#F4C430] text-[#F7F3E8] hover:text-[#111113] flex items-center justify-center transition-colors cursor-pointer"
                >
                  {heroVideoPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => setReelModalOpen(true)}
                  aria-label="Watch full Titans promo reel"
                  className="inline-flex items-center gap-1 px-2.5 h-7 rounded-full bg-[#F4C430] hover:bg-[#ffd54f] text-[#111113] font-mono text-[10.5px] font-extrabold transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3 h-3" />
                  <span>FULL REEL</span>
                </button>
              </div>
            </div>
          </div>

          {/* Above-the-Fold "New here?" Quick-Action Bar (Trials · Friendlies · Sponsors) */}
          <div className="mt-4 rounded-2xl bg-[#141416]/85 backdrop-blur-md border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3 shadow-2xl">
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
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: INTERACTIVE 3D COVERFLOW SQUAD CAROUSEL ON MAIN PAGE
          ===================================================================== */}
      <SquadCoverflowCarousel
        players={players}
        onSelectPlayer={onSelectPlayer}
        onOpenFullSquad={() => onNavigate('squad')}
        onOpenXIBuilder={onOpenXIBuilder}
      />

      {/* =====================================================================
          SECTION 2B: LIVE 2026 MAIN STATS PULSE (CRICHEROES SYNCED)
          ===================================================================== */}
      <MainStatsPulse
        onSelectPlayer={onSelectPlayer}
        onOpenStats={() => onNavigate('stats')}
        onOpenMatchday={() => onNavigate('matchday')}
      />

      {/* =====================================================================
          SECTION 3: SEAMLESS EDITORIAL SPLIT — REAL SQUAD PHOTO (ZERO CLUNKY BOX!)
          ===================================================================== */}
      <section className="relative px-5 sm:px-8 lg:px-12 pt-4 pb-10">
        <div className="max-w-[1060px] mx-auto">
          <div className="relative rounded-[28px] bg-[#141416] border border-white/10 overflow-hidden">
            <div className="grid lg:grid-cols-12 items-center">
              {/* Left 7 Cols: Seamlessly Feathered Real Team Photo */}
              <div
                onClick={() => setPhotoLightboxOpen(true)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') setPhotoLightboxOpen(true);
                }}
                aria-label="Expand full Titans squad photo"
                className="lg:col-span-7 relative aspect-[4/3] overflow-hidden cursor-zoom-in group bg-[#141416]"
              >
                <img
                  src={currentTeamPhoto.url}
                  alt={currentTeamPhoto.title}
                  className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
                {/* Soft Edge Feathers melting into #141416 on desktop right edge & mobile bottom */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent via-25% to-[#141416]/45" />
                <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-[#141416] via-[#141416]/75 to-transparent" />

                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111113]/75 backdrop-blur-md border border-[#F4C430]/40 font-mono text-[10.5px] font-bold uppercase tracking-widest text-[#F4C430]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E52534]" />
                  THE REAL SQUAD · {currentTeamPhoto.year}
                </span>

                <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111113]/80 backdrop-blur-md border border-white/15 font-mono text-[11px] font-bold text-[#F7F3E8] group-hover:bg-[#F4C430] group-hover:text-[#111113] transition-colors">
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span>VIEW FULL PHOTO</span>
                </span>
              </div>

              {/* Right 5 Cols: Clean Editorial Story + Scalable Reel Slots */}
              <div className="lg:col-span-5 p-6 sm:p-8 space-y-5 relative z-10">
                <div>
                  <div className="font-marker text-lg text-[#E52534]">FRANKFURT BROTHERHOOD</div>
                  <h2 className="font-display text-[36px] sm:text-[44px] leading-[0.9] text-[#F7F3E8] mt-1">
                    ONE CREST.{' '}
                    <span className="text-[#F4C430]">ZERO QUIT.</span>
                  </h2>
                </div>

                <p className="text-sm text-[#D4D9E2]/85 leading-relaxed">
                  Different jobs all week, one heartbeat on Sunday. Real teammates who back every
                  spell, chase down impossible targets, and celebrate every catch together.
                </p>

                {/* Compact Club Snapshot Strip */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-xl bg-[#1A1B22] border border-white/10 py-2.5 px-2">
                    <div className="font-display text-2xl text-[#F4C430] leading-none">
                      {players.length}
                    </div>
                    <div className="font-mono text-[9.5px] text-[#9BA2AE] mt-1">TITANS</div>
                  </div>
                  <div className="rounded-xl bg-[#1A1B22] border border-white/10 py-2.5 px-2">
                    <div className="font-display text-2xl text-[#F7F3E8] leading-none">
                      {club.establishedYear}
                    </div>
                    <div className="font-mono text-[9.5px] text-[#9BA2AE] mt-1">EST. FFM</div>
                  </div>
                  <div className="rounded-xl bg-[#1A1B22] border border-white/10 py-2.5 px-2">
                    <div className="font-display text-2xl text-[#E52534] leading-none">
                      {totals.wickets}W
                    </div>
                    <div className="font-mono text-[9.5px] text-[#9BA2AE] mt-1">2026 WKTS</div>
                  </div>
                </div>

                {/* 4-Photo Real Squad Reel Switcher */}
                <div className="pt-1">
                  <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-wider text-[#9BA2AE] mb-2">
                    <span>REAL SQUAD REEL</span>
                    <span className="text-[#F4C430] font-bold">
                      {teamShowcasePhotos.length} PHOTOS LIVE
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {teamShowcasePhotos.slice(0, 4).map((pic, idx) => (
                      <button
                        key={pic.id}
                        type="button"
                        onClick={() => setActivePhotoIdx(idx)}
                        title={pic.title}
                        className={`h-14 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          idx === activePhotoIdx % teamShowcasePhotos.length
                            ? 'border-[#F4C430] scale-[1.03] shadow-[0_0_16px_rgba(244,196,48,0.3)]'
                            : 'border-white/10 opacity-65 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={pic.url}
                          alt={pic.title}
                          className="w-full h-full object-cover object-top"
                        />
                      </button>
                    ))}
                    {Array.from({ length: Math.max(0, 4 - teamShowcasePhotos.length) }).map(
                      (_, slotIdx) => (
                        <button
                          key={`slot-${slotIdx}`}
                          type="button"
                          onClick={() => onNavigate('gallery')}
                          title="Add more team photos in Gallery"
                          className="h-14 rounded-xl border border-dashed border-white/15 hover:border-[#F4C430]/60 bg-[#181920] flex flex-col items-center justify-center gap-0.5 text-[#9BA2AE] hover:text-[#F4C430] transition-colors cursor-pointer"
                        >
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span className="font-mono text-[9px]">NEXT PIC</span>
                        </button>
                      )
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate('gallery')}
                    className="fc-pill fc-pill-gold px-4 h-10 text-sm"
                  >
                    <Camera className="w-4 h-4" />
                    <span>OPEN GALLERY</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('journey')}
                    className="fc-pill fc-pill-ghost px-4 h-10 text-sm"
                  >
                    <span>2022–2026 JOURNEY</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 4: CURATED CLUB PORTAL GRID (Fast 1-Click Navigation!)
          ===================================================================== */}
      <section className="px-5 sm:px-8 lg:px-12 pt-2 pb-12">
        <div className="max-w-[1060px] mx-auto">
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

      {/* =====================================================================
          SECTION 5: FOLLOW THE CLUBHOUSE (INSTAGRAM + CRICHEROES)
          ===================================================================== */}
      <SocialClubhouseStrip source="intro" />

      {/* FULLSCREEN TITANS ANTHEM REEL THEATER LIGHTBOX */}
      {reelModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Titans 2026 Anthem Promo Reel"
          onClick={() => setReelModalOpen(false)}
          className="fixed inset-0 z-[115] bg-black/94 backdrop-blur-xl flex items-center justify-center p-4 sm:p-8"
        >
          <button
            type="button"
            onClick={() => setReelModalOpen(false)}
            aria-label="Close Anthem Reel"
            className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 stroke-[2.8]" />
          </button>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full space-y-3 text-center"
          >
            <video
              src="/video/titans-hero-loop.mp4"
              poster="/team/titans-squad-celebration.jpg"
              controls
              autoPlay
              loop
              playsInline
              className="w-full max-h-[80vh] rounded-2xl border border-[#F4C430]/35 shadow-2xl mx-auto bg-black"
            />
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="font-display text-2xl text-[#F4C430]">
                TITANS FRANKFURT · 2026 ANTHEM REEL
              </span>
              <span className="font-mono text-xs text-[#9BA2AE]">
                · Real Squad Photos &amp; Cutouts
              </span>
            </div>
          </div>
        </div>
      )}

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
