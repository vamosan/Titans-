import React, { useMemo } from 'react';
import {
  ArrowRight,
  Crown,
  Flame,
  Target,
  Shield,
  ExternalLink,
  Trophy,
  TrendingUp,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { trackEvent } from '../../utils/analytics';

interface MainStatsPulseProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onOpenStats: () => void;
  onOpenMatchday: () => void;
}

export const MainStatsPulse: React.FC<MainStatsPulseProps> = ({
  onSelectPlayer,
  onOpenStats,
  onOpenMatchday,
}) => {
  const { data } = useClub();
  const { club, players, matches } = data;
  const record = club.seasonRecord;

  const totals = useMemo(() => {
    const runs = players.reduce((s, p) => s + p.stats.runs, 0);
    const wickets = players.reduce((s, p) => s + p.stats.wickets, 0);
    const sixes = players.reduce((s, p) => s + p.stats.sixes, 0);
    const fours = players.reduce((s, p) => s + p.stats.fours, 0);
    const catches = players.reduce((s, p) => s + p.stats.catches, 0);
    const winPct = record.played > 0 ? Math.round((record.won / record.played) * 100) : 0;
    return { runs, wickets, sixes, fours, catches, winPct };
  }, [players, record]);

  const leaders = useMemo(() => {
    if (players.length === 0) return [];

    const byMvp = [...players].sort((a, b) => b.stats.mvpPoints - a.stats.mvpPoints);
    const byRuns = [...players].sort(
      (a, b) => b.stats.runs - a.stats.runs || b.stats.sixes - a.stats.sixes
    );
    const byWickets = [...players].sort(
      (a, b) => b.stats.wickets - a.stats.wickets || (a.stats.economy || 99) - (b.stats.economy || 99)
    );
    const byFielding = [...players].sort(
      (a, b) =>
        b.stats.catches +
        b.stats.runOuts +
        b.stats.stumpings -
        (a.stats.catches + a.stats.runOuts + a.stats.stumpings)
    );

    const mvpLeader = byMvp[0];
    const runLeader = byRuns[0];
    // Prefer a distinct wicket-taker if top bowler already holds MVP and #2 is close or tied
    const wicketLeader =
      byWickets.find((p) => p.id !== mvpLeader?.id && p.stats.wickets === byWickets[0].stats.wickets) ||
      byWickets[0];
    const fieldLeader = byFielding[0];

    return [
      {
        id: 'mvp',
        label: 'MVP LEADER',
        accent: 'gold' as const,
        icon: Crown,
        player: mvpLeader,
        bigValue: `${mvpLeader.stats.mvpPoints.toFixed(1)}`,
        unit: 'MVP PTS',
        subStat: `${mvpLeader.stats.runs}R · ${mvpLeader.stats.wickets}W`,
      },
      {
        id: 'runs',
        label: 'TOP RUN SCORER',
        accent: 'crimson' as const,
        icon: Flame,
        player: runLeader,
        bigValue: `${runLeader.stats.runs}`,
        unit: 'RUNS',
        subStat: `HS ${runLeader.stats.highestScore} · ${runLeader.stats.sixes} SIXES`,
      },
      {
        id: 'wickets',
        label: 'WICKET LEADER',
        accent: 'gold' as const,
        icon: Target,
        player: wicketLeader,
        bigValue: `${wicketLeader.stats.wickets}`,
        unit: 'WKTS',
        subStat: `BEST ${wicketLeader.stats.bestBowling} · ECON ${wicketLeader.stats.economy.toFixed(1)}`,
      },
      {
        id: 'fielding',
        label: 'SAFE HANDS',
        accent: 'emerald' as const,
        icon: Shield,
        player: fieldLeader,
        bigValue: `${fieldLeader.stats.catches + fieldLeader.stats.runOuts + fieldLeader.stats.stumpings}`,
        unit: 'DISMISSALS',
        subStat: `${fieldLeader.stats.catches} CATCHES · ${fieldLeader.stats.runOuts} RO`,
      },
    ];
  }, [players]);

  const latestMatch = useMemo(
    () => matches.find((m) => m.status === 'completed') || null,
    [matches]
  );

  return (
    <section
      aria-label="Titans 2026 Season Stats Pulse"
      className="relative px-5 sm:px-8 lg:px-12 pt-2 pb-8"
    >
      <div className="max-w-[1060px] mx-auto">
        <div className="relative rounded-[28px] bg-[#141416] border border-white/12 overflow-hidden p-5 sm:p-7">
          {/* Subtle Ambient Accent Glow */}
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#F4C430]/8 blur-[100px]" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#E52534]/8 blur-[100px]" />

          {/* Header Row */}
          <div className="relative flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 font-mono text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F4C430]">
                <span className="w-2 h-2 rounded-full bg-[#E52534] animate-pulse" />
                <span>2026 SEASON PULSE · CRICHEROES SYNCED</span>
              </div>
              <h2 className="font-display text-[36px] sm:text-[46px] leading-[0.88] text-[#F7F3E8] mt-1.5">
                TITANS <span className="text-[#F4C430]">BY THE NUMBERS</span>
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenStats}
                className="fc-pill fc-pill-gold px-4 h-9 text-xs sm:text-sm"
              >
                <TrendingUp className="w-3.5 h-3.5" />
                <span>FULL STATS &amp; DUELS</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
              <a
                href={club.cricHeroesUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('social', 'cricheroes', 'intro_stats_pulse')}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#1C1D22] hover:bg-[#E52534] text-[#F7F3E8] border border-white/15 font-mono text-[11px] font-bold transition-colors"
              >
                <span>CRICHEROES</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Live Club Telemetry Strip */}
          <div className="relative mt-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            <div className="rounded-2xl bg-[#1A1B22] border border-[#F4C430]/30 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#F4C430]">
                2026 RECORD
              </div>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-display text-3xl text-[#F7F3E8] leading-none">
                  {record.won}W–{record.lost}L
                </span>
                <span className="font-mono text-[10px] text-emerald-400 font-bold">
                  {totals.winPct}%
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#1A1B22] border border-white/10 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9BA2AE]">
                RECENT FORM
              </div>
              <div className="flex items-center gap-1 mt-1.5">
                {record.form.slice(-5).map((res, idx) => (
                  <span
                    key={`${res}-${idx}`}
                    className={`w-6 h-6 rounded-lg font-mono text-[11px] font-extrabold flex items-center justify-center ${
                      res === 'W'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : res === 'L'
                        ? 'bg-[#E52534]/20 text-rose-300 border border-[#E52534]/40'
                        : 'bg-white/10 text-white/70 border border-white/20'
                    }`}
                  >
                    {res}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-[#1A1B22] border border-white/10 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9BA2AE]">
                SQUAD RUNS
              </div>
              <div className="font-display text-3xl text-[#F7F3E8] leading-none mt-1">
                {Math.max(record.runsScored, totals.runs).toLocaleString()}
              </div>
            </div>

            <div className="rounded-2xl bg-[#1A1B22] border border-white/10 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9BA2AE]">
                WICKETS TAKEN
              </div>
              <div className="font-display text-3xl text-[#E52534] leading-none mt-1">
                {totals.wickets}
              </div>
            </div>

            <div className="rounded-2xl bg-[#1A1B22] border border-white/10 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9BA2AE]">
                BOUNDARIES
              </div>
              <div className="flex items-baseline gap-1.5 mt-1">
                <span className="font-display text-3xl text-[#F4C430] leading-none">
                  {totals.sixes}
                </span>
                <span className="font-mono text-[10px] text-[#9BA2AE]">
                  6s · {totals.fours} 4s
                </span>
              </div>
            </div>

            <div className="rounded-2xl bg-[#1A1B22] border border-white/10 p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#9BA2AE]">
                NET RUN RATE
              </div>
              <div className="font-display text-3xl text-emerald-400 leading-none mt-1">
                {record.nrr}
              </div>
            </div>
          </div>

          {/* 4 Clickable Leader Spotlight Cards */}
          <div className="relative mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {leaders.map((item) => {
              const Icon = item.icon;
              const accentColor =
                item.accent === 'crimson'
                  ? 'text-[#E52534]'
                  : item.accent === 'emerald'
                  ? 'text-emerald-400'
                  : 'text-[#F4C430]';
              const accentBg =
                item.accent === 'crimson'
                  ? 'bg-[#E52534]/15 border-[#E52534]/35'
                  : item.accent === 'emerald'
                  ? 'bg-emerald-500/15 border-emerald-400/35'
                  : 'bg-[#F4C430]/15 border-[#F4C430]/35';

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectPlayer(item.player)}
                  className="group relative text-left rounded-2xl bg-[#191A20] border border-white/10 hover:border-[#F4C430] p-3.5 transition-all hover:-translate-y-1 cursor-pointer overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border font-mono text-[9.5px] font-bold uppercase tracking-wider ${accentBg} ${accentColor}`}
                    >
                      <Icon className="w-3 h-3" />
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] font-bold text-white/45 group-hover:text-[#F4C430]">
                      #{item.player.jerseyNumber}
                    </span>
                  </div>

                  <div className="mt-3 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-1.5">
                        <span
                          className={`font-display text-[38px] leading-[0.85] ${accentColor}`}
                        >
                          {item.bigValue}
                        </span>
                        <span className="font-mono text-[9.5px] uppercase text-[#9BA2AE]">
                          {item.unit}
                        </span>
                      </div>
                      <div className="font-display text-lg text-[#F7F3E8] group-hover:text-[#F4C430] truncate mt-1.5 transition-colors">
                        {item.player.name}
                      </div>
                      <div className="font-mono text-[10px] text-[#9BA2AE] truncate mt-0.5">
                        {item.subStat}
                      </div>
                    </div>

                    {/* Transparent Cutout Portrait or Jersey Crest Badge */}
                    {item.player.photoUrl ? (
                      <div className="relative w-14 h-16 shrink-0 flex items-end justify-center">
                        <div className="pointer-events-none absolute inset-x-1 bottom-0 h-10 rounded-full bg-[#F4C430]/15 blur-md opacity-0 group-hover:opacity-100 transition-opacity" />
                        <img
                          src={item.player.photoUrl}
                          alt={item.player.name}
                          className="relative w-14 h-16 object-contain object-bottom drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)] transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 shrink-0 rounded-xl bg-[#121318] border border-white/10 group-hover:border-[#F4C430]/50 flex flex-col items-center justify-center transition-colors">
                        <span className="font-display text-xl text-[#F4C430] leading-none">
                          #{item.player.jerseyNumber}
                        </span>
                        <span className="font-mono text-[8px] text-white/45 uppercase">
                          TITAN
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Compact Latest Scorecard Ticker */}
          {latestMatch && (
            <div className="relative mt-4 rounded-2xl bg-[#101115] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono text-[10px] font-extrabold uppercase ${
                    latestMatch.result === 'W'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                      : latestMatch.result === 'L'
                      ? 'bg-[#E52534]/20 text-rose-300 border border-[#E52534]/40'
                      : 'bg-white/10 text-white/80 border border-white/20'
                  }`}
                >
                  <Trophy className="w-3 h-3" />
                  <span>LAST RESULT · {latestMatch.result || 'FINAL'}</span>
                </span>
                <span className="font-bold text-[#F7F3E8]">
                  Titans{' '}
                  <span className="text-[#F4C430] font-mono">{latestMatch.titansScore}</span>
                  {' '}vs{' '}
                  {latestMatch.opponent}{' '}
                  <span className="text-white/75 font-mono">{latestMatch.opponentScore}</span>
                </span>
                {latestMatch.margin && (
                  <span className="text-[#9BA2AE] hidden sm:inline">
                    · {latestMatch.margin}
                  </span>
                )}
                {latestMatch.starPerformer && (
                  <span className="font-mono text-[11px] text-[#F4C430] hidden md:inline">
                    ★ {latestMatch.starPerformer}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={onOpenMatchday}
                className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-[#F4C430] hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <span>ALL SCORECARDS</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
