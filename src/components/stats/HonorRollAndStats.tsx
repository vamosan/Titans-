import React, { useState, useMemo } from 'react';
import { Trophy, Flame, Zap, Shield, Award, ArrowUpRight } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';

interface HonorRollAndStatsProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onSelectPlayerByName: (name: string) => void;
}

type BoardTab = 'mvp' | 'runs' | 'wickets' | 'sixes' | 'catches';

export const HonorRollAndStats: React.FC<HonorRollAndStatsProps> = ({
  onSelectPlayer,
  onSelectPlayerByName,
}) => {
  const { data } = useClub();
  const [boardTab, setBoardTab] = useState<BoardTab>('mvp');

  const leaderboard = useMemo(() => {
    const list = [...data.players];
    if (boardTab === 'runs') {
      return list
        .filter((p) => p.stats.runs > 0)
        .sort((a, b) => b.stats.runs - a.stats.runs)
        .slice(0, 7)
        .map((p) => ({
          player: p,
          value: p.stats.runs,
          display: `${p.stats.runs} runs`,
          sub: `HS ${p.stats.highestScore} · SR ${p.stats.strikeRate.toFixed(1)}`,
        }));
    }
    if (boardTab === 'wickets') {
      return list
        .filter((p) => p.stats.wickets > 0)
        .sort((a, b) => b.stats.wickets - a.stats.wickets || a.stats.economy - b.stats.economy)
        .slice(0, 7)
        .map((p) => ({
          player: p,
          value: p.stats.wickets,
          display: `${p.stats.wickets} wkts`,
          sub: `Best ${p.stats.bestBowling} · Econ ${p.stats.economy.toFixed(2)}`,
        }));
    }
    if (boardTab === 'sixes') {
      return list
        .filter((p) => p.stats.sixes > 0)
        .sort((a, b) => b.stats.sixes - a.stats.sixes || b.stats.runs - a.stats.runs)
        .slice(0, 7)
        .map((p) => ({
          player: p,
          value: p.stats.sixes,
          display: `${p.stats.sixes} sixes`,
          sub: `${p.stats.fours} fours · SR ${p.stats.strikeRate.toFixed(1)}`,
        }));
    }
    if (boardTab === 'catches') {
      return list
        .filter((p) => p.stats.catches + p.stats.runOuts > 0)
        .sort((a, b) => b.stats.catches + b.stats.runOuts - (a.stats.catches + a.stats.runOuts))
        .slice(0, 7)
        .map((p) => ({
          player: p,
          value: p.stats.catches + p.stats.runOuts,
          display: `${p.stats.catches}C / ${p.stats.runOuts}RO`,
          sub: `${p.stats.matches} matches`,
        }));
    }
    return list
      .filter((p) => p.stats.mvpPoints > 0)
      .sort((a, b) => b.stats.mvpPoints - a.stats.mvpPoints)
      .slice(0, 7)
      .map((p) => ({
        player: p,
        value: p.stats.mvpPoints,
        display: `${p.stats.mvpPoints.toFixed(2)} pts`,
        sub: `${p.stats.runs}R · ${p.stats.wickets}W · ${p.stats.catches}C`,
      }));
  }, [data.players, boardTab]);

  const maxVal = leaderboard[0]?.value || 1;

  const totals = useMemo(() => {
    const wickets = data.players.reduce((s, p) => s + p.stats.wickets, 0);
    const sixes = data.players.reduce((s, p) => s + p.stats.sixes, 0);
    const catches = data.players.reduce((s, p) => s + p.stats.catches, 0);
    return { wickets, sixes, catches };
  }, [data.players]);

  return (
    <section id="stats" className="relative px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-14">
      <div className="max-w-[1060px] mx-auto space-y-10">
        {/* 2026 Season Firepower Snapshot (Curated from Intro into Stats) */}
        <div className="rounded-3xl bg-[#191A20] border border-white/12 p-5 sm:p-7 grid lg:grid-cols-12 gap-7 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#121318] border border-white/12 font-mono text-[11px] font-bold uppercase tracking-widest text-[#F4C430]">
              <Flame className="w-3.5 h-3.5 text-[#E52534]" />
              2026 Ruchi Masters T20 · Season Firepower
            </div>

            <div className="flex flex-wrap items-end gap-4">
              <div className="inline-flex items-end gap-1.5">
                <span className="font-display text-[92px] sm:text-[124px] leading-[0.82] text-[#F7F3E8] select-none">
                  {data.club.seasonRecord.runsScored}
                </span>
                <svg
                  width="40"
                  height="56"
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
                <div className="font-display text-[30px] sm:text-[40px] leading-[0.9] text-[#F7F3E8]">
                  RUNS &amp; {totals.wickets} WICKETS
                </div>
                <span className="font-marker text-xl sm:text-2xl text-[#E52534] crimson-wave -rotate-1 inline-block mt-1">
                  PURE FIREPOWER!!
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-mono font-bold">
              <span className="px-3 py-1.5 rounded-xl bg-[#121318] border border-white/12 text-[#F4C430]">
                {totals.sixes} SIXES SMASHED
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#121318] border border-white/12 text-[#F7F3E8]">
                {totals.catches} CATCHES HELD
              </span>
              <span className="px-3 py-1.5 rounded-xl bg-[#121318] border border-white/12 text-[#D4D9E2]">
                NRR {data.club.seasonRecord.nrr}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative rounded-2xl overflow-hidden border-2 border-[#F4C430]/40 shadow-[0_18px_45px_rgba(0,0,0,0.6)] group">
              <img
                src="/art/titans-bowler.jpg"
                alt="Titans fast bowler shattering stumps under floodlights"
                className="w-full h-[200px] sm:h-[225px] object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#141416] via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-lg bg-[#E52534] text-white font-marker text-xs -rotate-1">
                  THE PACE CARTEL · 14 WICKETS
                </span>
                <span className="font-mono text-[11px] font-bold text-[#F4C430] bg-[#141416]/85 px-2.5 py-1 rounded-lg">
                  ECON 4.57
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Dressing Room Honor Roll */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="font-marker text-2xl text-[#E52534]">
                DRESSING ROOM AWARDS · 2026
              </div>
              <h2 className="font-display text-[48px] sm:text-[64px] leading-[0.88] text-[#F7F3E8] mt-1">
                TITANS <span className="text-[#F4C430]">HONOR ROLL</span>
              </h2>
            </div>
            <p className="text-sm text-[#8E95A0] max-w-sm">
              Tap any award card to jump straight to that Titan’s full dossier.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {data.awards.map((award, idx) => {
              const isGold = idx === 0;
              const isCrimson = idx === 1;
              return (
                <button
                  key={award.id}
                  onClick={() => onSelectPlayerByName(award.winnerName)}
                  className={`text-left rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 cursor-pointer group border-2 ${
                    isGold
                      ? 'bg-[#F4C430] text-[#111113] border-[#F4C430]'
                      : isCrimson
                      ? 'bg-[#E52534] text-white border-[#E52534]'
                      : 'bg-[#1D1E22] text-[#F7F3E8] border-white/12 hover:border-[#F4C430]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md font-marker text-xs ${
                          isGold
                            ? 'bg-[#111113] text-[#F4C430]'
                            : isCrimson
                            ? 'bg-[#111113] text-white'
                            : 'bg-[#141416] text-[#F4C430]'
                        }`}
                      >
                        {award.season}
                      </span>
                      <span className="font-mono text-xs font-extrabold opacity-80">
                        #{award.winnerJersey}
                      </span>
                    </div>

                    <div
                      className={`font-marker text-xs mt-3 ${
                        isGold
                          ? 'text-[#111113]/80'
                          : isCrimson
                          ? 'text-[#F4C430]'
                          : 'text-[#E52534]'
                      }`}
                    >
                      {award.category}
                    </div>
                    <h3 className="font-display text-[28px] leading-[0.92] mt-1 group-hover:underline">
                      {award.winnerName}
                    </h3>
                    <div
                      className={`mt-2 inline-block px-2 py-1 rounded-md font-mono text-[10.5px] font-bold ${
                        isGold
                          ? 'bg-[#111113]/15 text-[#111113]'
                          : isCrimson
                          ? 'bg-black/25 text-white'
                          : 'bg-[#141416] text-[#F4C430]'
                      }`}
                    >
                      {award.statHighlight}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-dashed border-current/25 flex items-end justify-between gap-2">
                    <p className="text-[11.5px] opacity-85 leading-snug">{award.quote}</p>
                    <ArrowUpRight className="w-4 h-4 shrink-0" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Squad Leaderboards */}
        <div className="rounded-3xl bg-[#1D1E22] border border-white/12 p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-dashed border-white/15">
            <div>
              <span className="font-marker text-xl text-[#F4C430]">INTERNAL CLUB CHARTS</span>
              <h3 className="font-display text-[36px] sm:text-[46px] leading-none text-[#F7F3E8] mt-1">
                SQUAD LEADERBOARDS
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'mvp', label: 'MVP', icon: Award },
                { id: 'runs', label: 'Runs', icon: Flame },
                { id: 'wickets', label: 'Wickets', icon: Zap },
                { id: 'sixes', label: 'Sixes', icon: Trophy },
                { id: 'catches', label: 'Safe Hands', icon: Shield },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = boardTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setBoardTab(tab.id as BoardTab)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-marker text-sm transition-all cursor-pointer ${
                      active
                        ? 'bg-[#F4C430] text-[#111113] -rotate-1'
                        : 'bg-[#141416] text-[#F7F3E8]/75 hover:text-[#F7F3E8] border border-white/10'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {leaderboard.map((row, idx) => {
              const pct = Math.max(12, Math.round((row.value / maxVal) * 100));
              const isLeader = idx === 0;
              return (
                <button
                  key={row.player.id}
                  onClick={() => onSelectPlayer(row.player)}
                  className="w-full text-left group p-3.5 rounded-2xl bg-[#141416] hover:bg-[#191a1f] border border-white/10 hover:border-[#F4C430] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg font-display text-lg flex items-center justify-center shrink-0 ${
                          isLeader
                            ? 'bg-[#F4C430] text-[#111113]'
                            : 'bg-[#26282e] text-[#F7F3E8]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-[#F7F3E8] truncate group-hover:text-[#F4C430]">
                          {row.player.name}{' '}
                          <span className="font-mono text-xs text-[#8E95A0]">
                            #{row.player.jerseyNumber}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-[#8E95A0]">{row.sub}</div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-extrabold text-sm sm:text-base text-[#F4C430]">
                        {row.display}
                      </span>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#26282e] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isLeader ? 'bg-[#E52534]' : 'bg-[#F4C430]/75'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
