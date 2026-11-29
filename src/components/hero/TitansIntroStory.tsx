import React, { useMemo, useState } from 'react';
import { SkipForward, ArrowRight, X, Crown, Flame, Shield, HelpCircle } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { TitansCrest } from '../common/TitansCrest';
import { getInitials } from '../../utils/imageUtils';

interface TitansIntroStoryProps {
  onSelectPlayer: (player: TitanPlayer) => void;
}

export const TitansIntroStory: React.FC<TitansIntroStoryProps> = ({ onSelectPlayer }) => {
  const { data } = useClub();
  const [storyModalOpen, setStoryModalOpen] = useState(false);

  const { club, players } = data;

  const totals = useMemo(() => {
    const wickets = players.reduce((s, p) => s + p.stats.wickets, 0);
    const sixes = players.reduce((s, p) => s + p.stats.sixes, 0);
    const catches = players.reduce((s, p) => s + p.stats.catches, 0);
    return { wickets, sixes, catches };
  }, [players]);

  const headliners = useMemo(() => {
    const captain = players.find((p) => p.isCaptain);
    const mvp = [...players].sort((a, b) => b.stats.mvpPoints - a.stats.mvpPoints)[0];
    const topScorer = [...players].sort((a, b) => b.stats.runs - a.stats.runs)[0];
    const list: { tag: string; rotate: string; player: TitanPlayer }[] = [];
    const seen = new Set<string>();
    const add = (tag: string, rotate: string, p?: TitanPlayer) => {
      if (p && !seen.has(p.id)) {
        seen.add(p.id);
        list.push({ tag, rotate, player: p });
      }
    };
    add('CAPTAIN', '-rotate-3', captain);
    add('MVP · 7W', 'rotate-2', mvp);
    add('69 (29)', '-rotate-2', topScorer);
    return list;
  }, [players]);

  return (
    <div className="relative">
      {/* =====================================================================
          SECTION 1: #intro — OPENING STATEMENT HERO (Tight, Balanced Spacing)
          ===================================================================== */}
      <section
        id="intro"
        className="relative min-h-[calc(100vh-36px)] flex flex-col justify-center px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-12"
      >
        <div className="max-w-[1040px] mx-auto w-full">
          {/* Top Row: Whistle Doodle + SKIP TO SQUAD */}
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="inline-flex items-center gap-2 text-[#8E95A0] -rotate-2">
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
              <span className="font-marker text-base sm:text-lg leading-tight text-[#8E95A0]">
                *UMPIRE’S CALL — PLAY!*
              </span>
            </div>

            <a
              href="#squad"
              className="fc-pill fc-pill-ghost px-4 h-9 text-sm sm:text-base shrink-0"
            >
              <SkipForward className="w-4 h-4" />
              <span>SKIP TO SQUAD</span>
            </a>
          </div>

          {/* Vertical Scroll Hint on Right Edge (XL Desktop) */}
          <div className="hidden xl:flex flex-col items-center gap-2 absolute right-5 top-1/2 -translate-y-1/2 text-[#8E95A0] text-[11px] font-mono tracking-wider pointer-events-none">
            <span className="vertical-text">↓ Scroll to see more…</span>
          </div>

          {/* Monumental Numeral + Stacked Headline */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-7">
            <div className="font-display text-[136px] sm:text-[184px] xl:text-[216px] leading-[0.82] text-[#F7F3E8] tracking-tighter select-none">
              {players.length}
            </div>
            <div className="font-display text-[48px] sm:text-[66px] xl:text-[82px] leading-[0.88] text-[#F7F3E8]">
              <div>TITANS</div>
              <div>ONE CLUB</div>
              <div className="text-[#F4C430]">FRANKFURT</div>
            </div>
          </div>

          {/* Headliner Cutouts + Handwritten Pitch */}
          <div className="mt-9 sm:mt-12 grid md:grid-cols-12 gap-8 items-center">
            {/* Overlapping Polaroid Headliners */}
            <div className="md:col-span-6 flex items-center justify-center sm:justify-start -space-x-3 sm:-space-x-4 px-2 py-3">
              {headliners.map(({ tag, rotate, player }, i) => (
                <button
                  key={player.id}
                  onClick={() => onSelectPlayer(player)}
                  title={`Open ${player.name}'s dossier`}
                  className={`group relative w-[118px] sm:w-[142px] rounded-2xl bg-[#1D1E22] border-2 border-[#F4C430]/55 hover:border-[#E52534] p-2.5 text-left shadow-[0_16px_36px_rgba(0,0,0,0.65)] transition-all duration-300 hover:z-30 hover:scale-105 cursor-pointer ${rotate} ${
                    i === 1 ? 'z-20 -translate-y-3' : 'z-10'
                  }`}
                >
                  <div className="relative h-[100px] sm:h-[120px] rounded-xl overflow-hidden bg-[#121316] flex items-center justify-center">
                    {player.photoUrl ? (
                      <img
                        src={player.photoUrl}
                        alt={player.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <div className="font-display text-4xl text-[#F7F3E8] leading-none">
                          {getInitials(player.name)}
                        </div>
                        <div className="font-mono text-[10px] text-[#F4C430] mt-1">
                          #{player.jerseyNumber}
                        </div>
                      </div>
                    )}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#E52534] text-white font-marker text-[10px] leading-none">
                      {tag}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-base text-[#F7F3E8] truncate group-hover:text-[#F4C430]">
                    {player.name.split(' ')[0]}
                  </div>
                  <div className="font-marker text-[11px] text-[#8E95A0] truncate">
                    “{player.nickname}”
                  </div>
                </button>
              ))}
            </div>

            {/* Handwritten Gold & Crimson Pitch */}
            <div className="md:col-span-6 space-y-3">
              <p className="font-marker text-2xl sm:text-[28px] leading-[1.1] text-[#F4C430]">
                FORGED ON FRANKFURT TURF SINCE {club.establishedYear}. EVERY OVER PLAYED LIKE A FINAL,
              </p>
              <div className="flex items-center gap-3">
                <span className="font-marker text-3xl sm:text-4xl text-[#E52534] crimson-wave -rotate-1 inline-block">
                  RIGHT?!
                </span>
                <svg width="42" height="32" viewBox="0 0 46 36" fill="none" className="text-[#F4C430]">
                  <path
                    d="M15 26C15 26 5 19.5 5 12.5C5 9 7.8 6.5 10.8 6.5C13 6.5 14.5 7.8 15 9.2C15.5 7.8 17 6.5 19.2 6.5C22.2 6.5 25 9 25 12.5C25 19.5 15 26 15 26Z"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M34 31C34 31 28 27 28 22.8C28 20.6 29.7 19 31.5 19C32.8 19 33.7 19.8 34 20.7C34.3 19.8 35.2 19 36.5 19C38.3 19 40 20.6 40 22.8C40 27 34 31 34 31Z"
                    stroke="#E52534"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="text-xs font-mono text-[#8E95A0] pt-1">
                Tap any headliner card or scroll down to meet all {players.length} Titans ↓
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: #numbers — GIANT CRIMSON FLAME STAT
          ===================================================================== */}
      <section className="px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="max-w-[1040px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end gap-5 sm:gap-8">
            <div className="inline-flex items-end gap-2 shrink-0">
              <span className="font-display text-[120px] sm:text-[164px] leading-[0.82] text-[#F7F3E8] select-none">
                {club.seasonRecord.runsScored}
              </span>
              <svg
                width="52"
                height="74"
                viewBox="0 0 60 84"
                fill="none"
                className="animate-flame mb-2 shrink-0"
                aria-hidden="true"
              >
                <path
                  d="M30 4C35 20 52 28 52 48C52 66 42 78 29 78C16 78 6 67 6 51C6 39 14 31 19 25C18 34 23 39 27 40C24 27 25 14 30 4Z"
                  fill="#E52534"
                />
                <path
                  d="M31 35C34 44 42 48 42 58C42 66 36 72 29 72C22 72 17 66 17 58C17 51 22 46 26 43C26 48 28 51 31 35Z"
                  fill="#F4C430"
                />
              </svg>
            </div>

            <div className="space-y-2 pb-1">
              <div className="font-display text-[36px] sm:text-[52px] leading-[0.9] text-[#F7F3E8]">
                RUNS SMASHED &amp; {totals.wickets} WICKETS TAKEN
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <span className="font-marker text-3xl sm:text-4xl text-[#E52534] crimson-wave -rotate-1 inline-block">
                  EVERY SEASON!!
                </span>
                <span className="font-mono text-xs text-[#8E95A0] uppercase">
                  {totals.sixes} SIXES · {totals.catches} CATCHES · NRR {club.seasonRecord.nrr}
                </span>
              </div>
            </div>
          </div>

          <p className="mt-7 text-sm sm:text-base text-[#F7F3E8]/78 max-w-2xl leading-relaxed">
            Beyond scoreboards and Ruchi Masters T20 clashes, Titans is built on fearless strokeplay,
            ruthless bowling spells, and backing every single teammate from ball one to the final over.
          </p>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: #manifesto — CROSSED-OUT MYTH + FADING STACK + STORY MODAL
          ===================================================================== */}
      <section className="px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="max-w-[1040px] mx-auto space-y-10">
          {/* Crossed-Out Myth */}
          <div className="space-y-2.5">
            <div className="relative inline-block">
              <p className="font-marker text-2xl sm:text-3xl text-[#E52534] leading-tight -rotate-1">
                “ISN’T IT JUST A SUNDAY CLUB TEAM?”
              </p>
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 420 50"
                preserveAspectRatio="none"
              >
                <path
                  d="M4 27 Q210 17 416 24"
                  stroke="#8E95A0"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-marker text-base text-[#8E95A0]">♪ *DEAD BALL*</span>
              <span className="font-marker text-3xl sm:text-4xl text-[#E52534] -rotate-2">
                NO. WAY.
              </span>
            </div>
          </div>

          {/* Monumental Statement + Fading Stack */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-10">
            <div className="font-display text-[56px] sm:text-[80px] leading-[0.88] text-[#F7F3E8] shrink-0">
              TITANS ARE
            </div>

            <div className="font-display text-[42px] sm:text-[62px] leading-[0.88] select-none">
              <div className="text-[#F7F3E8]/18">OUR COLOURS</div>
              <div className="text-[#F7F3E8]/45">MEMORIES</div>
              <div className="text-[#F4C430]">BROTHERHOOD</div>
              <div className="text-[#F7F3E8]/45">&gt; 20 OVERS</div>
              <div className="text-[#F7F3E8]/18">FOREVER</div>
            </div>
          </div>

          <div className="flex justify-start sm:justify-end">
            <p className="font-marker text-2xl sm:text-3xl text-[#F4C430] -rotate-1">
              AND THAT’S WHY WE LOVE THIS GAME ♥
            </p>
          </div>

          {/* Origin CTA */}
          <div className="pt-6 text-center space-y-4 max-w-xl mx-auto">
            <p className="text-sm sm:text-base text-[#F7F3E8]/78 leading-relaxed">
              Started in {club.establishedYear} by a crew of cricket-obsessed friends in Frankfurt who
              wanted something bigger than pickup games.
            </p>

            <div>
              <button
                onClick={() => setStoryModalOpen(true)}
                className="fc-pill fc-pill-gold px-7 h-12 text-xl shadow-[0_14px_34px_rgba(244,196,48,0.28)]"
              >
                <ArrowRight className="w-5 h-5" />
                <span>FIND OUT HOW IT STARTED</span>
              </button>
            </div>

            <div className="inline-flex items-start gap-2 text-left text-xs text-[#8E95A0] max-w-md mx-auto pt-1">
              <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#F4C430]" />
              <span className="italic">
                * Did you know? Our club code is <strong className="text-[#F7F3E8]">TT</strong>, and our
                squad averaged over 5 catches per match in the 2026 Ruchi Masters campaign!
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ORIGIN STORY MODAL */}
      {storyModalOpen && (
        <div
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
                    src={club.heroBannerUrl}
                    alt="Titans Squad"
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
                        className="rounded-xl bg-[#1D1E22] border border-white/10 p-3"
                      >
                        <Icon className="w-4 h-4 text-[#F4C430] mb-1" />
                        <div className="text-[10px] font-mono uppercase text-[#8E95A0]">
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
