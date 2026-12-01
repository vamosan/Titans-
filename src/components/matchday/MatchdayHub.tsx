import React from 'react';
import { Calendar, MapPin, ExternalLink, Trash2, ArrowRight } from 'lucide-react';
import { useClub } from '../../context/ClubContext';

export const MatchdayHub: React.FC = () => {
  const { data, isAdmin, deleteMatch } = useClub();
  const upcoming = data.matches.filter((m) => m.status === 'upcoming');
  const completed = data.matches.filter((m) => m.status === 'completed');
  const { seasonRecord } = data.club;

  return (
    <section id="matchday" className="relative px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-14">
      <div className="max-w-[1040px] mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-6">
          <div>
            <div className="font-marker text-2xl text-[#E52534]">FIXTURES &amp; RESULTS</div>
            <h2 className="font-display text-[48px] sm:text-[64px] leading-[0.88] text-[#F7F3E8] mt-1">
              MATCHDAY <span className="text-[#F4C430]">CENTER</span>
            </h2>
          </div>

          <a
            href={data.club.cricHeroesUrl}
            target="_blank"
            rel="noreferrer"
            className="fc-pill fc-pill-ghost px-5 h-11 text-base self-start md:self-auto"
          >
            <span>CRICHEROES HUB</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Blended Minimalist Batter vs Fielder Editorial Duel Illustration */}
        <div className="relative mb-8 rounded-3xl overflow-hidden bg-[#141416] border border-white/10">
          <div className="relative w-full h-[180px] sm:h-[240px] flex items-center justify-center overflow-hidden">
            <img
              src="/art/titans-editorial-duel.jpg"
              alt="Minimalist Titans cricket duel illustration"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)',
                maskImage:
                  'linear-gradient(to right, transparent 0%, #000 12%, #000 88%, transparent 100%)',
              }}
              className="w-full h-full object-contain mix-blend-lighten select-none pointer-events-none"
            />
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#141416] to-transparent" />
        </div>

        {/* Season Impact Counters */}
        <div className="mb-8 rounded-3xl bg-[#1D1E22] border border-white/12 p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <span className="font-marker text-xl text-[#F4C430]">
              THE NUMBERS? {seasonRecord.seasonLabel.toUpperCase()}:
            </span>
            <div className="flex items-center gap-1.5">
              {seasonRecord.form.map((f, i) => (
                <span
                  key={i}
                  className={`w-7 h-7 rounded-md font-mono font-black text-xs flex items-center justify-center ${
                    f === 'W'
                      ? 'bg-[#F4C430] text-[#111113]'
                      : f === 'L'
                      ? 'bg-[#E52534] text-white'
                      : 'bg-[#2a2c32] text-[#F7F3E8]'
                  }`}
                >
                  {f}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {[
              { val: seasonRecord.played, label: 'Matches Played' },
              { val: seasonRecord.runsScored, label: 'Total Runs For' },
              { val: seasonRecord.runsConceded, label: 'Runs Conceded' },
              {
                val: seasonRecord.nrr > 0 ? `+${seasonRecord.nrr}` : seasonRecord.nrr,
                label: 'Net Run Rate',
              },
            ].map((c) => (
              <div
                key={c.label}
                className="rounded-2xl bg-[#141416] border border-white/10 p-4 text-center"
              >
                <div className="font-display text-[42px] leading-none text-[#F7F3E8]">
                  {c.val}
                </div>
                <div className="font-marker text-sm text-[#F4C430] mt-1">{c.label}</div>
              </div>
            ))}
          </div>

          <p className="font-marker text-xl text-[#F7F3E8] text-center mt-5">
            AND THE GAME IS JUST GETTING STARTED!
          </p>
        </div>

        {/* Up Next Spotlight */}
        {upcoming[0] && (
          <div className="mb-8 rounded-3xl bg-gradient-to-r from-[#241316] via-[#1D1E22] to-[#1D1E22] text-[#F7F3E8] border-2 border-[#E52534] p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="space-y-2">
              <span className="inline-block px-3 py-1 rounded-lg bg-[#E52534] text-white font-marker text-sm -rotate-2">
                UP NEXT ON THE PITCH
              </span>
              <h3 className="font-display text-[36px] sm:text-[46px] leading-[0.9] text-[#F7F3E8]">
                TITANS <span className="text-[#F4C430]">VS</span> {upcoming[0].opponent}
              </h3>
              <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-mono text-[#F7F3E8]/75 pt-1">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#F4C430]" />
                  {upcoming[0].date}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#E52534]" />
                  {upcoming[0].venue}
                </span>
              </div>
            </div>

            <a href="#join" className="fc-pill fc-pill-gold px-6 h-12 text-lg shrink-0">
              <span>BOOK A FRIENDLY</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        )}

        {/* Recent Results */}
        <div className="grid md:grid-cols-2 gap-4">
          {completed.map((match) => (
            <div
              key={match.id}
              className="rounded-2xl bg-[#1D1E22] border border-white/12 hover:border-[#F4C430] p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#8E95A0]">
                    {match.date} · {match.tournament}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md font-marker text-xs ${
                        match.result === 'W'
                          ? 'bg-[#F4C430] text-[#111113]'
                          : match.result === 'L'
                          ? 'bg-[#E52534] text-white'
                          : 'bg-[#2a2c32] text-[#F7F3E8]'
                      }`}
                    >
                      {match.result === 'W' ? 'WIN' : match.result === 'L' ? 'LOSS' : 'NO RESULT'}
                    </span>
                    {isAdmin && (
                      <button
                        onClick={() => deleteMatch(match.id)}
                        className="p-1 rounded bg-[#E52534]/20 text-[#E52534] hover:bg-[#E52534] hover:text-white cursor-pointer"
                        title="Remove match"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="font-display text-[28px] leading-tight text-[#F7F3E8] mt-2">
                  TITANS vs {match.opponent}
                </h3>

                {(match.titansScore || match.opponentScore) && (
                  <div className="mt-2.5 flex flex-wrap gap-2.5 font-mono text-xs font-bold">
                    {match.titansScore && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#F4C430]/15 text-[#F4C430] border border-[#F4C430]/35">
                        TT: {match.titansScore}
                      </span>
                    )}
                    {match.opponentScore && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#141416] text-[#F7F3E8]/80 border border-white/12">
                        OPP: {match.opponentScore}
                      </span>
                    )}
                  </div>
                )}

                {match.margin && (
                  <p className="text-sm text-[#F7F3E8]/80 mt-2">{match.margin}</p>
                )}
              </div>

              <div className="pt-3 border-t border-dashed border-white/12 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#8E95A0]">
                  ⭐ <strong className="text-[#F7F3E8]">{match.starPerformer || match.venue}</strong>
                </span>
                {match.cricHeroesUrl && (
                  <a
                    href={match.cricHeroesUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-bold text-[#F4C430] hover:underline"
                  >
                    Scorecard <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
