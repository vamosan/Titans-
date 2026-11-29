import React, { useMemo, useState } from 'react';
import { SkipForward, ArrowRight, X, Crown, Flame, Shield, HelpCircle } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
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
          SECTION 1: #intro — GIANT CONDENSED HERO (Exact FC88 Opening Screen)
          ===================================================================== */}
      <section
        id="intro"
        className="relative min-h-[88vh] flex flex-col justify-center px-6 sm:px-10 lg:px-14 pt-28 lg:pt-20 pb-16 overflow-hidden"
      >
        {/* Top Row: Whistle Doodle left + SKIP TO SQUAD pill right */}
        <div className="flex items-center justify-between gap-4 mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 text-[#73836F] -rotate-3">
            <svg width="26" height="26" viewBox="0 0 28 28" fill="none" className="shrink-0">
              <path
                d="M11 22V8L23 5V18"
                stroke="#73836F"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="8" cy="22" r="3" stroke="#73836F" strokeWidth="2.4" />
              <circle cx="20" cy="18" r="3" stroke="#73836F" strokeWidth="2.4" />
            </svg>
            <span className="font-marker text-base sm:text-lg leading-tight text-[#73836F]">
              *UMPIRE’S CALL — PLAY!*
            </span>
          </div>

          <a
            href="#squad"
            className="fc-pill fc-pill-ghost px-4 h-10 text-sm sm:text-base shrink-0"
          >
            <SkipForward className="w-4 h-4" />
            <span>SKIP TO SQUAD</span>
          </a>
        </div>

        {/* Vertical Scroll Hint on Right Edge (Desktop) */}
        <div className="hidden xl:flex flex-col items-center gap-2 absolute right-5 top-1/2 -translate-y-1/2 text-[#73836F] text-xs font-mono tracking-wider pointer-events-none">
          <span className="vertical-text">↓ Scroll to see more…</span>
        </div>

        {/* Giant Numeral + Stacked Condensed Title */}
        <div className="max-w-[960px] mx-auto w-full">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-7">
            <div className="font-display text-[150px] sm:text-[210px] xl:text-[250px] leading-[0.8] text-[#CEEEC6] tracking-tighter select-none">
              {players.length}
            </div>
            <div className="font-display text-[54px] sm:text-[74px] xl:text-[92px] leading-[0.86] text-[#CEEEC6]">
              <div>TITANS</div>
              <div>ONE CLUB</div>
              <div className="text-[#00CF78]">FRANKFURT</div>
            </div>
          </div>

          {/* Overlapping Cutout Headliners Collage + Handwritten Marker Pitch */}
          <div className="mt-8 sm:mt-10 grid md:grid-cols-12 gap-8 items-center">
            {/* Overlapping Polaroid-style Headliner Cutouts */}
            <div className="md:col-span-6 flex items-center justify-start sm:justify-center -space-x-4 pt-2">
              {headliners.map(({ tag, rotate, player }, i) => (
                <button
                  key={player.id}
                  onClick={() => onSelectPlayer(player)}
                  title={`Open ${player.name}'s dossier`}
                  className={`group relative w-[124px] sm:w-[146px] rounded-2xl bg-[#222522] border-2 border-[#00CF78]/50 hover:border-[#00CF78] p-2.5 text-left shadow-[0_18px_40px_rgba(0,0,0,0.65)] transition-all duration-300 hover:z-30 hover:scale-105 cursor-pointer ${rotate} ${
                    i === 1 ? 'z-20 -translate-y-3' : 'z-10'
                  }`}
                >
                  <div className="relative h-[108px] sm:h-[124px] rounded-xl overflow-hidden bg-[#161a17] flex items-center justify-center">
                    {player.photoUrl ? (
                      <img
                        src={player.photoUrl}
                        alt={player.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center">
                        <div className="font-display text-4xl text-[#CEEEC6] leading-none">
                          {getInitials(player.name)}
                        </div>
                        <div className="font-mono text-[10px] text-[#00CF78] mt-1">
                          #{player.jerseyNumber}
                        </div>
                      </div>
                    )}
                    <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#00CF78] text-[#00554B] font-marker text-[10px] leading-none">
                      {tag}
                    </span>
                  </div>
                  <div className="mt-2 font-display text-base text-[#CEEEC6] truncate group-hover:text-[#00CF78]">
                    {player.name.split(' ')[0]}
                  </div>
                  <div className="font-marker text-[11px] text-[#73836F] truncate">
                    “{player.nickname}”
                  </div>
                </button>
              ))}
            </div>

            {/* Handwritten Marker Tagline + RIGHT?! + Hearts */}
            <div className="md:col-span-6 space-y-3">
              <p className="font-marker text-2xl sm:text-[28px] xl:text-[32px] leading-[1.08] text-[#00CF78]">
                FORGED ON FRANKFURT TURF SINCE {club.establishedYear}. EVERY OVER PLAYED LIKE A FINAL,
              </p>
              <div className="flex items-center gap-3">
                <span className="font-marker text-3xl sm:text-4xl text-[#00CF78] border-b-4 border-[#00CF78] pb-0.5 -rotate-1 inline-block">
                  RIGHT?!
                </span>
                {/* Hand-drawn hearts doodle */}
                <svg width="46" height="36" viewBox="0 0 46 36" fill="none" className="text-[#73836F]">
                  <path
                    d="M15 26C15 26 5 19.5 5 12.5C5 9 7.8 6.5 10.8 6.5C13 6.5 14.5 7.8 15 9.2C15.5 7.8 17 6.5 19.2 6.5C22.2 6.5 25 9 25 12.5C25 19.5 15 26 15 26Z"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M34 31C34 31 28 27 28 22.8C28 20.6 29.7 19 31.5 19C32.8 19 33.7 19.8 34 20.7C34.3 19.8 35.2 19 36.5 19C38.3 19 40 20.6 40 22.8C40 27 34 31 34 31Z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <p className="text-xs font-mono text-[#73836F] pt-1">
                Tap any headliner card above or scroll to meet all {players.length} Titans ↓
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: #numbers — GIANT CORAL FLAME STAT (FC88 Signature Beat)
          ===================================================================== */}
      <section className="px-6 sm:px-10 lg:px-14 py-16 sm:py-24 max-w-[980px] mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end gap-5 sm:gap-8">
          {/* Giant Number with Animated Coral Flame Cutout */}
          <div className="relative inline-flex items-end shrink-0">
            <span className="font-display text-[145px] sm:text-[190px] leading-[0.8] text-[#CEEEC6] select-none">
              {club.seasonRecord.runsScored}
            </span>
            <svg
              width="58"
              height="82"
              viewBox="0 0 60 84"
              fill="none"
              className="animate-flame -ml-6 mb-2 shrink-0"
              aria-hidden="true"
            >
              <path
                d="M30 4C35 20 52 28 52 48C52 66 42 78 29 78C16 78 6 67 6 51C6 39 14 31 19 25C18 34 23 39 27 40C24 27 25 14 30 4Z"
                fill="#EB4545"
              />
              <path
                d="M31 35C34 44 42 48 42 58C42 66 36 72 29 72C22 72 17 66 17 58C17 51 22 46 26 43C26 48 28 51 31 35Z"
                fill="#CEEEC6"
              />
            </svg>
          </div>

          <div className="space-y-2 pb-1">
            <div className="font-display text-[40px] sm:text-[56px] leading-[0.88] text-[#CEEEC6]">
              RUNS SMASHED & {totals.wickets} WICKETS TAKEN
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-marker text-3xl sm:text-4xl text-[#EB4545] coral-wave -rotate-2 inline-block">
                EVERY SEASON!!
              </span>
              <span className="font-mono text-xs text-[#73836F] uppercase">
                {totals.sixes} SIXES · {totals.catches} CATCHES · NRR {club.seasonRecord.nrr}
              </span>
            </div>
          </div>
        </div>

        <p className="mt-8 text-base sm:text-lg text-[#CEEEC6]/80 max-w-2xl leading-relaxed">
          Beyond the scoreboards and Ruchi Masters T20 battles, Titans is built on fearless strokeplay,
          ruthless bowling spells, and backing every single teammate from ball one to the final over.
        </p>
      </section>

      {/* =====================================================================
          SECTION 3: #manifesto — CROSSED-OUT MYTH + FADING STACK + STORY MODAL
          ===================================================================== */}
      <section className="px-6 sm:px-10 lg:px-14 py-16 sm:py-24 max-w-[980px] mx-auto space-y-12">
        {/* Crossed-Out Myth Quote */}
        <div className="space-y-3">
          <div className="relative inline-block">
            <p className="font-marker text-2xl sm:text-3xl text-[#EB4545] leading-tight -rotate-1">
              “ISN’T IT JUST A SUNDAY CLUB TEAM?”
            </p>
            {/* Hand-drawn strike-through line */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none"
              viewBox="0 0 420 50"
              preserveAspectRatio="none"
            >
              <path
                d="M4 28 Q210 18 416 24"
                stroke="#73836F"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            </svg>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-marker text-base text-[#73836F]">♪ *DEAD BALL*</span>
            <span className="font-marker text-3xl sm:text-4xl text-[#EB4545] -rotate-2">
              NO. WAY.
            </span>
          </div>
        </div>

        {/* Split Monumental Statement + Fading Vertical Stack */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-10">
          <div className="font-display text-[64px] sm:text-[86px] leading-[0.88] text-[#CEEEC6] shrink-0">
            TITANS ARE
          </div>

          <div className="font-display text-[48px] sm:text-[68px] leading-[0.88] select-none">
            <div className="text-[#CEEEC6]/18">OUR COLOURS</div>
            <div className="text-[#CEEEC6]/45">MEMORIES</div>
            <div className="text-[#CEEEC6]">BROTHERHOOD</div>
            <div className="text-[#CEEEC6]/45">&gt; 20 OVERS</div>
            <div className="text-[#CEEEC6]/18">FOREVER</div>
          </div>
        </div>

        <div className="flex justify-start sm:justify-end">
          <p className="font-marker text-2xl sm:text-3xl text-[#00CF78] -rotate-1">
            AND THAT’S WHY WE LOVE THIS GAME ♥
          </p>
        </div>

        {/* Founders / Origin CTA (Opens FC88-Style Modal) */}
        <div className="pt-8 text-center space-y-5 max-w-xl mx-auto">
          <p className="text-sm sm:text-base text-[#CEEEC6]/80 leading-relaxed">
            Started in {club.establishedYear} by a crew of cricket-obsessed friends in Frankfurt who
            wanted something bigger than pickup games.
          </p>

          <div>
            <button
              onClick={() => setStoryModalOpen(true)}
              className="fc-pill fc-pill-green px-7 h-12 text-xl shadow-[0_14px_34px_rgba(0,207,120,0.28)]"
            >
              <ArrowRight className="w-5 h-5" />
              <span>FIND OUT HOW IT STARTED</span>
            </button>
          </div>

          <div className="inline-flex items-start gap-2 text-left text-xs text-[#73836F] max-w-md mx-auto pt-1">
            <HelpCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#73836F]" />
            <span className="italic">
              * Did you know? Our club code is <strong className="text-[#CEEEC6]">TT</strong>, and our
              squad averaged over 5 catches per match in the 2026 Ruchi Masters campaign!
            </span>
          </div>
        </div>
      </section>

      {/* =====================================================================
          FC88-STYLE ORIGIN STORY MODAL (Blurred Backdrop + Radiating Badge)
          ===================================================================== */}
      {storyModalOpen && (
        <div
          onClick={() => setStoryModalOpen(false)}
          className="fixed inset-0 z-[105] bg-[#121212]/85 backdrop-blur-2xl flex items-center justify-center p-4 sm:p-8 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl rounded-3xl chalk-grain border border-[#73836F]/35 p-6 sm:p-10 shadow-2xl"
          >
            {/* Floating Neon Green Circular X Close Button */}
            <button
              onClick={() => setStoryModalOpen(false)}
              aria-label="Close Story"
              className="absolute top-5 right-5 w-11 h-11 rounded-full bg-[#00CF78] text-[#00554B] hover:scale-110 transition-transform flex items-center justify-center cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.8]" />
            </button>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              {/* Left Cutout Squad Photo + Radiating TITANS Burst */}
              <div className="md:col-span-5 relative">
                <div className="rounded-3xl overflow-hidden border-2 border-[#00CF78]/40 bg-[#141414]">
                  <img
                    src={club.heroBannerUrl}
                    alt="Titans Squad"
                    className="w-full h-[260px] sm:h-[310px] object-cover"
                  />
                </div>
                <div className="absolute -bottom-4 -left-3 px-4 py-1.5 rounded-2xl bg-[#181818] border-2 border-[#00CF78] -rotate-6 shadow-xl">
                  <span className="font-display text-2xl text-[#CEEEC6] tracking-wider">
                    TITANS
                  </span>
                  <span className="ml-1.5 font-marker text-sm text-[#00CF78]">EST. 2022</span>
                </div>
              </div>

              {/* Right Narrative */}
              <div className="md:col-span-7 space-y-4">
                <div>
                  <div className="font-marker text-2xl text-[#00CF78]">HELLO! WE ARE…</div>
                  <h3 className="font-display text-[48px] sm:text-[60px] leading-[0.88] text-[#CEEEC6] mt-1">
                    TITANS FRANKFURT
                  </h3>
                </div>

                <p className="text-sm sm:text-[15px] text-[#CEEEC6]/85 leading-relaxed">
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
                        className="rounded-xl bg-[#222522] border border-[#73836F]/30 p-3"
                      >
                        <Icon className="w-4 h-4 text-[#00CF78] mb-1" />
                        <div className="text-[10px] font-mono uppercase text-[#73836F]">
                          {item.label}
                        </div>
                        <div className="font-bold text-xs sm:text-sm text-[#CEEEC6]">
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
