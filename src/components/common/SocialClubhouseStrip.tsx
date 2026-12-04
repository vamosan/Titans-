import React from 'react';
import { Instagram, Trophy, ArrowUpRight } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { trackEvent } from '../../utils/analytics';

interface SocialClubhouseStripProps {
  source?: string;
}

export const SocialClubhouseStrip: React.FC<SocialClubhouseStripProps> = ({
  source = 'intro',
}) => {
  const { data } = useClub();
  const instagramUrl = data.club.instagramUrl || 'https://www.instagram.com/titans.tsgn/';
  const cricHeroesUrl =
    data.club.cricHeroesUrl || 'https://cricheroes.com/team-profile/4220352/tsgn-titans/members';

  return (
    <section
      aria-label="Follow Titans on Instagram and CricHeroes"
      className="relative px-5 sm:px-8 lg:px-12 pt-2 pb-12"
    >
      <div className="max-w-[1060px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
          <div>
            <div className="font-marker text-lg sm:text-xl text-[#E52534]">
              STAY IN THE HUDDLE
            </div>
            <h2 className="font-display text-[36px] sm:text-[48px] leading-[0.9] text-[#F7F3E8] mt-0.5">
              FOLLOW <span className="text-[#F4C430]">THE CLUBHOUSE</span>
            </h2>
          </div>
          <p className="text-xs font-mono text-[#9BA2AE]">
            Live scorecards on matchday · Reels &amp; moments all week
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          {/* INSTAGRAM CARD */}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('social', 'instagram', source)}
            className="group relative rounded-3xl overflow-hidden bg-[#16171E] border border-white/12 hover:border-[#F4C430] p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
          >
            {/* Subtle Gold Ambient Corner Glow */}
            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#F4C430]/12 blur-3xl transition-opacity duration-300 group-hover:opacity-100 opacity-60" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <span className="w-12 h-12 rounded-2xl bg-[#F4C430] text-[#111113] flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-3">
                  <Instagram className="w-6 h-6 stroke-[2.2]" />
                </span>
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#F4C430]/15 text-[#F4C430] font-mono text-[10px] font-bold uppercase tracking-widest">
                    REELS &amp; MATCHDAY VIBES
                  </span>
                  <div className="font-display text-3xl sm:text-[34px] leading-none text-[#F7F3E8] mt-1 group-hover:text-[#F4C430] transition-colors">
                    INSTAGRAM
                  </div>
                </div>
              </div>

              <span className="w-9 h-9 rounded-full bg-white/8 group-hover:bg-[#F4C430] text-[#F7F3E8] group-hover:text-[#111113] flex items-center justify-center transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <p className="relative z-10 text-sm text-[#D4D9E2]/80 leading-relaxed">
              Matchday sixes, Saturday net clips, locker-room banter, and behind-the-scenes stories
              straight from Frankfurt turf.
            </p>

            <div className="relative z-10 pt-3 border-t border-dashed border-white/12 flex items-center justify-between gap-3">
              <span className="font-mono text-xs sm:text-sm font-extrabold text-[#F4C430]">
                @titans.tsgn
              </span>
              <span className="fc-pill fc-pill-gold px-4 h-8 text-xs">
                <span>FOLLOW US</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>

          {/* CRICHEROES CARD */}
          <a
            href={cricHeroesUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('social', 'cricheroes', source)}
            className="group relative rounded-3xl overflow-hidden bg-[#16171E] border border-white/12 hover:border-[#E52534] p-6 sm:p-7 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-1 shadow-[0_20px_50px_rgba(0,0,0,0.55)]"
          >
            {/* Subtle Crimson Ambient Corner Glow */}
            <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#E52534]/15 blur-3xl transition-opacity duration-300 group-hover:opacity-100 opacity-60" />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <span className="w-12 h-12 rounded-2xl bg-[#E52534] text-white flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                  <Trophy className="w-6 h-6 stroke-[2.2]" />
                </span>
                <div>
                  <span className="inline-block px-2 py-0.5 rounded-md bg-[#E52534]/20 text-[#ff6b77] font-mono text-[10px] font-bold uppercase tracking-widest">
                    OFFICIAL LIVE SCORECARDS
                  </span>
                  <div className="font-display text-3xl sm:text-[34px] leading-none text-[#F7F3E8] mt-1 group-hover:text-[#F4C430] transition-colors">
                    CRICHEROES
                  </div>
                </div>
              </div>

              <span className="w-9 h-9 rounded-full bg-white/8 group-hover:bg-[#E52534] text-[#F7F3E8] group-hover:text-white flex items-center justify-center transition-colors shrink-0">
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>

            <p className="relative z-10 text-sm text-[#D4D9E2]/80 leading-relaxed">
              Follow every Sunday ball-by-ball, explore official tournament leaderboards, and browse
              every Titan’s verified career stats.
            </p>

            <div className="relative z-10 pt-3 border-t border-dashed border-white/12 flex items-center justify-between gap-3">
              <span className="font-mono text-xs sm:text-sm font-extrabold text-[#F7F3E8]">
                Official Team Profile
              </span>
              <span className="fc-pill fc-pill-crimson px-4 h-8 text-xs">
                <span>LIVE SCORES</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
};
