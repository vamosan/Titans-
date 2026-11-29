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
    <section id="journey" className="relative px-6 sm:px-10 lg:px-14 py-16 sm:py-24">
      <div className="max-w-[1040px] mx-auto">
        {/* ===================================================================
            PART A: FC88 ASYMMETRIC "GAME PLAN" 2-COLUMN OVERVIEW
            =================================================================== */}
        <div className="grid lg:grid-cols-12 gap-10 items-center mb-20">
          {/* Left Giant Stacked Headline with Hand-Drawn Green Circle */}
          <div className="lg:col-span-6">
            <h2 className="font-display text-[56px] sm:text-[74px] xl:text-[84px] leading-[0.87] text-[#CEEEC6]">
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
                      stroke="#00CF78"
                      strokeWidth="5"
                      transform="rotate(-4 90 45)"
                    />
                  </svg>
                </span>{' '}
                JOURNEY
              </div>
            </h2>
          </div>

          {/* Right Interactive Vertical Steps (Dimmed inactive, Neon Green active) */}
          <div className="lg:col-span-6 space-y-5">
            {data.journey.map((chapter, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              const isActive = hoveredStep === idx;
              return (
                <div key={chapter.id} className="relative">
                  <button
                    onMouseEnter={() => setHoveredStep(idx)}
                    onClick={() => jumpToChapter(chapter.id, idx)}
                    className={`w-full text-left flex items-center justify-between gap-4 p-3 rounded-2xl transition-all duration-300 cursor-pointer ${
                      isActive ? 'opacity-100 translate-x-1' : 'opacity-50 hover:opacity-85'
                    }`}
                  >
                    <div>
                      <div
                        className={`font-marker text-2xl sm:text-3xl leading-none ${
                          isActive ? 'text-[#00CF78]' : 'text-[#73836F]'
                        }`}
                      >
                        CHAPTER #{idx + 1} · {chapter.year}
                      </div>
                      <div className="font-bold text-sm sm:text-base text-[#CEEEC6] uppercase tracking-wide mt-1">
                        {chapter.title}
                      </div>
                    </div>

                    <div
                      className={`w-12 h-12 rounded-2xl border-2 flex items-center justify-center shrink-0 transition-transform ${
                        isActive
                          ? 'border-[#00CF78] text-[#00CF78] bg-[#00CF78]/10 wiggle-active'
                          : 'border-[#73836F]/50 text-[#73836F]'
                      }`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                  </button>

                  {idx < data.journey.length - 1 && (
                    <div className="pl-5 -my-2 pointer-events-none">
                      <svg width="24" height="26" viewBox="0 0 24 26" fill="none">
                        <path
                          d="M10 2 C4 9, 6 17, 14 23 M14 23 L8 21 M14 23 L14 16"
                          stroke="#73836F"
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

        {/* ===================================================================
            PART B: FC88 SCISSOR CUT-LINE EXPANDABLE CHAPTER ACCORDIONS
            =================================================================== */}
        <div className="space-y-12">
          {data.journey.map((chapter, idx) => {
            const isOpen = Boolean(openIds[chapter.id]);
            return (
              <article
                id={`chapter-${chapter.id}`}
                key={chapter.id}
                className="scroll-mt-24"
              >
                {/* Scissor Cut-Line */}
                <div className="flex items-center gap-3 mb-7">
                  <Scissors
                    className={`w-6 h-6 shrink-0 transition-transform duration-300 ${
                      isOpen ? 'text-[#00CF78] -rotate-12' : 'text-[#73836F]'
                    }`}
                  />
                  <div className="dashed-chalk flex-1" />
                </div>

                {/* Accordion Header Row */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-5">
                  <div>
                    <div className="font-marker text-2xl sm:text-3xl text-[#00CF78] -rotate-1 inline-block">
                      CHAPTER #{idx + 1} · {chapter.year}
                    </div>
                    <h3 className="font-display text-[44px] sm:text-[62px] leading-[0.88] text-[#CEEEC6] mt-1">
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
                        className="w-10 h-10 rounded-full bg-[#EB4545]/20 text-[#EB4545] hover:bg-[#EB4545] hover:text-white flex items-center justify-center cursor-pointer"
                        title="Delete chapter"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => toggleChapter(chapter.id)}
                      className="fc-pill fc-pill-green px-5 h-11 text-lg"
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

                {/* Expanded Chapter Content */}
                {isOpen && (
                  <div className="mt-8 grid md:grid-cols-12 gap-7 items-start">
                    {/* Photo */}
                    <div className="md:col-span-5 relative rounded-2xl overflow-hidden border-2 border-[#73836F]/35 bg-[#141714]">
                      <img
                        src={chapter.photoUrl}
                        alt={chapter.title}
                        className="w-full h-[250px] sm:h-[290px] object-cover"
                      />
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-lg bg-[#00CF78] text-[#00554B] font-marker text-sm -rotate-2">
                        {chapter.badge}
                      </span>
                      {chapter.scoreline && (
                        <div className="absolute bottom-3 inset-x-3 px-3 py-2 rounded-xl bg-[#181818]/92 border border-[#00CF78]/40 font-mono text-xs font-bold text-[#CEEEC6]">
                          {chapter.scoreline}
                        </div>
                      )}
                    </div>

                    {/* Story, Highlights & Clickable Heroes */}
                    <div className="md:col-span-7 space-y-5">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-marker text-xl text-[#EB4545]">
                          {chapter.subtitle}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-mono text-[#73836F]">
                          <MapPin className="w-3.5 h-3.5 text-[#00CF78]" />
                          {chapter.location}
                        </span>
                      </div>

                      <p className="text-sm sm:text-base text-[#CEEEC6]/82 leading-relaxed">
                        {chapter.story}
                      </p>

                      <ul className="space-y-2">
                        {chapter.highlights.map((hl) => (
                          <li
                            key={hl}
                            className="flex items-start gap-2.5 text-sm text-[#CEEEC6]/90"
                          >
                            <CheckCircle2 className="w-4 h-4 text-[#00CF78] shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>

                      {chapter.keyHeroes.length > 0 && (
                        <div className="pt-4 border-t border-dashed border-[#73836F]/35">
                          <div className="font-marker text-sm text-[#73836F] mb-2.5">
                            CHAPTER HEROES (TAP TO OPEN DOSSIER):
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {chapter.keyHeroes.map((hero, hIdx) => (
                              <button
                                key={hero}
                                onClick={() => onSelectPlayerByName(hero)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1e211e] hover:bg-[#00CF78] text-[#CEEEC6] hover:text-[#00554B] border border-[#73836F]/45 hover:border-[#00CF78] font-mono text-xs font-bold transition-colors cursor-pointer"
                              >
                                <span className="text-[#00CF78] group-hover:text-[#00554B]">
                                  {hIdx + 1}.
                                </span>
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
      </div>
    </section>
  );
};
