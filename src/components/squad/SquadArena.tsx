import React, { useState, useMemo } from 'react';
import {
  Search,
  Shuffle,
  SlidersHorizontal,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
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
      if (sortMode === 'runs') return b.stats.runs - a.stats.runs || b.stats.strikeRate - a.stats.strikeRate;
      if (sortMode === 'wickets') return b.stats.wickets - a.stats.wickets || (a.stats.economy || 99) - (b.stats.economy || 99);
      if (sortMode === 'catches') return b.stats.catches - a.stats.catches || b.stats.runOuts - a.stats.runOuts;
      // Default 'mvp': Captain -> Vice Captain -> MVP points -> jersey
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
    { id: 'all', label: `All Titans (${data.players.length})` },
    { id: 'leaders', label: 'Leadership' },
    { id: 'batters', label: 'Batters' },
    { id: 'pace', label: 'Fast Bowlers' },
    { id: 'allrounders', label: 'All-Rounders' },
    { id: 'spin_wk', label: 'Spin & WK' },
  ];

  return (
    <section
      id="squad"
      className="relative bg-[#060913] py-16 sm:py-24 overflow-hidden"
    >
      {/* Subtle Ambient Floodlight Orbs */}
      <div className="pointer-events-none absolute top-12 left-1/4 w-[480px] h-[480px] rounded-full bg-[#1d5bff]/12 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-12 right-1/4 w-[420px] h-[420px] rounded-full bg-[#f5c542]/8 blur-[140px]" />

      <div className="relative max-w-[1340px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1d5bff]/20 border border-[#1d5bff]/40 text-[#93c5fd] text-[11px] font-mono font-bold uppercase tracking-[0.18em]">
              <Sparkles className="w-3.5 h-3.5 text-[#f5c542]" />
              3D Holographic Locker Room
            </div>
            <h2 className="font-stadium text-[48px] sm:text-[64px] leading-[0.88] text-white">
              MEET EVERY <span className="text-[#f5c542]">TITAN</span>
            </h2>
            <p className="text-sm sm:text-base text-white/65 max-w-2xl">
              Every player on our squad has a story, a signature weapon, and a dressing-room legend.
              Tilt any holographic card or click through for full skill radars, stats, quotes, and a
              downloadable poster card.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleRandomTitan}
              className="inline-flex items-center gap-2 px-4 h-11 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-white text-xs sm:text-sm font-bold transition-all cursor-pointer"
            >
              <Shuffle className="w-4 h-4 text-[#f5c542]" />
              Spotlight Random Titan
            </button>

            {isAdmin && (
              <button
                onClick={onAddNewPlayer}
                className="inline-flex items-center gap-2 px-4 h-11 rounded-full bg-[#f5c542] hover:bg-[#ffd666] text-[#060913] text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Titan
              </button>
            )}
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <div className="arena-tile rounded-2xl p-3.5 sm:p-4 mb-8 flex flex-col lg:flex-row gap-3.5 lg:items-center lg:justify-between">
          {/* Role Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {FILTER_TABS.map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1d5bff] text-white shadow-[0_6px_20px_rgba(29,91,255,0.45)]'
                      : 'bg-white/[0.04] text-white/70 hover:text-white hover:bg-white/[0.1]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, #jersey, nickname…"
                className="w-full sm:w-64 h-10 pl-10 pr-3.5 rounded-xl bg-[#060913] border border-white/15 text-sm text-white placeholder:text-white/35 focus:outline-none focus:border-[#1d5bff]"
              />
            </div>

            <div className="relative flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#f5c542] absolute left-3 pointer-events-none" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="h-10 pl-8 pr-8 rounded-xl bg-[#060913] border border-white/15 text-xs font-mono font-bold text-white focus:outline-none focus:border-[#1d5bff] cursor-pointer"
              >
                <option value="mvp">Sort: Featured / MVP</option>
                <option value="jersey">Sort: Jersey Number</option>
                <option value="runs">Sort: Top Runs</option>
                <option value="wickets">Sort: Top Wickets</option>
                <option value="catches">Sort: Most Catches</option>
              </select>
            </div>
          </div>
        </div>

        {/* Cards Grid */}
        {filteredPlayers.length === 0 ? (
          <div className="arena-tile rounded-3xl p-12 text-center">
            <Users className="w-10 h-10 text-white/30 mx-auto mb-3" />
            <p className="text-white/75 font-semibold">No Titans matched your filter.</p>
            <button
              onClick={() => {
                setSearch('');
                setRoleFilter('all');
              }}
              className="mt-4 px-4 py-2 rounded-full bg-[#1d5bff] text-white text-xs font-bold cursor-pointer"
            >
              Show All Titans
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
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
