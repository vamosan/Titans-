import React, { useState } from 'react';
import {
  Scissors,
  ChevronDown,
  ChevronUp,
  MapPin,
  CheckCircle2,
  ArrowUpRight,
  Trash2,
  Flame,
  Trophy,
  Users,
  Sparkles,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';

interface TeamJourneySectionProps {
  onSelectPlayerByName: (name: string) => void;
}

const STEP_ICONS = [Sparkles, Flame, Users, Trophy];

export const TeamJourneySection: React.FC<TeamJourneySectionProps> = ({
  onSelectPlayerByName,
}) => {
  const { data, isAdmin, deleteMilestone } = useClub();
  const [hoveredStep, setHoveredStep] = useState<number>(data.journey.length - 1);
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const latest = data.journey[data.journey.length - 1];
    return latest ? { [latest.id]: true } : {};
  });

  const toggleChapter = (id: string) => {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpToChapter = (id: string, idx: number) => {
    setHoveredStep(idx);
    setOpenIds((prev) => ({ ...prev, [id]: true }));
    const el = document.getElementById(`chapter-${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="journey" className="relative px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-14">
      <div className="max-w-[1040px] mx-auto">
        {/* Asymmetric 2-Column Overview */}
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center mb-16">
          <div className="lg:col-span-6">
            <h2 className="font-display text-[52px] sm:text-[68px] xl:text-[78px] leading-[0.88] text-[#F7F3E8]">
              <div>FROM 2022</div>
              <div>NETS TO THE</div>
              <div>BIG STAGE</div>
              <div className="mt-1">
                <span className="relative inline-block px-2">
                  <span className="relative z-10">OUR</span>
                  <svg
                    className="absolute -inset-x-2 -inset-y-1 w-[calc(100%+16px)] h-[calc(100%+8px)] pointer-events-none"
                    viewBox="0 0 180 90"
                    fill="none"
                    preserveAspectRatio="none"
                  >
                    <ellipse
                      cx="90"
                      cy="45"
                      rx="82"
                      ry="36"
                      stroke="#F4C430"
                      strokeWidth="5"
                      transform="rotate(-4 90 45)"
                    />
                  </svg>
                </span>{' '}
                JOURNEY
              </div>
            </h2>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {data.journey.map((chapter, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              const isActive = hoveredStep === idx;
              return (
                <div key={chapter.id} className="relative">
                  <button
                    onMouseEnter={() => setHoveredStep(idx)}
                    onClick={() => jumpToChapter(chapter.id, idx)}
                    className={`w-full text-left flex items-center justify-between gap-4 p-3.5 rounded-2xl border transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'opacity-100 translate-x-1 bg-[#1C1D22] border-[#F4C430]/55 shadow-lg'
                        : 'opacity-80 hover:opacity-100 bg-[#18191D]/60 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <div
                        className={`font-marker text-2xl sm:text-3xl leading-none ${
                          isActive ? 'text-[#F4C430]' : 'text-[#D4D9E2]'
                        }`}
                      >
                        CHAPTER #{idx + 1} · {chapter.year}
                      </div>
                      <div className="font-bold text-sm sm:text-base text-[#F7F3E8] uppercase tracking-wide mt-1">
                        {chapter.title}
                      </div>
                    </div>

                    <div
                      className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 transition-transform ${
                        isActive
                          ? 'border-[#F4C430] text-[#F4C430] bg-[#F4C430]/12 wiggle-active'
                          : 'border-white/20 text-[#D4D9E2]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                  </button>

                  {idx < data.journey.length - 1 && (
                    <div className="pl-5 -my-1.5 pointer-events-none">
                      <svg width="24" height="24" viewBox="0 0 24 26" fill="none">
                        <path
                          d="M10 2 C4 9, 6 17, 14 23 M14 23 L8 21 M14 23 L14 16"
                          stroke="#8E95A0"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Scissor Cut-Line Chapter Accordions */}
        <div className="space-y-10">
          {data.journey.map((chapter, idx) => {
            const isOpen = Boolean(openIds[chapter.id]);
            return (
              <article id={`chapter-${chapter.id}`} key={chapter.id} className="scroll-mt-24">
                <div className="flex items-center gap-3 mb-6">
                  <Scissors
                    className={`w-5 h-5 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'text-[#F4C430] -rotate-12' : 'text-[#8E95A0]'
                    }`}
                  />
                  <div className="dashed-chalk flex-1" />
                </div>

                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                  <div>
                    <div className="font-marker text-2xl sm:text-3xl text-[#E52534] -rotate-1 inline-block">
                      CHAPTER #{idx + 1} · {chapter.year}
                    </div>
                    <h3 className="font-display text-[40px] sm:text-[56px] leading-[0.9] text-[#F7F3E8] mt-1">
                      {chapter.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0">
                    {isAdmin && (
                      <button
                        onClick={() => {
                          if (window.confirm(`Delete "${chapter.title}"?`)) {
                            deleteMilestone(chapter.id);
                          }
                        }}
                        className="w-10 h-10 rounded-full bg-[#E52534]/20 text-[#E52534] hover:bg-[#E52534] hover:text-white flex items-center justify-center cursor-pointer"
                        title="Delete chapter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => toggleChapter(chapter.id)}
                      className="fc-pill fc-pill-gold px-5 h-11 text-lg"
                    >
                      <span>{isOpen ? 'LESS INFO' : 'MORE INFO'}</span>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="mt-7 grid md:grid-cols-12 gap-7 items-start">
                    <div className="md:col-span-5 relative rounded-2xl overflow-hidden border-2 border-white/12 bg-[#121316]">
                      <img
                        src={chapter.photoUrl}
                        alt={chapter.title}
                        className="w-full h-[240px] sm:h-[280px] object-cover"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-[#F4C430] text-[#111113] font-marker text-sm -rotate-2">
                        {chapter.badge}
                      </span>
                      {chapter.scoreline && (
                        <div className="absolute bottom-3 inset-x-3 px-3 py-2 rounded-xl bg-[#141416]/92 border border-[#F4C430]/40 font-mono text-xs font-bold text-[#F7F3E8]">
                          {chapter.scoreline}
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-7 space-y-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-marker text-xl text-[#F4C430]">
                          {chapter.subtitle}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-[#8E95A0]">
                          <MapPin className="w-3.5 h-3.5 text-[#E52534]" />
                          {chapter.location}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base text-[#F7F3E8]/80 leading-relaxed">
                        {chapter.story}
                      </p>

                      <ul className="space-y-2">
                        {chapter.highlights.map((hl) => (
                          <li
                            key={hl}
                            className="flex items-start gap-2.5 text-sm text-[#F7F3E8]/90"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#F4C430] shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>

                      {chapter.keyHeroes.length > 0 && (
                        <div className="pt-4 border-t border-dashed border-white/15">
                          <div className="font-marker text-sm text-[#8E95A0] mb-2.5">
                            CHAPTER HEROES (TAP TO OPEN DOSSIER):
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {chapter.keyHeroes.map((hero, hIdx) => (
                              <button
                                key={hero}
                                onClick={() => onSelectPlayerByName(hero)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1D1E22] hover:bg-[#F4C430] text-[#F7F3E8] hover:text-[#111113] border border-white/15 hover:border-[#F4C430] font-mono text-xs font-bold transition-colors cursor-pointer"
                              >
                                <span className="text-[#E52534]">{hIdx + 1}.</span>
                                {hero}
                                <ArrowUpRight className="w-3.5 h-3.5" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {/* Club Manifesto + Blended Monochrome Salute Artwork */}
        <div className="mt-14 rounded-3xl bg-[#141416] border border-white/12 p-6 sm:p-9">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-2">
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

              <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8">
                <div className="font-display text-[44px] sm:text-[60px] leading-[0.88] text-[#F7F3E8] shrink-0">
                  TITANS ARE
                </div>
                <div className="font-display text-[34px] sm:text-[46px] leading-[0.9] select-none">
                  <div className="text-[#F7F3E8]/35">OUR COLOURS</div>
                  <div className="text-[#F7F3E8]/65">MEMORIES</div>
                  <div className="text-[#F4C430]">BROTHERHOOD</div>
                  <div className="text-[#F7F3E8]/65">&gt; 20 OVERS</div>
                  <div className="text-[#F7F3E8]/35">FOREVER</div>
                </div>
              </div>
            </div>

            {/* Blended Monochrome Bow/Salute on Crimson Disc */}
            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="relative w-full max-w-[300px] aspect-square flex items-center justify-center">
                <img
                  src="/art/titans-editorial-bow.jpg"
                  alt="Minimalist monochrome cricketer salute on Titan Crimson disc"
                  style={{
                    WebkitMaskImage:
                      'radial-gradient(circle at 50% 52%, #000 58%, transparent 94%)',
                    maskImage:
                      'radial-gradient(circle at 50% 52%, #000 58%, transparent 94%)',
                  }}
                  className="w-full h-full object-contain mix-blend-lighten select-none pointer-events-none"
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-dashed border-white/15 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="font-marker text-3xl text-[#E52534] leading-none shrink-0">“</div>
            <p className="text-sm sm:text-base text-[#F7F3E8]/85 leading-relaxed font-medium">
              Scorecards fade and trophies collect dust — what stays forever are the laughs in the
              huddle, the post-match chai debates, and the teammates who have your back in the 20th
              over.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
