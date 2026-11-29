import React from 'react';
import { Calendar, MapPin, ExternalLink, Flame, Trophy, Trash2, ArrowRight } from 'lucide-react';
import { useClub } from '../../context/ClubContext';

export const MatchdayHub: React.FC = () => {
  const { data, isAdmin, deleteMatch } = useClub();
  const upcoming = data.matches.filter((m) => m.status === 'upcoming');
  const completed = data.matches.filter((m) => m.status === 'completed');
  const { seasonRecord } = data.club;

  return (
    <section
      id="matchday"
      className="relative editorial-paper border-t-4 border-[#0b0b0f] py-20 sm:py-24"
    >
      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#ff6a17] text-white editorial-pill text-[11px] font-mono font-extrabold uppercase tracking-[0.16em]">
              <Flame className="w-3.5 h-3.5" />
              Fixtures & Results
            </div>
            <h2 className="font-stadium text-[48px] sm:text-[66px] leading-[0.88] text-[#0b0b0f] mt-3">
              MATCHDAY <span className="text-[#1d5bff]">CENTER</span>
            </h2>
          </div>

          <a
            href={data.club.cricHeroesUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#0b0b0f] text-white font-mono text-xs font-bold hover:bg-[#1d5bff] transition-colors self-start md:self-auto"
          >
            Official CricHeroes Hub
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Top Grid: Next Match Spotlight + Season Record */}
        <div className="grid lg:grid-cols-12 gap-6 mb-10">
          {/* Next Match */}
          <div className="lg:col-span-7 rounded-2xl bg-[#070c1e] text-white border-[2.5px] border-[#0b0b0f] shadow-[6px_6px_0px_#0b0b0f] p-6 sm:p-8 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#1d5bff]/30 blur-3xl" />

            <div className="relative flex items-center justify-between gap-3">
              <span className="px-3 py-1 rounded-full bg-[#f5c542] text-[#060913] font-mono text-[11px] font-black uppercase tracking-wider">
                Up Next
              </span>
              <span className="font-mono text-xs text-white/60">
                {upcoming[0]?.tournament || 'Frankfurt Cricket Season'}
              </span>
            </div>

            {upcoming[0] ? (
              <div className="relative mt-6 space-y-4">
                <div className="font-stadium text-[38px] sm:text-[50px] leading-[0.9] text-white">
                  TSGN TITANS <span className="text-[#f5c542]">VS</span>{' '}
                  <span className="text-[#60a5fa]">{upcoming[0].opponent}</span>
                </div>

                <div className="flex flex-wrap gap-4 text-xs sm:text-sm font-mono text-white/75">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#f5c542]" />
                    {upcoming[0].date}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#60a5fa]" />
                    {upcoming[0].venue}
                  </span>
                </div>

                <div className="pt-3 flex flex-wrap gap-3">
                  <a
                    href="#join"
                    className="inline-flex items-center gap-2 px-5 h-10 rounded-full bg-[#1d5bff] hover:bg-[#3570ff] text-white text-xs font-bold transition-colors"
                  >
                    Want to Challenge Titans? Book a Friendly
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ) : (
              <div className="relative mt-6">
                <p className="text-white/75 text-sm">
                  Next fixture to be announced. Captains can post upcoming matches directly from
                  Admin Studio.
                </p>
              </div>
            )}
          </div>

          {/* Season Ledger Card */}
          <div className="lg:col-span-5 editorial-card bg-white p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-extrabold uppercase tracking-[0.16em] text-[#1d5bff]">
                  {seasonRecord.seasonLabel}
                </span>
                <Trophy className="w-4 h-4 text-[#ff6a17]" />
              </div>

              <div className="grid grid-cols-4 gap-2 mt-5 text-center">
                {[
                  { k: 'PLAYED', v: seasonRecord.played, c: 'bg-[#f4efe6]' },
                  { k: 'WON', v: seasonRecord.won, c: 'bg-emerald-100 text-emerald-900' },
                  { k: 'LOST', v: seasonRecord.lost, c: 'bg-rose-100 text-rose-900' },
                  { k: 'NR', v: seasonRecord.noResult, c: 'bg-slate-100 text-slate-800' },
                ].map((b) => (
                  <div
                    key={b.k}
                    className={`rounded-xl border-2 border-[#0b0b0f] py-3 px-1 ${b.c}`}
                  >
                    <div className="font-stadium text-3xl leading-none">{b.v}</div>
                    <div className="text-[10px] font-mono font-bold mt-1 opacity-75">{b.k}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-5 pt-4 border-t-2 border-dashed border-[#0b0b0f]/15 grid grid-cols-3 gap-2 text-center font-mono">
              <div>
                <div className="text-[10px] uppercase text-[#0b0b0f]/55">Runs For</div>
                <div className="font-black text-base text-[#0b0b0f]">{seasonRecord.runsScored}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[#0b0b0f]/55">Against</div>
                <div className="font-black text-base text-[#0b0b0f]">{seasonRecord.runsConceded}</div>
              </div>
              <div>
                <div className="text-[10px] uppercase text-[#0b0b0f]/55">Net RR</div>
                <div className="font-black text-base text-[#1d5bff]">
                  {seasonRecord.nrr > 0 ? `+${seasonRecord.nrr}` : seasonRecord.nrr}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Results Cards */}
        <div className="grid md:grid-cols-2 gap-4">
          {completed.map((match) => (
            <div key={match.id} className="editorial-card bg-white p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#0b0b0f]/60">
                    {match.date} · {match.tournament}
                  </span>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-md border-2 border-[#0b0b0f] font-mono text-[11px] font-black ${
                        match.result === 'W'
                          ? 'bg-emerald-400 text-[#0b0b0f]'
                          : match.result === 'L'
                          ? 'bg-rose-400 text-white'
                          : 'bg-[#f4efe6] text-[#0b0b0f]'
                      }`}
                    >
                      {match.result === 'W' ? 'WIN' : match.result === 'L' ? 'LOSS' : 'NO RESULT'}
                    </span>
                    {isAdmin && (
                      <button
                        onClick={() => deleteMatch(match.id)}
                        className="p-1 rounded bg-rose-100 text-rose-700 hover:bg-rose-200 cursor-pointer"
                        title="Remove match"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <h3 className="font-stadium text-[28px] leading-tight text-[#0b0b0f] mt-2">
                  TSGN TITANS vs {match.opponent}
                </h3>

                {(match.titansScore || match.opponentScore) && (
                  <div className="mt-2.5 flex flex-wrap gap-3 font-mono text-xs font-extrabold">
                    {match.titansScore && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#1d5bff]/10 text-[#1d5bff]">
                        TT: {match.titansScore}
                      </span>
                    )}
                    {match.opponentScore && (
                      <span className="px-2.5 py-1 rounded-lg bg-[#0b0b0f]/8 text-[#0b0b0f]">
                        OPP: {match.opponentScore}
                      </span>
                    )}
                  </div>
                )}

                {match.margin && (
                  <p className="text-sm font-semibold text-[#0b0b0f]/80 mt-2">{match.margin}</p>
                )}
              </div>

              <div className="pt-3 border-t border-[#0b0b0f]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-mono text-[#0b0b0f]/70">
                  ⭐ <strong className="text-[#0b0b0f]">{match.starPerformer || match.venue}</strong>
                </span>
                {match.cricHeroesUrl && (
                  <a
                    href={match.cricHeroesUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono font-bold text-[#1d5bff] hover:underline"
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
