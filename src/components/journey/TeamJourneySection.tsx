import React, { useState } from 'react';
import { MapPin, Sparkles, CheckCircle2, Calendar, ArrowUpRight, Trash2 } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';

interface TeamJourneySectionProps {
  onSelectPlayerByName: (name: string) => void;
}

export const TeamJourneySection: React.FC<TeamJourneySectionProps> = ({
  onSelectPlayerByName,
}) => {
  const { data, isAdmin, deleteMilestone } = useClub();
  const [selectedYear, setSelectedYear] = useState<string>('all');

  const years = ['all', ...Array.from(new Set(data.journey.map((j) => j.year)))];
  const visibleChapters =
    selectedYear === 'all'
      ? data.journey
      : data.journey.filter((j) => j.year === selectedYear);

  return (
    <section
      id="journey"
      className="relative editorial-paper border-t-4 border-[#0b0b0f] py-20 sm:py-28 overflow-hidden"
    >
      {/* Subtle Top Halftone Accent Strip */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-28 editorial-halftone opacity-55" />

      <div className="relative max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Intro Spread */}
        <div className="grid lg:grid-cols-12 gap-8 items-end mb-14">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1d5bff] text-white editorial-pill text-[11px] font-mono font-extrabold uppercase tracking-[0.16em]">
              <Calendar className="w-3.5 h-3.5 text-[#f5c542]" />
              Club Chronicle · {data.club.establishedYear} — Present
            </div>
            <h2 className="font-stadium text-[54px] sm:text-[74px] leading-[0.86] text-[#0b0b0f]">
              THE JOURNEY OF THE{' '}
              <span className="text-[#1d5bff]">TITANS</span>
            </h2>
          </div>

          <div className="lg:col-span-5">
            <div className="editorial-card p-5 sm:p-6 bg-[#fffdf8]">
              <div className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#ff6a17] mb-2">
                Our Manifesto
              </div>
              <p className="text-sm sm:text-[15px] text-[#0b0b0f]/80 leading-relaxed">
                {data.club.aboutStory}
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Chapter Filter Bar */}
        <div className="flex flex-wrap items-center gap-2.5 mb-10">
          {years.map((yr) => {
            const active = selectedYear === yr;
            return (
              <button
                key={yr}
                onClick={() => setSelectedYear(yr)}
                className={`px-4 py-2 rounded-full font-mono text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer border-2 border-[#0b0b0f] ${
                  active
                    ? 'bg-[#0b0b0f] text-[#f5c542] shadow-[3px_3px_0px_#1d5bff]'
                    : 'bg-white text-[#0b0b0f] hover:bg-[#e8e0d0]'
                }`}
              >
                {yr === 'all' ? `All Chapters (${data.journey.length})` : yr}
              </button>
            );
          })}
        </div>

        {/* Editorial Timeline Chapters */}
        <div className="space-y-8 relative">
          {/* Vertical Spine on Desktop */}
          <div className="hidden lg:block absolute left-[52px] top-6 bottom-6 w-1 bg-[#0b0b0f]/15 rounded-full" />

          {visibleChapters.map((chapter, index) => {
            const isEven = index % 2 === 1;
            return (
              <article
                key={chapter.id}
                className="relative grid lg:grid-cols-12 gap-6 items-stretch"
              >
                {/* Year Marker Badge */}
                <div className="lg:col-span-1 flex lg:flex-col items-center lg:items-start gap-3">
                  <div className="relative z-10 w-[86px] h-[54px] lg:w-[104px] lg:h-[64px] rounded-2xl bg-[#0b0b0f] text-[#f5c542] border-2 border-[#0b0b0f] shadow-[4px_4px_0px_#1d5bff] flex flex-col items-center justify-center shrink-0">
                    <span className="font-stadium text-[32px] leading-none">{chapter.year}</span>
                  </div>
                </div>

                {/* Chapter Card */}
                <div className="lg:col-span-11 editorial-card overflow-hidden grid md:grid-cols-12 bg-white">
                  {/* Photo Column */}
                  <div
                    className={`md:col-span-5 relative min-h-[240px] md:min-h-[320px] bg-[#060913] overflow-hidden ${
                      isEven ? 'md:order-2' : ''
                    }`}
                  >
                    <img
                      src={chapter.photoUrl}
                      alt={chapter.title}
                      className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#060913]/85 via-transparent to-transparent" />

                    <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-[#f5c542] text-[#0b0b0f] border-2 border-[#0b0b0f] font-mono text-[11px] font-black uppercase tracking-wider shadow-[3px_3px_0px_#0b0b0f]">
                      {chapter.badge}
                    </span>

                    {chapter.scoreline && (
                      <div className="absolute bottom-4 left-4 right-4 px-3.5 py-2 rounded-xl bg-[#060913]/90 backdrop-blur-md border border-white/20 text-white font-mono text-xs font-bold">
                        {chapter.scoreline}
                      </div>
                    )}
                  </div>

                  {/* Story Column */}
                  <div
                    className={`md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5 ${
                      isEven ? 'md:order-1' : ''
                    }`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#1d5bff]">
                          {chapter.seasonTag}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-[#0b0b0f]/60">
                            <MapPin className="w-3.5 h-3.5 text-[#ff6a17]" />
                            {chapter.location}
                          </span>
                          {isAdmin && (
                            <button
                              onClick={() => {
                                if (window.confirm(`Delete "${chapter.title}"?`)) {
                                  deleteMilestone(chapter.id);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer"
                              title="Delete chapter"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      <h3 className="font-stadium text-[36px] sm:text-[42px] leading-[0.92] text-[#0b0b0f] mt-2">
                        {chapter.title}
                      </h3>
                      <p className="text-sm font-bold text-[#ff6a17] mt-1">{chapter.subtitle}</p>

                      <p className="text-sm sm:text-[15px] text-[#0b0b0f]/78 leading-relaxed mt-3.5">
                        {chapter.story}
                      </p>

                      {/* Key Moments List */}
                      <ul className="mt-4 space-y-1.5">
                        {chapter.highlights.map((hl) => (
                          <li key={hl} className="flex items-start gap-2 text-xs sm:text-sm font-medium text-[#0b0b0f]/85">
                            <CheckCircle2 className="w-4 h-4 text-[#1d5bff] shrink-0 mt-0.5" />
                            <span>{hl}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Clickable Key Heroes */}
                    {chapter.keyHeroes.length > 0 && (
                      <div className="pt-4 border-t-2 border-dashed border-[#0b0b0f]/15">
                        <div className="text-[10px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#0b0b0f]/55 mb-2 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#ff6a17]" />
                          Chapter Heroes (Click to open dossier)
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {chapter.keyHeroes.map((heroName) => (
                            <button
                              key={heroName}
                              onClick={() => onSelectPlayerByName(heroName)}
                              className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#f4efe6] hover:bg-[#1d5bff] hover:text-white border-2 border-[#0b0b0f] text-xs font-bold text-[#0b0b0f] transition-colors cursor-pointer"
                            >
                              {heroName}
                              <ArrowUpRight className="w-3 h-3" />
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

// Keep type import used
export type { TitanPlayer };
