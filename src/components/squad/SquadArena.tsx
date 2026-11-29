import React, { useState, useMemo } from 'react';
import { Search, Shuffle, SlidersHorizontal, Plus, Users, Scissors } from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { PlayerTradingCard } from './PlayerTradingCard';

interface SquadArenaProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onAddNewPlayer: () => void;
}

type RoleFilter = 'all' | 'leaders' | 'batters' | 'pace' | 'allrounders' | 'spin_wk';
type SortMode = 'mvp' | 'jersey' | 'runs' | 'wickets' | 'catches';

export const SquadArena: React.FC<SquadArenaProps> = ({
  onSelectPlayer,
  onAddNewPlayer,
}) => {
  const { data, isAdmin, updatePlayer } = useClub();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('mvp');
  const [search, setSearch] = useState('');

  const filteredPlayers = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = data.players.filter((p) => {
      if (roleFilter === 'leaders' && !p.isCaptain && !p.isViceCaptain) return false;
      if (roleFilter === 'batters' && p.role !== 'batter') return false;
      if (roleFilter === 'pace' && p.role !== 'fast_bowler') return false;
      if (
        roleFilter === 'allrounders' &&
        p.role !== 'pace_allrounder' &&
        p.role !== 'spin_allrounder'
      )
        return false;
      if (
        roleFilter === 'spin_wk' &&
        p.role !== 'spin_bowler' &&
        p.role !== 'wk_batter' &&
        !p.isWicketKeeper
      )
        return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nickname.toLowerCase().includes(q) ||
        String(p.jerseyNumber) === q ||
        p.knownFor.toLowerCase().includes(q) ||
        p.badges.some((b) => b.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'jersey') return a.jerseyNumber - b.jerseyNumber;
      if (sortMode === 'runs')
        return b.stats.runs - a.stats.runs || b.stats.strikeRate - a.stats.strikeRate;
      if (sortMode === 'wickets')
        return b.stats.wickets - a.stats.wickets || (a.stats.economy || 99) - (b.stats.economy || 99);
      if (sortMode === 'catches')
        return b.stats.catches - a.stats.catches || b.stats.runOuts - a.stats.runOuts;
      if (a.isCaptain && !b.isCaptain) return -1;
      if (!a.isCaptain && b.isCaptain) return 1;
      if (a.isViceCaptain && !b.isViceCaptain) return -1;
      if (!a.isViceCaptain && b.isViceCaptain) return 1;
      return b.stats.mvpPoints - a.stats.mvpPoints || a.jerseyNumber - b.jerseyNumber;
    });
  }, [data.players, roleFilter, sortMode, search]);

  const handleRandomTitan = () => {
    const pool = filteredPlayers.length > 0 ? filteredPlayers : data.players;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onSelectPlayer(pick);
  };

  const handleQuickPhotoUpload = (player: TitanPlayer, photoUrl: string) => {
    updatePlayer({ ...player, photoUrl });
  };

  const FILTER_TABS: { id: RoleFilter; label: string }[] = [
    { id: 'all', label: `All ${data.players.length}` },
    { id: 'leaders', label: 'Leaders' },
    { id: 'batters', label: 'Batters' },
    { id: 'pace', label: 'Pace' },
    { id: 'allrounders', label: 'All-Rounders' },
    { id: 'spin_wk', label: 'Spin & WK' },
  ];

  return (
    <section id="squad" className="relative px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
      <div className="max-w-[1040px] mx-auto">
        {/* Scissor Cut-Line Divider */}
        <div className="flex items-center gap-3 mb-10">
          <Scissors className="w-5 h-5 text-[#8E95A0] shrink-0" />
          <div className="dashed-chalk flex-1" />
        </div>

        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div className="space-y-2.5">
            <div className="font-marker text-2xl text-[#E52534]">THE LOCKER ROOM</div>
            <h2 className="font-display text-[48px] sm:text-[68px] leading-[0.9] text-[#F7F3E8]">
              MEET EVERY{' '}
              <span className="relative inline-block px-2">
                <span className="relative z-10">SINGLE</span>
                <svg
                  className="absolute -inset-x-2 -inset-y-1 w-[calc(100%+16px)] h-[calc(100%+8px)] pointer-events-none"
                  viewBox="0 0 220 90"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <ellipse
                    cx="110"
                    cy="45"
                    rx="102"
                    ry="38"
                    stroke="#F4C430"
                    strokeWidth="4.5"
                    transform="rotate(-3 110 45)"
                  />
                </svg>
              </span>{' '}
              TITAN
            </h2>
            <p className="text-sm sm:text-base text-[#F7F3E8]/70 max-w-xl">
              22 distinct personalities, nicknames, walkout anthems, and match-winning weapons. Tap
              any card to open their full dossier &amp; download a shareable poster.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              onClick={handleRandomTitan}
              className="fc-pill fc-pill-gold px-5 h-11 text-base"
            >
              <Shuffle className="w-4 h-4" />
              <span>RANDOM TITAN</span>
            </button>

            {isAdmin && (
              <button
                onClick={onAddNewPlayer}
                className="fc-pill fc-pill-crimson px-5 h-11 text-base"
              >
                <Plus className="w-4 h-4" />
                <span>ADD TITAN</span>
              </button>
            )}
          </div>
        </div>

        {/* Filter, Search & Sort Bar */}
        <div className="rounded-2xl bg-[#1D1E22] border border-white/12 p-3.5 mb-7 flex flex-col xl:flex-row gap-3 xl:items-center xl:justify-between">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {FILTER_TABS.map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl font-marker text-sm tracking-wide whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F4C430] text-[#111113] -rotate-1'
                      : 'bg-[#141416] text-[#F7F3E8]/75 hover:text-[#F7F3E8] border border-white/10'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8E95A0] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, #jersey, nickname…"
                className="w-full sm:w-56 h-10 pl-10 pr-3.5 rounded-xl bg-[#141416] border border-white/12 text-sm text-[#F7F3E8] placeholder:text-[#8E95A0] focus:outline-none focus:border-[#F4C430]"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#F4C430] absolute left-3 pointer-events-none" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="h-10 pl-8 pr-6 rounded-xl bg-[#141416] border border-white/12 text-xs font-mono font-bold text-[#F7F3E8] focus:outline-none focus:border-[#F4C430] cursor-pointer"
              >
                <option value="mvp">Sort: Featured / MVP</option>
                <option value="jersey">Sort: Jersey #</option>
                <option value="runs">Sort: Top Runs</option>
                <option value="wickets">Sort: Top Wickets</option>
                <option value="catches">Sort: Most Catches</option>
              </select>
            </div>
          </div>
        </div>

        {/* Squad Grid */}
        {filteredPlayers.length === 0 ? (
          <div className="rounded-3xl bg-[#1D1E22] border border-white/12 p-12 text-center">
            <Users className="w-10 h-10 text-[#8E95A0] mx-auto mb-3" />
            <p className="text-[#F7F3E8] font-semibold">No Titans matched your filter.</p>
            <button
              onClick={() => {
                setSearch('');
                setRoleFilter('all');
              }}
              className="mt-4 fc-pill fc-pill-gold px-5 h-10 text-sm"
            >
              SHOW ALL TITANS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPlayers.map((player) => (
              <PlayerTradingCard
                key={player.id}
                player={player}
                onSelect={onSelectPlayer}
                isAdmin={isAdmin}
                onQuickPhotoUpload={handleQuickPhotoUpload}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
