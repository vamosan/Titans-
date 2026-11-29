import React, { useState, useMemo } from 'react';
import { Trophy, Flame, Zap, Shield, Award, ArrowUpRight, Scissors } from 'lucide-react';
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

  return (
    <section id="honor-roll" className="relative px-6 sm:px-10 lg:px-14 py-16 sm:py-24">
      <div className="max-w-[1040px] mx-auto space-y-14">
        <div className="flex items-center gap-3">
          <Scissors className="w-6 h-6 text-[#73836F] shrink-0" />
          <div className="dashed-chalk flex-1" />
        </div>

        {/* Dressing Room Honor Roll */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <div className="font-marker text-2xl text-[#00CF78]">
                DRESSING ROOM AWARDS · 2026
              </div>
              <h2 className="font-display text-[50px] sm:text-[68px] leading-[0.88] text-[#CEEEC6] mt-1">
                TITANS <span className="text-[#00CF78]">HONOR ROLL</span>
              </h2>
            </div>
            <p className="text-sm text-[#73836F] max-w-sm">
              Tap any award card to jump straight to that Titan’s full dossier.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {data.awards.map((award, idx) => {
              const isHighlight = idx === 0;
              return (
                <button
                  key={award.id}
                  onClick={() => onSelectPlayerByName(award.winnerName)}
                  className={`text-left rounded-2xl p-4 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1 cursor-pointer group border-2 ${
                    isHighlight
                      ? 'bg-[#00CF78] text-[#00554B] border-[#00CF78]'
                      : 'bg-[#1e211e] text-[#CEEEC6] border-[#73836F]/35 hover:border-[#00CF78]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md font-marker text-xs ${
                          isHighlight
                            ? 'bg-[#00554B] text-[#CEEEC6]'
                            : 'bg-[#00554B] text-[#00CF78]'
                        }`}
                      >
                        {award.season}
                      </span>
                      <span className="font-mono text-xs font-extrabold opacity-75">
                        #{award.winnerJersey}
                      </span>
                    </div>

                    <div
                      className={`font-marker text-xs mt-3 ${
                        isHighlight ? 'text-[#00554B]/80' : 'text-[#EB4545]'
                      }`}
                    >
                      {award.category}
                    </div>
                    <h3 className="font-display text-[30px] leading-[0.92] mt-1 group-hover:underline">
                      {award.winnerName}
                    </h3>
                    <div
                      className={`mt-2 inline-block px-2 py-1 rounded-md font-mono text-[10.5px] font-bold ${
                        isHighlight
                          ? 'bg-[#00554B]/15 text-[#00554B]'
                          : 'bg-[#141714] text-[#00CF78]'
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

        {/* Interactive Squad Leaderboards */}
        <div className="rounded-3xl bg-[#1e211e] border border-[#73836F]/35 p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-dashed border-[#73836F]/35">
            <div>
              <span className="font-marker text-xl text-[#00CF78]">INTERNAL CLUB CHARTS</span>
              <h3 className="font-display text-[38px] sm:text-[48px] leading-none text-[#CEEEC6] mt-1">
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
                        ? 'bg-[#00CF78] text-[#00554B] -rotate-1'
                        : 'bg-[#141714] text-[#CEEEC6]/75 hover:text-[#CEEEC6] border border-[#73836F]/30'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {leaderboard.map((row, idx) => {
              const pct = Math.max(12, Math.round((row.value / maxVal) * 100));
              const isLeader = idx === 0;
              return (
                <button
                  key={row.player.id}
                  onClick={() => onSelectPlayer(row.player)}
                  className="w-full text-left group p-3.5 rounded-2xl bg-[#161916] hover:bg-[#1a1f1b] border border-[#73836F]/25 hover:border-[#00CF78] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg font-display text-lg flex items-center justify-center shrink-0 ${
                          isLeader
                            ? 'bg-[#00CF78] text-[#00554B]'
                            : 'bg-[#242824] text-[#CEEEC6]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-[#CEEEC6] truncate group-hover:text-[#00CF78]">
                          {row.player.name}{' '}
                          <span className="font-mono text-xs text-[#73836F]">
                            #{row.player.jerseyNumber}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-[#73836F]">{row.sub}</div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-extrabold text-sm sm:text-base text-[#00CF78]">
                        {row.display}
                      </span>
                    </div>
                  </div>

                  <div className="h-2 rounded-full bg-[#242824] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isLeader ? 'bg-[#00CF78]' : 'bg-[#CEEEC6]/70'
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
