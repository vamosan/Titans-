import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  Shuffle,
  SlidersHorizontal,
  Plus,
  Users,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Shield,
  Camera,
  ArrowUpRight,
  Mouse,
  Quote,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';
import { ROLE_META, getOverallRating } from './PlayerTradingCard';
import { TitansJerseyArt } from './TitansJerseyArt';
import { compressImageFile } from '../../utils/imageUtils';

interface SquadArenaProps {
  onSelectPlayer: (player: TitanPlayer) => void;
  onAddNewPlayer: () => void;
  onOpenXIBuilder: () => void;
}

type RoleFilter = 'all' | 'leaders' | 'batters' | 'pace' | 'allrounders' | 'spin_wk';
type SortMode = 'mvp' | 'jersey' | 'runs' | 'wickets' | 'catches';

export const SquadArena: React.FC<SquadArenaProps> = ({
  onSelectPlayer,
  onAddNewPlayer,
  onOpenXIBuilder,
}) => {
  const { data, isAdmin, updatePlayer } = useClub();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('mvp');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState<string>('');
  const stripRef = useRef<HTMLDivElement | null>(null);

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

  // Keep an active spotlight player synced with current filtered list
  const activeIndex = useMemo(() => {
    if (filteredPlayers.length === 0) return -1;
    const found = filteredPlayers.findIndex((p) => p.id === activeId);
    return found >= 0 ? found : 0;
  }, [filteredPlayers, activeId]);

  const activePlayer = activeIndex >= 0 ? filteredPlayers[activeIndex] : null;
  const prevPlayer =
    filteredPlayers.length > 1 && activeIndex >= 0
      ? filteredPlayers[(activeIndex - 1 + filteredPlayers.length) % filteredPlayers.length]
      : null;
  const nextPlayer =
    filteredPlayers.length > 1 && activeIndex >= 0
      ? filteredPlayers[(activeIndex + 1) % filteredPlayers.length]
      : null;

  // Smooth mouse-wheel vertical -> horizontal scroll on the roster strip
  useEffect(() => {
    const el = stripRef.current;
    if (!el) return;
    const handleWheel = (e: WheelEvent) => {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        const atStart = el.scrollLeft <= 1 && e.deltaY < 0;
        const atEnd = el.scrollLeft >= maxScroll - 1 && e.deltaY > 0;
        if (!atStart && !atEnd) {
          e.preventDefault();
          el.scrollLeft += e.deltaY * 1.25;
        }
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [filteredPlayers.length]);

  const focusPlayer = (player: TitanPlayer) => {
    setActiveId(player.id);
    const cardEl = document.getElementById(`roster-pill-${player.id}`);
    cardEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  };

  const handleRandomTitan = () => {
    const pool = filteredPlayers.length > 0 ? filteredPlayers : data.players;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    focusPlayer(pick);
  };

  const handleQuickPhotoUpload = async (
    player: TitanPlayer,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    e.stopPropagation();
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 640, 820, 0.85);
      updatePlayer({ ...player, photoUrl: compressed });
    } catch {
      alert('Could not process photo. Please choose a JPG or PNG image.');
    }
  };

  const scrollStrip = (dir: -1 | 1) => {
    stripRef.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  const FILTER_TABS: { id: RoleFilter; label: string }[] = [
    { id: 'all', label: `All ${data.players.length}` },
    { id: 'leaders', label: 'Leaders' },
    { id: 'batters', label: 'Batters' },
    { id: 'pace', label: 'Pace' },
    { id: 'allrounders', label: 'All-Rounders' },
    { id: 'spin_wk', label: 'Spin & WK' },
  ];

  // Split player name into First Name + Rest (Hardik Pandya / Virat Kohli display split!)
  const splitName = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/);
    if (parts.length === 1) return { first: 'TITAN', last: parts[0] };
    return { first: parts[0], last: parts.slice(1).join(' ') };
  };

  return (
    <section id="squad" className="relative px-5 sm:px-8 lg:px-12 pt-28 lg:pt-16 pb-14">
      <div className="max-w-[1060px] mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-7">
          <div className="space-y-2">
            <div className="font-marker text-2xl text-[#E52534]">THE LOCKER ROOM</div>
            <h2 className="font-display text-[48px] sm:text-[64px] leading-[0.9] text-[#F7F3E8]">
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
            <p className="text-sm sm:text-base text-[#F7F3E8]/85 max-w-2xl leading-relaxed">
              Different jobs all week, one heartbeat on Sunday — {data.players.length} friends who
              celebrate a diving stop as loudly as a 90-meter six, and always walk off the pitch
              together.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenXIBuilder}
              className="fc-pill fc-pill-crimson px-5 h-11 text-base shadow-lg"
            >
              <Users className="w-4 h-4" />
              <span>PICK PLAYING XI</span>
            </button>

            <button
              onClick={handleRandomTitan}
              className="fc-pill fc-pill-gold px-5 h-11 text-base shadow-lg"
            >
              <Shuffle className="w-4 h-4" />
              <span>RANDOM TITAN</span>
            </button>

            {isAdmin && (
              <button
                onClick={onAddNewPlayer}
                className="fc-pill fc-pill-ghost px-5 h-11 text-base"
              >
                <Plus className="w-4 h-4" />
                <span>ADD TITAN</span>
              </button>
            )}
          </div>
        </div>

        {/* Clean 2-Row Filter & Search Bar */}
        <div className="rounded-2xl bg-[#1C1D22] border border-white/12 p-3.5 mb-6 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_TABS.map((tab) => {
              const active = roleFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setRoleFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl font-marker text-sm tracking-wide transition-all cursor-pointer ${
                    active
                      ? 'bg-[#F4C430] text-[#111113] shadow-md'
                      : 'bg-[#121318] text-[#F7F3E8]/80 hover:text-[#F7F3E8] border border-white/10 hover:border-white/25'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center pt-2 border-t border-dashed border-white/10">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#9BA2AE] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player name, #jersey, nickname, or badge…"
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#121318] border border-white/12 text-sm text-[#F7F3E8] placeholder:text-[#9BA2AE] focus:outline-none focus:border-[#F4C430]"
              />
            </div>

            <div className="relative flex items-center sm:w-[215px] shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-[#F4C430] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                aria-label="Sort players"
                className="appearance-none w-full h-10 pl-10 pr-9 rounded-xl bg-[#121318] border border-white/12 text-xs font-mono font-bold text-[#F7F3E8] leading-none focus:outline-none focus:border-[#F4C430] cursor-pointer"
              >
                <option value="mvp">Sort: Featured / MVP</option>
                <option value="jersey">Sort: Jersey #</option>
                <option value="runs">Sort: Top Runs</option>
                <option value="wickets">Sort: Top Wickets</option>
                <option value="catches">Sort: Most Catches</option>
              </select>
              <ChevronDown className="w-4 h-4 text-[#9BA2AE] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* ===================================================================
            PART A: PRO BROADCAST PLAYER SPOTLIGHT STAGE (Pogba × Kohli × Pandya)
            =================================================================== */}
        {!activePlayer ? (
          <div className="rounded-3xl bg-[#1C1D22] border border-white/12 p-12 text-center">
            <Users className="w-10 h-10 text-[#9BA2AE] mx-auto mb-3" />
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
          <>
            {(() => {
              const meta = ROLE_META[activePlayer.role];
              const ovr = getOverallRating(activePlayer);
              const { first, last } = splitName(activePlayer.name);
              return (
                <div className="relative rounded-[28px] bg-[#0D0E12] border border-white/12 overflow-hidden shadow-[0_32px_85px_rgba(0,0,0,0.85)]">
                  {/* Subtle Stadium Arena Arch Texture + Ambient Rim Glows + Giant Watermark */}
                  <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[560px] h-[360px] rounded-full bg-[#F4C430]/10 blur-[130px]" />
                    <div className="absolute bottom-8 right-1/3 w-[380px] h-[280px] rounded-full bg-[#E52534]/12 blur-[120px]" />
                    <div className="absolute inset-x-0 top-10 text-center font-display text-[170px] sm:text-[250px] leading-none text-white/[0.035] select-none tracking-tight">
                      {String(activePlayer.jerseyNumber).padStart(2, '0')} {last.split(' ')[0]}
                    </div>
                  </div>

                  {/* Top Breadcrumb + Quick Player Selector (Man Utd Style) */}
                  <div className="relative z-20 flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 pt-5 pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#9BA2AE]">
                      <span className="text-[#F4C430] font-bold">TITANS</span>
                      <span>/</span>
                      <span>FIRST XI</span>
                      <span>/</span>
                      <span className="text-[#F7F3E8] font-bold">
                        #{String(activePlayer.jerseyNumber).padStart(2, '0')} {activePlayer.name}
                      </span>
                    </div>

                    <div className="relative flex items-center">
                      <select
                        value={activePlayer.id}
                        onChange={(e) => {
                          const target = filteredPlayers.find((p) => p.id === e.target.value);
                          if (target) focusPlayer(target);
                        }}
                        aria-label="Choose a Titan"
                        className="appearance-none h-8 pl-3 pr-8 rounded-lg bg-[#16181F] border border-white/15 font-mono text-[11px] font-bold uppercase tracking-wider text-[#F7F3E8] focus:outline-none focus:border-[#F4C430] cursor-pointer"
                      >
                        {filteredPlayers.map((p) => (
                          <option key={p.id} value={p.id}>
                            #{String(p.jerseyNumber).padStart(2, '0')} · {p.name}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-[#F4C430] absolute right-2.5 pointer-events-none" />
                    </div>
                  </div>

                  {/* 3-Column Borderless Pro Broadcast Stage (Player rises directly from bottom bar!) */}
                  <div className="relative z-10 grid lg:grid-cols-12 gap-5 items-end px-5 sm:px-8 pt-2 sm:pt-3 pb-0">
                    {/* LEFT COLUMN: Name Lockup + Overview Card */}
                    <div className="lg:col-span-4 space-y-4 pt-3 pb-7 order-2 lg:order-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {activePlayer.isCaptain && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F4C430] text-[#111113] font-marker text-xs">
                            <Crown className="w-3.5 h-3.5" /> CAPTAIN
                          </span>
                        )}
                        {activePlayer.isViceCaptain && !activePlayer.isCaptain && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#E52534] text-white font-marker text-xs">
                            <Shield className="w-3.5 h-3.5" /> VICE-CAPTAIN
                          </span>
                        )}
                        <span className="px-2.5 py-0.5 rounded-md bg-white/10 font-mono text-[11px] font-bold text-[#F7F3E8]">
                          {meta.label.toUpperCase()}
                        </span>
                        <span className="font-marker text-sm text-[#F4C430]">
                          “{activePlayer.nickname}”
                        </span>
                      </div>

                      {/* Hardik Pandya / Virat Kohli Two-Tone Name Lockup */}
                      <div className="font-display leading-[0.86] tracking-tight">
                        <div className="text-[46px] sm:text-[54px] text-[#F7F3E8]">{first}</div>
                        <div className="text-[46px] sm:text-[54px] text-[#F4C430] break-words">
                          {last}
                        </div>
                      </div>

                      {/* Overview Spec Box */}
                      <div className="rounded-2xl bg-[#15171E]/88 backdrop-blur-md border border-white/10 p-4 space-y-2.5 text-xs">
                        <div className="grid grid-cols-2 gap-2.5">
                          <div>
                            <div className="font-mono text-[10px] uppercase text-[#9BA2AE]">BATTING</div>
                            <div className="font-bold text-[#F7F3E8] mt-0.5">{activePlayer.battingStyle}</div>
                          </div>
                          <div>
                            <div className="font-mono text-[10px] uppercase text-[#9BA2AE]">BOWLING</div>
                            <div className="font-bold text-[#F7F3E8] mt-0.5">{activePlayer.bowlingStyle}</div>
                          </div>
                          <div>
                            <div className="font-mono text-[10px] uppercase text-[#9BA2AE]">JOINED</div>
                            <div className="font-bold text-[#F7F3E8] mt-0.5">{activePlayer.joinedYear} — Present</div>
                          </div>
                          <div>
                            <div className="font-mono text-[10px] uppercase text-[#9BA2AE]">OVR RATING</div>
                            <div className="font-mono font-extrabold text-[#F4C430] mt-0.5">{ovr} / 99</div>
                          </div>
                        </div>

                        <div className="pt-2.5 border-t border-white/10 flex items-start gap-2">
                          <Quote className="w-3.5 h-3.5 text-[#E52534] shrink-0 mt-0.5" />
                          <p className="italic text-[#F7F3E8]/80 leading-snug">
                            {activePlayer.teammateQuote}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectPlayer(activePlayer)}
                        className="fc-pill fc-pill-gold w-full h-11 text-base shadow-[0_12px_28px_rgba(244,196,48,0.25)]"
                      >
                        <span>OPEN FULL DOSSIER &amp; POSTER</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* CENTER STAGE: Borderless Full-Height Broadcast Cutout (Pogba / Kohli / Pandya Style!) */}
                    <div className="lg:col-span-4 flex flex-col items-center justify-end relative order-1 lg:order-2 self-end overflow-visible lg:-mx-5">
                      <div className="relative w-full h-[435px] sm:h-[515px] flex items-end justify-center overflow-visible">
                        {activePlayer.photoUrl ? (
                          activePlayer.photoUrl.toLowerCase().endsWith('.png') ? (
                            <>
                              <img
                                src={activePlayer.photoUrl}
                                alt={activePlayer.name}
                                className="relative z-10 h-full w-auto max-w-[125%] object-contain object-bottom select-none pointer-events-none transition-all duration-500 drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)]"
                              />
                              {/* Soft Studio Floor Blend right at the Crimson Bar */}
                              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/55 to-transparent" />
                            </>
                          ) : (
                            <>
                              <img
                                src={activePlayer.photoUrl}
                                alt={activePlayer.name}
                                style={{
                                  objectPosition: `50% ${activePlayer.photoPosY ?? 14}%`,
                                  WebkitMaskImage:
                                    'radial-gradient(ellipse 80% 90% at 50% 48%, #000 58%, transparent 96%)',
                                  maskImage:
                                    'radial-gradient(ellipse 80% 90% at 50% 48%, #000 58%, transparent 96%)',
                                }}
                                className="w-full h-full object-cover object-top select-none transition-all duration-500"
                              />
                              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0D0E12] via-[#0D0E12]/65 to-transparent" />
                            </>
                          )
                        ) : (
                          <div className="w-full h-full flex items-center justify-center pb-8">
                            <TitansJerseyArt
                              name={activePlayer.name}
                              jerseyNumber={activePlayer.jerseyNumber}
                              accent={meta.accent}
                              className="w-[315px] h-[315px] sm:w-[355px] sm:h-[355px] drop-shadow-[0_28px_42px_rgba(0,0,0,0.85)]"
                            />
                          </div>
                        )}

                        {isAdmin && (
                          <label
                            title="Upload player portrait"
                            className="absolute bottom-4 right-2 z-20 inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-[#F4C430] text-[#111113] hover:bg-[#E52534] hover:text-white text-xs font-bold shadow-xl cursor-pointer transition-colors"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>Photo</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handleQuickPhotoUpload(activePlayer, e)}
                            />
                          </label>
                        )}
                      </div>
                    </div>

                    {/* RIGHT COLUMN: Kohli / Man Utd 3-Column Pro Stat Ledger + Skill Bars */}
                    <div className="lg:col-span-4 space-y-4 pb-7 order-3">
                      <div className="rounded-2xl bg-[#171920]/95 border border-white/10 p-4 sm:p-5">
                        <div className="flex items-center justify-between pb-3 mb-3.5 border-b border-white/10">
                          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#9BA2AE]">
                            2026 STATISTICS
                          </span>
                          <span className="font-mono text-[11px] font-extrabold text-[#E52534]">
                            {activePlayer.stats.matches} MATCHES
                          </span>
                        </div>

                        {/* 3-Column Stat Grid (Kohli Layout) */}
                        <div className="grid grid-cols-3 gap-3 text-left">
                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F4C430] mb-2.5">
                              BATTING
                            </div>
                            <div className="space-y-3">
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.runs}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">RUNS</div>
                              </div>
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.highestScore}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">HIGHEST</div>
                              </div>
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.strikeRate ? activePlayer.stats.strikeRate.toFixed(1) : '—'}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">SR</div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#E52534] mb-2.5">
                              BOWLING
                            </div>
                            <div className="space-y-3">
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.wickets}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">WICKETS</div>
                              </div>
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.bestBowling}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">BEST</div>
                              </div>
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.economy ? activePlayer.stats.economy.toFixed(2) : '—'}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">ECON</div>
                              </div>
                            </div>
                          </div>

                          <div>
                            <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#F7F3E8] mb-2.5">
                              IMPACT
                            </div>
                            <div className="space-y-3">
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F4C430] leading-none">
                                  {activePlayer.stats.mvpPoints.toFixed(1)}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">MVP PTS</div>
                              </div>
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.sixes}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">SIXES</div>
                              </div>
                              <div>
                                <div className="font-mono font-extrabold text-xl text-[#F7F3E8] leading-none">
                                  {activePlayer.stats.catches + activePlayer.stats.runOuts}
                                </div>
                                <div className="text-[9.5px] font-mono text-[#9BA2AE] mt-1">FIELDING</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Compact 4-Bar Skill Readout */}
                      <div className="rounded-2xl bg-[#171920]/95 border border-white/10 p-4 grid grid-cols-2 gap-x-4 gap-y-2.5">
                        {[
                          { label: 'BAT', val: activePlayer.skills.batting, color: '#F4C430' },
                          { label: 'BWL', val: activePlayer.skills.bowling, color: '#E52534' },
                          { label: 'FLD', val: activePlayer.skills.fielding, color: '#F7F3E8' },
                          { label: 'CLU', val: activePlayer.skills.clutch, color: '#F4C430' },
                        ].map((s) => (
                          <div key={s.label}>
                            <div className="flex justify-between font-mono text-[10px] font-bold">
                              <span className="text-[#9BA2AE]">{s.label}</span>
                              <span className="text-[#F7F3E8]">{s.val}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-[#0F1015] mt-1 overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{ width: `${s.val}%`, backgroundColor: s.color }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* BOTTOM PREVIOUS / NEXT PLAYER BAR (Exact Man Utd Signature!) */}
                  <div className="relative z-10 border-t-2 border-[#E52534] bg-[#14151B] px-5 sm:px-7 py-3.5 flex items-center justify-between gap-4">
                    <button
                      type="button"
                      disabled={!prevPlayer}
                      onClick={() => prevPlayer && focusPlayer(prevPlayer)}
                      className="group flex items-center gap-2.5 text-left disabled:opacity-35 cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5 text-[#F4C430] group-hover:-translate-x-1 transition-transform shrink-0" />
                      <div className="leading-tight">
                        <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#9BA2AE]">
                          PREVIOUS TITAN
                        </div>
                        <div className="font-display text-lg sm:text-xl text-[#F7F3E8] group-hover:text-[#F4C430] truncate max-w-[130px] sm:max-w-[220px]">
                          {prevPlayer ? prevPlayer.name : '—'}
                        </div>
                      </div>
                    </button>

                    <div className="hidden sm:flex items-center gap-2 font-mono text-xs font-bold text-[#9BA2AE]">
                      <span className="text-[#F4C430]">
                        {String(activeIndex + 1).padStart(2, '0')}
                      </span>
                      <span>/</span>
                      <span>{String(filteredPlayers.length).padStart(2, '0')}</span>
                    </div>

                    <button
                      type="button"
                      disabled={!nextPlayer}
                      onClick={() => nextPlayer && focusPlayer(nextPlayer)}
                      className="group flex items-center gap-2.5 text-right disabled:opacity-35 cursor-pointer"
                    >
                      <div className="leading-tight">
                        <div className="font-mono text-[9.5px] uppercase tracking-widest text-[#9BA2AE]">
                          NEXT TITAN
                        </div>
                        <div className="font-display text-lg sm:text-xl text-[#F7F3E8] group-hover:text-[#F4C430] truncate max-w-[130px] sm:max-w-[220px]">
                          {nextPlayer ? nextPlayer.name : '—'}
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#F4C430] group-hover:translate-x-1 transition-transform shrink-0" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {/* ===================================================================
                PART B: MOUSE-WHEEL LEFT-TO-RIGHT HORIZONTAL ROSTER STRIP
                =================================================================== */}
            <div className="mt-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 text-xs font-mono text-[#9BA2AE]">
                  <Mouse className="w-4 h-4 text-[#F4C430]" />
                  <span>
                    Scroll mouse wheel left ↔ right across all{' '}
                    <strong className="text-[#F7F3E8]">{filteredPlayers.length} Titans</strong> · Click any card to spotlight
                  </span>
                </div>

                <div className="hidden sm:flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => scrollStrip(-1)}
                    aria-label="Scroll roster left"
                    className="w-8 h-8 rounded-full bg-[#1C1D22] hover:bg-[#F4C430] text-[#F4C430] hover:text-[#111113] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollStrip(1)}
                    aria-label="Scroll roster right"
                    className="w-8 h-8 rounded-full bg-[#1C1D22] hover:bg-[#F4C430] text-[#F4C430] hover:text-[#111113] border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={stripRef}
                className="flex gap-3.5 overflow-x-auto titans-hscroll pb-4 pt-1 snap-x"
              >
                {filteredPlayers.map((p) => {
                  const isSelected = p.id === activePlayer.id;
                  const meta = ROLE_META[p.role];
                  return (
                    <button
                      id={`roster-pill-${p.id}`}
                      key={p.id}
                      type="button"
                      onClick={() => focusPlayer(p)}
                      onDoubleClick={() => onSelectPlayer(p)}
                      className={`snap-start shrink-0 w-[184px] sm:w-[200px] text-left rounded-2xl p-3 border-2 transition-all duration-200 cursor-pointer group ${
                        isSelected
                          ? 'bg-[#1D1E26] border-[#F4C430] shadow-[0_12px_28px_rgba(244,196,48,0.2)] -translate-y-1'
                          : 'bg-[#17181E] border-white/10 hover:border-[#F4C430]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1 mb-2">
                        <span
                          className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold ${
                            p.isCaptain
                              ? 'bg-[#F4C430] text-[#111113]'
                              : p.isViceCaptain
                              ? 'bg-[#E52534] text-white'
                              : 'bg-[#101116] text-[#9BA2AE]'
                          }`}
                        >
                          {p.isCaptain ? 'CAPT' : p.isViceCaptain ? 'VC' : meta.short}
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#9BA2AE]">
                          #{p.jerseyNumber}
                        </span>
                      </div>

                      <div className="h-[118px] rounded-xl bg-[#0D0E12] overflow-hidden flex items-end justify-center mb-2.5">
                        {p.photoUrl ? (
                          p.photoUrl.toLowerCase().endsWith('.png') ? (
                            <img
                              src={p.photoUrl}
                              alt={p.name}
                              className="h-[112px] w-auto object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
                            />
                          ) : (
                            <img
                              src={p.photoUrl}
                              alt={p.name}
                              style={{ objectPosition: `50% ${p.photoPosY ?? 22}%` }}
                              className="w-full h-full object-cover"
                            />
                          )
                        ) : (
                          <TitansJerseyArt
                            name={p.name}
                            jerseyNumber={p.jerseyNumber}
                            accent={meta.accent}
                            compact
                            className="w-[104px] h-[104px] transition-transform duration-300 group-hover:scale-105"
                          />
                        )}
                      </div>

                      <div className="font-display text-xl leading-tight text-[#F7F3E8] truncate group-hover:text-[#F4C430]">
                        {p.name}
                      </div>
                      <div className="flex items-center justify-between gap-1 mt-1">
                        <span className="font-marker text-xs text-[#F4C430] truncate">
                          “{p.nickname}”
                        </span>
                        <span className="font-mono text-[10px] font-bold text-[#9BA2AE] shrink-0">
                          {p.stats.mvpPoints > 0 ? `${p.stats.mvpPoints.toFixed(1)} MVP` : `${p.stats.matches}M`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};
