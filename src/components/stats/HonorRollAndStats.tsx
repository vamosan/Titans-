import React, { useState, useMemo } from 'react';
import { Trophy, Flame, Zap, Shield, Award, ArrowUpRight } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';

interface HonorRollAndStatsProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onSelectPlayerByName: (name: string) => void;
}

type BoardTab = 'mvp' | 'runs' | 'wickets' | 'sixes' | 'catches';

const ACCENT_MAP = {
  gold: { bg: 'bg-[#f5c542]', text: 'text-[#0b0b0f]', chip: 'bg-[#0b0b0f] text-[#f5c542]' },
  orange: { bg: 'bg-[#ff6a17]', text: 'text-white', chip: 'bg-[#0b0b0f] text-white' },
  cobalt: { bg: 'bg-[#1d5bff]', text: 'text-white', chip: 'bg-[#f5c542] text-[#0b0b0f]' },
  emerald: { bg: 'bg-[#059669]', text: 'text-white', chip: 'bg-[#0b0b0f] text-[#6ee7b7]' },
  violet: { bg: 'bg-[#7c3aed]', text: 'text-white', chip: 'bg-[#f5c542] text-[#0b0b0f]' },
};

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
    <section
      id="honor-roll"
      className="relative bg-[#ebe3d4] text-[#0b0b0f] border-t-4 border-[#0b0b0f] py-20 sm:py-24"
    >
      <div className="max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Dressing Room Honor Roll */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
            <div>
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#0b0b0f] text-[#f5c542] font-mono text-[11px] font-bold uppercase tracking-[0.18em]">
                <Trophy className="w-3.5 h-3.5" />
                Dressing Room Awards · 2026
              </div>
              <h2 className="font-stadium text-[48px] sm:text-[66px] leading-[0.88] text-[#0b0b0f] mt-3">
                TITANS <span className="text-[#ff6a17]">HONOR ROLL</span>
              </h2>
            </div>
            <p className="text-sm text-[#0b0b0f]/70 max-w-md">
              Celebrating the match-winners, six-hitters, and safe-hands heroes who defined our
              season on Frankfurt soil.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {data.awards.map((award) => {
              const style = ACCENT_MAP[award.accent];
              return (
                <button
                  key={award.id}
                  onClick={() => onSelectPlayerByName(award.winnerName)}
                  className={`editorial-card text-left p-5 flex flex-col justify-between gap-4 cursor-pointer group ${style.bg} ${style.text}`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-extrabold uppercase tracking-wider ${style.chip}`}
                      >
                        {award.season}
                      </span>
                      <span className="font-mono text-xs font-extrabold opacity-80">
                        #{award.winnerJersey}
                      </span>
                    </div>

                    <div className="text-[11px] font-mono font-bold uppercase tracking-wider opacity-85 mt-3">
                      {award.category}
                    </div>
                    <h3 className="font-stadium text-[32px] leading-[0.92] mt-1 group-hover:underline">
                      {award.winnerName}
                    </h3>
                    <div className="mt-2 inline-block px-2.5 py-1 rounded-lg bg-black/15 font-mono text-[11px] font-extrabold">
                      {award.statHighlight}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-current/20 flex items-end justify-between gap-2">
                    <p className="text-xs opacity-90 leading-snug">{award.quote}</p>
                    <ArrowUpRight className="w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Internal Squad Leaderboards */}
        <div className="editorial-card bg-white p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b-2 border-[#0b0b0f]/10">
            <div>
              <span className="text-[11px] font-mono font-extrabold uppercase tracking-[0.18em] text-[#1d5bff]">
                Internal Club Charts
              </span>
              <h3 className="font-stadium text-[36px] sm:text-[44px] leading-none text-[#0b0b0f] mt-1">
                SQUAD LEADERBOARDS
              </h3>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                { id: 'mvp', label: 'MVP Index', icon: Award },
                { id: 'runs', label: 'Top Runs', icon: Flame },
                { id: 'wickets', label: 'Top Wickets', icon: Zap },
                { id: 'sixes', label: 'Sixes Machine', icon: Trophy },
                { id: 'catches', label: 'Safe Hands', icon: Shield },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = boardTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setBoardTab(tab.id as BoardTab)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border-2 border-[#0b0b0f] font-mono text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                      active
                        ? 'bg-[#1d5bff] text-white shadow-[3px_3px_0px_#0b0b0f]'
                        : 'bg-[#f4efe6] text-[#0b0b0f] hover:bg-[#e8e0d0]'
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
                  className="w-full text-left group p-3.5 rounded-2xl bg-[#f4efe6]/75 hover:bg-[#f4efe6] border-2 border-[#0b0b0f]/15 hover:border-[#0b0b0f] transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg border-2 border-[#0b0b0f] font-mono font-black text-sm flex items-center justify-center shrink-0 ${
                          isLeader ? 'bg-[#f5c542] text-[#0b0b0f]' : 'bg-white text-[#0b0b0f]'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <div className="min-w-0">
                        <div className="font-bold text-sm sm:text-base text-[#0b0b0f] truncate group-hover:text-[#1d5bff]">
                          {row.player.name}{' '}
                          <span className="font-mono text-xs text-[#0b0b0f]/45">
                            #{row.player.jerseyNumber}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-[#0b0b0f]/55">{row.sub}</div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-mono font-black text-base sm:text-lg text-[#0b0b0f]">
                        {row.display}
                      </span>
                    </div>
                  </div>

                  {/* Visual Bar */}
                  <div className="h-2.5 rounded-full bg-[#0b0b0f]/10 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isLeader ? 'bg-[#1d5bff]' : 'bg-[#0b0b0f]/75'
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
