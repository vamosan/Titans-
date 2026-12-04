import React, { useState, useEffect, useMemo } from 'react';
import { Swords, Flame, CheckCircle2, Trophy, ArrowUpRight, Vote } from 'lucide-react';
import { TitanPlayer } from '../../types/club';
import { ROLE_META, getOverallRating } from '../squad/PlayerTradingCard';
import { TitansJerseyArt } from '../squad/TitansJerseyArt';

interface TitanStatDuelAndPollProps {
  players: TitanPlayer[];
  onSelectPlayer: (player: TitanPlayer) => void;
}

interface PollOption {
  id: string;
  label: string;
  sub: string;
  votes: number;
}

interface ClubPoll {
  id: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  updatedAt: string;
}

const POLL_VOTE_KEY = 'titans_voted_poll_v1';

const FALLBACK_POLL: ClubPoll = {
  id: 'titans-sunday-mvp-2026',
  question: 'WHO STEALS THE SHOW NEXT SUNDAY?',
  options: [
    { id: 'tt-2', label: 'Bharat Bandaru', sub: '#2 · 7W @ 4.57 Econ · MVP Leader', votes: 0 },
    { id: 'tt-13', label: 'Sagar Rajguru', sub: '#13 · 69 (29) · 8 Sixes Blitz', votes: 0 },
    { id: 'tt-17', label: 'Srihari Nandamuri', sub: '#17 · 148 SR & 5W @ 4.25 Econ', votes: 0 },
    { id: 'tt-4', label: 'Dhananjay Shellikeri', sub: '#4 · 7 Wickets & 2 Run-Outs', votes: 0 },
    { id: 'tt-16', label: 'Shivakumar Mariyappa', sub: '#16 · 5W, 3 Sixes & 4 Catches', votes: 0 },
  ],
  totalVotes: 0,
  updatedAt: new Date().toISOString(),
};

export const TitanStatDuelAndPoll: React.FC<TitanStatDuelAndPollProps> = ({
  players,
  onSelectPlayer,
}) => {
  // Default Head-to-Head: Bharat Bandaru (#2) vs Sagar Rajguru (#13)
  const [leftId, setLeftId] = useState<string>(() => {
    return players.find((p) => p.id === 'tt-2')?.id || players[0]?.id || '';
  });
  const [rightId, setRightId] = useState<string>(() => {
    return players.find((p) => p.id === 'tt-13')?.id || players[1]?.id || '';
  });

  // Live KV-backed Fan Poll State
  const [poll, setPoll] = useState<ClubPoll>(FALLBACK_POLL);
  const [votedOptionId, setVotedOptionId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(POLL_VOTE_KEY);
    } catch {
      return null;
    }
  });
  const [voting, setVoting] = useState(false);

  useEffect(() => {
    fetch('/api/poll', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((remote: ClubPoll | null) => {
        if (remote && Array.isArray(remote.options)) {
          setPoll(remote);
        }
      })
      .catch(() => {});
  }, []);

  const handleVote = async (optionId: string) => {
    if (votedOptionId || voting) return;
    setVoting(true);
    // Optimistic update for snappy feel
    setPoll((prev) => ({
      ...prev,
      totalVotes: prev.totalVotes + 1,
      options: prev.options.map((o) =>
        o.id === optionId ? { ...o, votes: o.votes + 1 } : o
      ),
    }));
    setVotedOptionId(optionId);
    try {
      localStorage.setItem(POLL_VOTE_KEY, optionId);
    } catch {
      // Ignore storage errors
    }

    try {
      const res = await fetch('/api/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
      });
      if (res.ok) {
        const updated = (await res.json()) as ClubPoll;
        if (updated && Array.isArray(updated.options)) {
          setPoll(updated);
        }
      }
    } catch {
      // Optimistic count remains visible
    } finally {
      setVoting(false);
    }
  };

  const leftPlayer = players.find((p) => p.id === leftId) || players[0];
  const rightPlayer = players.find((p) => p.id === rightId) || players[1] || players[0];

  const comparisonRows = useMemo(() => {
    if (!leftPlayer || !rightPlayer) return [];
    return [
      {
        label: 'OVR RATING',
        a: getOverallRating(leftPlayer),
        b: getOverallRating(rightPlayer),
        fmtA: String(getOverallRating(leftPlayer)),
        fmtB: String(getOverallRating(rightPlayer)),
        higherBetter: true,
      },
      {
        label: 'MVP POINTS',
        a: leftPlayer.stats.mvpPoints,
        b: rightPlayer.stats.mvpPoints,
        fmtA: leftPlayer.stats.mvpPoints.toFixed(1),
        fmtB: rightPlayer.stats.mvpPoints.toFixed(1),
        higherBetter: true,
      },
      {
        label: 'RUNS SCORED',
        a: leftPlayer.stats.runs,
        b: rightPlayer.stats.runs,
        fmtA: String(leftPlayer.stats.runs),
        fmtB: String(rightPlayer.stats.runs),
        higherBetter: true,
      },
      {
        label: 'STRIKE RATE',
        a: leftPlayer.stats.strikeRate,
        b: rightPlayer.stats.strikeRate,
        fmtA: leftPlayer.stats.strikeRate ? leftPlayer.stats.strikeRate.toFixed(1) : '—',
        fmtB: rightPlayer.stats.strikeRate ? rightPlayer.stats.strikeRate.toFixed(1) : '—',
        higherBetter: true,
      },
      {
        label: 'WICKETS',
        a: leftPlayer.stats.wickets,
        b: rightPlayer.stats.wickets,
        fmtA: String(leftPlayer.stats.wickets),
        fmtB: String(rightPlayer.stats.wickets),
        higherBetter: true,
      },
      {
        label: 'ECONOMY',
        a: leftPlayer.stats.economy || 99,
        b: rightPlayer.stats.economy || 99,
        fmtA: leftPlayer.stats.economy ? leftPlayer.stats.economy.toFixed(2) : '—',
        fmtB: rightPlayer.stats.economy ? rightPlayer.stats.economy.toFixed(2) : '—',
        higherBetter: false,
      },
      {
        label: 'CLUTCH DNA',
        a: leftPlayer.skills.clutch,
        b: rightPlayer.skills.clutch,
        fmtA: String(leftPlayer.skills.clutch),
        fmtB: String(rightPlayer.skills.clutch),
        higherBetter: true,
      },
    ];
  }, [leftPlayer, rightPlayer]);

  if (!leftPlayer || !rightPlayer) return null;

  const renderFighterCard = (
    p: TitanPlayer,
    selectedId: string,
    onChange: (id: string) => void,
    side: 'left' | 'right'
  ) => {
    const meta = ROLE_META[p.role];
    const isPng = Boolean(p.photoUrl?.toLowerCase().endsWith('.png'));
    const accent = side === 'left' ? '#F4C430' : '#E52534';
    return (
      <div className="rounded-2xl bg-[#111218] border border-white/10 p-4 flex flex-col items-center text-center gap-3">
        <select
          value={selectedId}
          onChange={(e) => onChange(e.target.value)}
          aria-label={`Select ${side} Titan`}
          className="w-full h-9 px-3 rounded-xl bg-[#191B24] border border-white/15 font-mono text-xs font-bold text-[#F7F3E8] focus:outline-none focus:border-[#F4C430] cursor-pointer"
        >
          {players.map((pl) => (
            <option key={pl.id} value={pl.id}>
              #{String(pl.jerseyNumber).padStart(2, '0')} · {pl.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => onSelectPlayer(p)}
          title={`Open ${p.name}'s dossier`}
          className="group relative w-full h-[155px] rounded-xl bg-[#0D0E12] overflow-hidden flex items-end justify-center cursor-pointer"
        >
          {p.photoUrl ? (
            isPng ? (
              <img
                src={p.photoUrl}
                alt={p.name}
                className="h-[148px] w-auto object-contain object-bottom transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <img
                src={p.photoUrl}
                alt={p.name}
                style={{ objectPosition: `50% ${p.photoPosY ?? 15}%` }}
                className="w-full h-full object-cover"
              />
            )
          ) : (
            <TitansJerseyArt
              name={p.name}
              jerseyNumber={p.jerseyNumber}
              accent={accent}
              compact
              className="w-[130px] h-[130px] mb-2 transition-transform duration-300 group-hover:scale-105"
            />
          )}
          <span
            className="absolute top-2 left-2 px-2 py-0.5 rounded-md font-mono text-[10px] font-extrabold"
            style={{
              backgroundColor: accent,
              color: side === 'left' ? '#111113' : '#FFFFFF',
            }}
          >
            {getOverallRating(p)} OVR
          </span>
        </button>

        <div>
          <button
            type="button"
            onClick={() => onSelectPlayer(p)}
            className="font-display text-2xl leading-none text-[#F7F3E8] hover:text-[#F4C430] inline-flex items-center gap-1 cursor-pointer"
          >
            <span>{p.name}</span>
            <ArrowUpRight className="w-4 h-4 opacity-70" />
          </button>
          <div className="font-mono text-[10.5px] text-[#9BA2AE] mt-1">
            #{p.jerseyNumber} · {meta.label}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="grid lg:grid-cols-12 gap-6 items-start">
      {/* LEFT 7 COLS: HEAD-TO-HEAD TITAN VS TITAN STAT DUEL */}
      <div className="lg:col-span-7 rounded-3xl bg-[#191A20] border border-white/12 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-dashed border-white/15">
          <div>
            <div className="inline-flex items-center gap-1.5 font-marker text-base text-[#E52534]">
              <Swords className="w-4 h-4 text-[#F4C430]" />
              <span>HEAD-TO-HEAD COMPARISON</span>
            </div>
            <h3 className="font-display text-3xl sm:text-4xl leading-none text-[#F7F3E8] mt-0.5">
              TITAN <span className="text-[#F4C430]">VS</span> TITAN
            </h3>
          </div>

          {/* Quick Preset Matchup Chips */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Bharat vs DJ', a: 'tt-2', b: 'tt-4' },
              { label: 'Sagar vs Srihari', a: 'tt-13', b: 'tt-17' },
              { label: 'Ankit vs Shiva', a: 'tt-1', b: 'tt-16' },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setLeftId(preset.a);
                  setRightId(preset.b);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#111218] hover:bg-[#F4C430] text-[#D4D9E2] hover:text-[#111113] border border-white/10 font-mono text-[10px] font-bold transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two Selected Fighters */}
        <div className="grid grid-cols-2 gap-3.5">
          {renderFighterCard(leftPlayer, leftId, setLeftId, 'left')}
          {renderFighterCard(rightPlayer, rightId, setRightId, 'right')}
        </div>

        {/* Tug-of-War Stat Bars */}
        <div className="space-y-2.5 pt-1">
          {comparisonRows.map((row) => {
            const validA = row.higherBetter ? row.a : row.a < 99 ? row.a : 0;
            const validB = row.higherBetter ? row.b : row.b < 99 ? row.b : 0;
            const aWins = row.higherBetter
              ? row.a > row.b
              : row.a < row.b && row.a < 99;
            const bWins = row.higherBetter
              ? row.b > row.a
              : row.b < row.a && row.b < 99;

            const total = validA + validB || 1;
            const pctA = row.higherBetter
              ? Math.round((validA / total) * 100)
              : validA && validB
              ? Math.round((validB / (validA + validB)) * 100)
              : validA
              ? 75
              : validB
              ? 25
              : 50;

            return (
              <div
                key={row.label}
                className="rounded-xl bg-[#111218] border border-white/8 px-3.5 py-2.5"
              >
                <div className="flex items-center justify-between text-xs font-mono font-extrabold mb-1.5">
                  <span className={aWins ? 'text-[#F4C430]' : 'text-[#F7F3E8]/75'}>
                    {aWins && '★ '}
                    {row.fmtA}
                  </span>
                  <span className="text-[10px] tracking-widest text-[#9BA2AE]">{row.label}</span>
                  <span className={bWins ? 'text-[#E52534]' : 'text-[#F7F3E8]/75'}>
                    {row.fmtB}
                    {bWins && ' ★'}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#242630] overflow-hidden flex">
                  <div
                    className="h-full bg-[#F4C430] transition-all duration-500"
                    style={{ width: `${Math.max(8, Math.min(92, pctA))}%` }}
                  />
                  <div className="h-full flex-1 bg-[#E52534] transition-all duration-500" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT 5 COLS: LIVE CLOUDFLARE KV FAN POLL ("TITAN OF THE MATCH") */}
      <div className="lg:col-span-5 rounded-3xl bg-[#191A20] border border-white/12 p-5 sm:p-6 space-y-5">
        <div className="pb-4 border-b border-dashed border-white/15">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-marker text-base text-[#F4C430]">
              <Flame className="w-4 h-4 text-[#E52534]" />
              <span>LIVE FAN &amp; SQUAD POLL</span>
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#111218] border border-white/10 font-mono text-[10px] font-bold text-[#9BA2AE]">
              <Vote className="w-3 h-3 text-[#F4C430]" />
              <span>{poll.totalVotes} VOTES</span>
            </span>
          </div>
          <h3 className="font-display text-3xl leading-[0.95] text-[#F7F3E8] mt-1.5">
            {poll.question}
          </h3>
          <p className="text-xs text-[#9BA2AE] mt-1.5">
            {votedOptionId
              ? 'Your vote is locked in and synced live across Titans devices!'
              : 'Tap your pick below — results update live via Cloudflare KV.'}
          </p>
        </div>

        <div className="space-y-2.5">
          {poll.options.map((opt) => {
            const pct =
              poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
            const isPicked = votedOptionId === opt.id;
            const maxVotes = Math.max(...poll.options.map((o) => o.votes));
            const isLeader = poll.totalVotes > 0 && opt.votes === maxVotes;

            return (
              <button
                key={opt.id}
                type="button"
                disabled={Boolean(votedOptionId) || voting}
                onClick={() => handleVote(opt.id)}
                className={`relative w-full text-left rounded-2xl p-3.5 border overflow-hidden transition-all ${
                  isPicked
                    ? 'border-[#F4C430] bg-[#14151C]'
                    : votedOptionId
                    ? 'border-white/10 bg-[#121318]'
                    : 'border-white/12 bg-[#121318] hover:border-[#F4C430] hover:-translate-y-0.5 cursor-pointer'
                }`}
              >
                {/* Live Animated Percentage Fill */}
                {votedOptionId && (
                  <div
                    className={`pointer-events-none absolute inset-y-0 left-0 transition-all duration-700 ${
                      isPicked
                        ? 'bg-[#F4C430]/18'
                        : isLeader
                        ? 'bg-[#E52534]/16'
                        : 'bg-white/[0.05]'
                    }`}
                    style={{ width: `${Math.max(4, pct)}%` }}
                  />
                )}

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-bold text-sm text-[#F7F3E8] flex items-center gap-1.5">
                      <span className="truncate">{opt.label}</span>
                      {isPicked && <CheckCircle2 className="w-4 h-4 text-[#F4C430] shrink-0" />}
                      {isLeader && votedOptionId && (
                        <Trophy className="w-3.5 h-3.5 text-[#E52534] shrink-0" />
                      )}
                    </div>
                    <div className="font-mono text-[10.5px] text-[#9BA2AE] mt-0.5 truncate">
                      {opt.sub}
                    </div>
                  </div>

                  {votedOptionId ? (
                    <div className="text-right shrink-0">
                      <div className="font-mono font-extrabold text-sm text-[#F4C430]">
                        {pct}%
                      </div>
                      <div className="font-mono text-[10px] text-[#9BA2AE]">
                        {opt.votes} {opt.votes === 1 ? 'vote' : 'votes'}
                      </div>
                    </div>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-[#F4C430] text-[#111113] font-marker text-xs shrink-0">
                      VOTE
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="rounded-xl bg-[#121318] border border-dashed border-white/15 px-3.5 py-2.5 text-[11px] font-mono text-[#9BA2AE] flex items-center justify-between gap-2">
          <span>Share titanscricket.eu/#stats in the squad chat!</span>
          <span className="text-[#F4C430] font-bold shrink-0">LIVE KV</span>
        </div>
      </div>
    </div>
  );
};
