import React, { useMemo, useState } from 'react';
import {
  SkipForward,
  ArrowRight,
  X,
  Crown,
  Flame,
  Shield,
  HelpCircle,
  Users,
  Swords,
  Handshake,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { TitansCrest } from '../common/TitansCrest';
import { TitansJerseyArt } from '../squad/TitansJerseyArt';

export type QuickIntent = 'trial' | 'friendly' | 'sponsor';

interface TitansIntroStoryProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onQuickAction: (intent: QuickIntent) => void;
}

export const TitansIntroStory: React.FC<TitansIntroStoryProps> = ({
  onSelectPlayer,
  onQuickAction,
}) => {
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
          SECTION 1: #intro — CINEMATIC FLOODLIT HERO + BESPOKE JERSEY TRIO
          ===================================================================== */}
      <section
        id="intro"
        className="relative min-h-[calc(100vh-36px)] flex flex-col justify-center px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-12 overflow-hidden"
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
          {/* Ambient Crimson & Gold Stadium Floodlight Glows */}
          <div className="absolute -top-24 right-12 w-[420px] h-[420px] rounded-full bg-[#F4C430]/14 blur-[120px]" />
          <div className="absolute bottom-10 left-1/3 w-[340px] h-[340px] rounded-full bg-[#E52534]/12 blur-[120px]" />
        </div>

        <div className="relative max-w-[1040px] mx-auto w-full">
          {/* Top Row */}
          <div className="flex items-center justify-between gap-4 mb-7">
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

            <a
              href="#squad"
              className="fc-pill fc-pill-ghost px-4 h-9 text-sm sm:text-base shrink-0 backdrop-blur-md"
            >
              <SkipForward className="w-4 h-4" />
              <span>SKIP TO SQUAD</span>
            </a>
          </div>

          {/* Vertical Scroll Hint on XL */}
          <div className="hidden xl:flex flex-col items-center gap-2 absolute -right-6 top-1/2 -translate-y-1/2 text-[#9BA2AE] text-[11px] font-mono tracking-wider pointer-events-none">
            <span className="vertical-text">↓ Scroll to see more…</span>
          </div>

          {/* Monumental Semantic H1 Lockup (SEO-friendly for "Cricket Club Frankfurt") */}
          <h1 className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-7">
            <span className="font-display text-[132px] sm:text-[180px] xl:text-[212px] leading-[0.82] text-[#F7F3E8] tracking-tighter drop-shadow-[0_14px_34px_rgba(0,0,0,0.65)] select-none">
              {players.length}
            </span>
            <span className="font-display text-[48px] sm:text-[66px] xl:text-[82px] leading-[0.88] text-[#F7F3E8] drop-shadow-[0_10px_28px_rgba(0,0,0,0.65)]">
              <span className="block">TITANS</span>
              <span className="block">ONE CLUB</span>
              <span className="block text-[#F4C430]">FRANKFURT</span>
            </span>
            <span className="sr-only"> — Cricket Club in Frankfurt, Germany</span>
          </h1>

          {/* Beloved Signature Club Manifesto Line */}
          <p className="mt-6 text-base sm:text-lg text-[#F7F3E8]/90 max-w-2xl leading-relaxed border-l-4 border-[#F4C430] pl-4">
            More than a cricket squad — a brotherhood forged on Frankfurt turf since {club.establishedYear}.
            Fearless chases, lethal death spells, and {players.length} characters who turn every Sunday
            into stadium night.
          </p>

          {/* Above-the-Fold "New here?" Quick-Action Bar (Trials · Friendlies · Sponsors) */}
          <div className="mt-6 rounded-2xl bg-[#191A20]/90 backdrop-blur-md border border-white/15 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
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

          {/* Spaced Headliner Jersey Cards (ZERO overlap clipping!) + Pitch */}
          <div className="mt-9 sm:mt-11 grid lg:grid-cols-12 gap-7 items-center">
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
              <p className="text-xs font-mono text-[#D4D9E2]/75 pt-1">
                Tap any Titan jersey above or scroll to enter the full locker room ↓
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: #numbers — VISUAL CAMPAIGN SHOWCASE + CORAL FLAME STAT
          ===================================================================== */}
      <section className="px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="max-w-[1040px] mx-auto grid lg:grid-cols-12 gap-8 items-center">
          {/* Left: Bold Campaign Numbers */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1C1D22] border border-white/12 font-mono text-[11px] font-bold uppercase tracking-widest text-[#F4C430]">
              <Flame className="w-3.5 h-3.5 text-[#E52534]" />
              2026 Ruchi Masters T20 · 4-Match Snapshot
            </div>

            <div className="flex flex-wrap items-end gap-4">
              <div className="inline-flex items-end gap-1.5">
                <span className="font-display text-[112px] sm:text-[148px] leading-[0.82] text-[#F7F3E8] select-none">
                  {club.seasonRecord.runsScored}
                </span>
                <svg
                  width="48"
                  height="68"
                  viewBox="0 0 60 84"
                  fill="none"
                  className="animate-flame mb-1.5 shrink-0"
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

              <div className="pb-1">
                <div className="font-display text-[34px] sm:text-[46px] leading-[0.9] text-[#F7F3E8]">
                  RUNS &amp; {totals.wickets} WICKETS
                </div>
                <span className="font-marker text-2xl sm:text-3xl text-[#E52534] crimson-wave -rotate-1 inline-block mt-1">
                  PURE FIREPOWER!!
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 text-xs font-mono font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-[#1C1D22] border border-white/12 text-[#F4C430]">
                {totals.sixes} SIXES SMASHED
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#1C1D22] border border-white/12 text-[#F7F3E8]">
                {totals.catches} CATCHES HELD
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#1C1D22] border border-white/12 text-[#D4D9E2]">
                NRR {club.seasonRecord.nrr}
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#F7F3E8]/80 max-w-xl leading-relaxed">
              Four seasons of Frankfurt turf battles have shaped a fearless unit — lethal seamers,
              explosive boundary hitters, and safe hands who back every teammate until the final ball.
            </p>
          </div>

          {/* Right: Bespoke Action Photography Frame */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl overflow-hidden border-2 border-[#F4C430]/45 shadow-[0_24px_60px_rgba(0,0,0,0.65)] group">
              <img
                src="/art/titans-bowler.jpg"
                alt="Titans fast bowler shattering stumps under floodlights"
                className="w-full h-[260px] sm:h-[310px] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="px-3 py-1 rounded-lg bg-[#E52534] text-white font-marker text-xs -rotate-1">
                  THE PACE CARTEL · 14 WICKETS
                </span>
                <span className="font-mono text-[11px] font-bold text-[#F4C430] bg-[#141416]/85 px-2.5 py-1 rounded-lg">
                  ECON 4.57
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: #manifesto — CROSSED-OUT MYTH + HIGH-CONTRAST STACK + MODAL
          ===================================================================== */}
      <section className="px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
        <div className="max-w-[1040px] mx-auto space-y-10">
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
                  stroke="#F7F3E8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  fill="none"
                />
              </svg>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-marker text-base text-[#D4D9E2]">♪ *DEAD BALL*</span>
              <span className="font-marker text-3xl sm:text-4xl text-[#E52534] -rotate-2">
                NO. WAY.
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-5 sm:gap-10">
            <div className="font-display text-[56px] sm:text-[78px] leading-[0.88] text-[#F7F3E8] shrink-0">
              TITANS ARE
            </div>

            <div className="font-display text-[42px] sm:text-[60px] leading-[0.88] select-none">
              <div className="text-[#F7F3E8]/35">OUR COLOURS</div>
              <div className="text-[#F7F3E8]/65">MEMORIES</div>
              <div className="text-[#F4C430]">BROTHERHOOD</div>
              <div className="text-[#F7F3E8]/65">&gt; 20 OVERS</div>
              <div className="text-[#F7F3E8]/35">FOREVER</div>
            </div>
          </div>

          <div className="flex justify-start sm:justify-end">
            <p className="font-marker text-2xl sm:text-3xl text-[#F4C430] -rotate-1">
              AND THAT’S WHY WE LOVE THIS GAME ♥
            </p>
          </div>

          {/* Origin CTA */}
          <div className="pt-4 text-center space-y-4 max-w-xl mx-auto">
            <p className="text-sm sm:text-base text-[#F7F3E8]/80 leading-relaxed">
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

            <div className="inline-flex items-start gap-2 text-left text-xs text-[#9BA2AE] max-w-md mx-auto pt-1">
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
                    src="/art/titans-huddle.jpg"
                    alt="Titans Squad Huddle"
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
