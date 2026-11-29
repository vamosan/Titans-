import React, { useMemo } from 'react';
import {
  ArrowRight,
  Flame,
  Trophy,
  MapPin,
  Users,
  Sparkles,
  Crown,
  Zap,
  Shield,
  ChevronRight,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { TitansCrest } from '../common/TitansCrest';
import { getInitials } from '../../utils/imageUtils';

interface TitansHeroProps {
  onSelectPlayer: (player: TitanPlayer) => void;
}

export const TitansHero: React.FC<TitansHeroProps> = ({ onSelectPlayer }) => {
  const { data } = useClub();
  const { club, players } = data;

  const totals = useMemo(() => {
    const runs = players.reduce((s, p) => s + p.stats.runs, 0);
    const wickets = players.reduce((s, p) => s + p.stats.wickets, 0);
    const sixes = players.reduce((s, p) => s + p.stats.sixes, 0);
    const catches = players.reduce((s, p) => s + p.stats.catches, 0);
    return { runs, wickets, sixes, catches };
  }, [players]);

  const spotlightPlayers = useMemo(() => {
    const captain = players.find((p) => p.isCaptain);
    const mvp = [...players].sort((a, b) => b.stats.mvpPoints - a.stats.mvpPoints)[0];
    const topScorer = [...players].sort((a, b) => b.stats.runs - a.stats.runs)[0];
    const picked: { tag: string; accent: string; player: TitanPlayer }[] = [];
    const seen = new Set<string>();
    const pushIfNew = (tag: string, accent: string, p?: TitanPlayer) => {
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        picked.push({ tag, accent, player: p });
      }
    };
    pushIfNew('CLUB CAPTAIN', '#f5c542', captain);
    pushIfNew('2026 MVP LEADER', '#38bdf8', mvp);
    pushIfNew('TOP RUN SCORER', '#ff6a17', topScorer);
    return picked;
  }, [players]);

  const tickerItems = [
    `TSGN TITANS · EST. ${club.establishedYear} · FRANKFURT`,
    'SAGAR RAJGURU — 69 OFF 29 (8 SIXES · 237.93 SR)',
    'BHARAT BANDARU — 7 WICKETS @ 4.57 ECON · 15.38 MVP',
    'SAI SAGAR — 11 CATCHES IN 4 GAMES · GOLDEN HANDS',
    'DHANANJAY SHELLIKERI — 7 WICKETS & 2 DIRECT-HIT RUN-OUTS',
    'SRIHARI NANDAMURI — 148.0 SR & 4.25 ECON ALL-ROUND IMPACT',
    'RUCHI MASTERS T20 · 22 AUTHENTICATED TITANS',
  ];

  return (
    <section id="top" className="relative overflow-hidden titans-floodlights pt-[88px] pb-0">
      {/* Background Stadium Photo Wash */}
      <div className="absolute inset-0 pointer-events-none">
        <img
          src={club.heroBannerUrl}
          alt=""
          className="w-full h-full object-cover opacity-[0.16] mix-blend-luminosity scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#060913]/80 via-[#060913]/72 to-[#060913]" />
        <div className="absolute inset-0 stadium-grid-bg opacity-65" />
      </div>

      {/* Main Hero Container */}
      <div className="relative max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-14 pb-14 lg:pb-20">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Identity Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Top Status Pill */}
            <div className="inline-flex flex-wrap items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-md">
              <span className="relative flex h-2.5 w-2.5">
                <span className="live-pulse absolute inline-flex h-full w-full rounded-full bg-[#f5c542]" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#f5c542]" />
              </span>
              <span className="text-[11px] font-mono font-bold uppercase tracking-[0.16em] text-[#f5c542]">
                {club.seasonRecord.seasonLabel}
              </span>
              <span className="text-white/30">·</span>
              <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-white/75 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#60a5fa]" />
                {club.city}
              </span>
            </div>

            {/* Monumental Headline */}
            <div className="space-y-3">
              <p className="text-xs sm:text-sm font-mono font-bold tracking-[0.22em] uppercase text-[#60a5fa]">
                {club.slogan}
              </p>
              <h1 className="font-stadium text-[68px] sm:text-[96px] xl:text-[116px] leading-[0.84] text-white tracking-tight">
                {club.heroHeadline.split(' ')[0]}{' '}
                <span className="bg-gradient-to-r from-[#60a5fa] via-[#f5c542] to-[#ff6a17] bg-clip-text text-transparent">
                  {club.heroHeadline.split(' ').slice(1).join(' ') || 'TITANS'}
                </span>
              </h1>
            </div>

            {/* Story Copy */}
            <p className="text-base sm:text-lg text-white/75 max-w-2xl leading-relaxed">
              {club.heroSubline}
            </p>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#squad"
                className="inline-flex items-center gap-2.5 px-6 h-12 rounded-full bg-[#f5c542] text-[#060913] font-extrabold text-sm tracking-wide hover:bg-[#ffd76a] transition-all shadow-[0_12px_34px_rgba(245,197,66,0.35)] hover:-translate-y-0.5"
              >
                <Users className="w-4 h-4" />
                Enter the 3D Locker Room
                <ArrowRight className="w-4 h-4" />
              </a>

              <a
                href="#journey"
                className="inline-flex items-center gap-2.5 px-6 h-12 rounded-full bg-white/[0.06] text-white font-bold text-sm border border-white/20 hover:bg-white/[0.12] hover:border-white/40 transition-all"
              >
                <Trophy className="w-4 h-4 text-[#60a5fa]" />
                Our 2022–2026 Journey
              </a>
            </div>

            {/* Club Form Strip */}
            <div className="pt-4 flex flex-wrap items-center gap-4 text-xs font-mono text-white/60">
              <div className="flex items-center gap-2">
                <span className="uppercase tracking-widest text-white/45">Recent Form:</span>
                <div className="flex items-center gap-1.5">
                  {club.seasonRecord.form.map((res, idx) => (
                    <span
                      key={idx}
                      className={`w-6 h-6 rounded-md flex items-center justify-center font-extrabold text-[11px] ${
                        res === 'W'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : res === 'L'
                          ? 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                          : 'bg-white/10 text-white/70 border border-white/20'
                      }`}
                    >
                      {res}
                    </span>
                  ))}
                </div>
              </div>
              <span className="hidden sm:inline text-white/20">|</span>
              <span className="flex items-center gap-1.5 text-white/70">
                <Shield className="w-3.5 h-3.5 text-[#f5c542]" />
                Club Code: <strong className="text-white">{club.code}</strong>
              </span>
            </div>
          </div>

          {/* Right Spotlight Column — Crest + Clickable 3-Hero Deck */}
          <div className="lg:col-span-5">
            <div className="arena-tile rounded-[26px] p-5 sm:p-6 relative overflow-hidden">
              <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-[#1d5bff]/25 blur-3xl pointer-events-none" />
              <div className="absolute -bottom-20 -left-20 w-52 h-52 rounded-full bg-[#f5c542]/15 blur-3xl pointer-events-none" />

              {/* Crest Header */}
              <div className="relative flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <TitansCrest logoUrl={club.logoUrl} size={52} />
                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#f5c542]">
                      Squad Spotlight
                    </div>
                    <div className="font-stadium text-2xl text-white tracking-wide">
                      Titans Headliners
                    </div>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-[#1d5bff]/25 border border-[#1d5bff]/50 text-[#93c5fd] text-[11px] font-mono font-bold">
                  {players.length} TITANS
                </span>
              </div>

              {/* 3 Interactive Spotlight Rows */}
              <div className="relative mt-4 space-y-2.5">
                {spotlightPlayers.map(({ tag, accent, player }) => (
                  <button
                    key={player.id}
                    onClick={() => onSelectPlayer(player)}
                    className="w-full text-left group flex items-center gap-3.5 p-3 rounded-2xl bg-white/[0.035] hover:bg-white/[0.08] border border-white/[0.07] hover:border-white/25 transition-all cursor-pointer"
                  >
                    {/* Avatar / Jersey Badge */}
                    <div className="relative shrink-0">
                      {player.photoUrl ? (
                        <img
                          src={player.photoUrl}
                          alt={player.name}
                          className="w-14 h-14 rounded-xl object-cover border-2"
                          style={{ borderColor: accent }}
                        />
                      ) : (
                        <div
                          className="w-14 h-14 rounded-xl flex flex-col items-center justify-center font-stadium text-white border-2"
                          style={{
                            borderColor: accent,
                            background: `linear-gradient(145deg, rgba(29,91,255,0.45), rgba(6,9,19,0.95))`,
                          }}
                        >
                          <span className="text-xl leading-none">{getInitials(player.name)}</span>
                          <span className="text-[10px] font-mono text-white/70">#{player.jerseyNumber}</span>
                        </div>
                      )}
                      {player.isCaptain && (
                        <span className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-[#f5c542] text-[#060913] flex items-center justify-center shadow">
                          <Crown className="w-3 h-3" />
                        </span>
                      )}
                    </div>

                    {/* Text */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-[10px] font-mono font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full"
                          style={{
                            color: accent,
                            backgroundColor: `${accent}1f`,
                            border: `1px solid ${accent}45`,
                          }}
                        >
                          {tag}
                        </span>
                        <span className="text-[11px] font-mono text-white/45">#{player.jerseyNumber}</span>
                      </div>
                      <div className="font-bold text-white text-[15px] truncate mt-1 group-hover:text-[#f5c542] transition-colors">
                        {player.name}
                      </div>
                      <div className="text-xs text-white/60 truncate">
                        “{player.nickname}” · {player.knownFor}
                      </div>
                    </div>

                    <ChevronRight className="w-4 h-4 text-white/35 group-hover:text-white group-hover:translate-x-0.5 transition-all shrink-0" />
                  </button>
                ))}
              </div>

              {/* Micro Footer Hint */}
              <div className="relative mt-4 pt-3.5 border-t border-white/10 flex items-center justify-between text-[11px] font-mono text-white/55">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" />
                  Tap any Titan to open full dossier
                </span>
                <a href="#squad" className="text-[#60a5fa] hover:text-white font-bold">
                  View all {players.length} →
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Club Season Quick-Stats Bar */}
        <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Active Squad', value: `${players.length}`, sub: 'Authenticated Titans', icon: Users, accent: '#60a5fa' },
            { label: 'Club Runs', value: `${club.seasonRecord.runsScored}`, sub: '2026 Campaign', icon: Flame, accent: '#ff6a17' },
            { label: 'Wickets Taken', value: `${totals.wickets}`, sub: 'Pace & Spin Cartel', icon: Zap, accent: '#f5c542' },
            { label: 'Maximum Sixes', value: `${totals.sixes}`, sub: 'Over the Rope', icon: Sparkles, accent: '#c8ff3d' },
            { label: 'Catches Held', value: `${totals.catches}`, sub: 'Safe Hands Unit', icon: Shield, accent: '#38bdf8' },
            { label: 'Club Heritage', value: `${new Date().getFullYear() - club.establishedYear}+ YRS`, sub: `Since ${club.establishedYear}`, icon: Trophy, accent: '#f5c542' },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="arena-tile rounded-2xl p-4 flex flex-col justify-between hover:border-white/25 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-white/50">
                    {stat.label}
                  </span>
                  <Icon className="w-4 h-4" style={{ color: stat.accent }} />
                </div>
                <div className="mt-2 font-stadium text-[34px] leading-none text-white">
                  {stat.value}
                </div>
                <div className="text-[11px] text-white/50 mt-1">{stat.sub}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Kinetic Club Highlight Marquee */}
      <div className="relative bg-[#1d5bff] border-y-2 border-[#060913] py-2.5 overflow-hidden">
        <div className="titans-ticker-track">
          {[...tickerItems, ...tickerItems].map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-6 px-6 text-xs sm:text-[13px] font-mono font-extrabold tracking-[0.14em] uppercase text-white whitespace-nowrap"
            >
              <span>{item}</span>
              <span className="text-[#f5c542]">✦</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
