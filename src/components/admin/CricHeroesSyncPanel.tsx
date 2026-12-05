import React, { useState, useMemo } from 'react';
import {
  Upload,
  CheckCircle2,
  Download,
  ExternalLink,
  RefreshCw,
  Trophy,
  AlertCircle,
  ClipboardPaste,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { TitanPlayer } from '../../types/club';

type PlayerStats = TitanPlayer['stats'];

interface ParsedRow {
  rawName: string;
  matchedPlayer: TitanPlayer | null;
  patch: Partial<PlayerStats>;
}

const normalizeName = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const parseNum = (val: string | undefined): number | undefined => {
  if (val === undefined) return undefined;
  const cleaned = val.replace(/[^0-9.-]/g, '');
  if (!cleaned) return undefined;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : undefined;
};

function splitLine(line: string, delimiter: string): string[] {
  const cells: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      cells.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function parseCricHeroesTable(text: string, players: TitanPlayer[]): ParsedRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return [];

  const first = lines[0];
  const delimiter = first.includes('\t') ? '\t' : first.includes(';') ? ';' : ',';
  const headers = splitLine(first, delimiter).map((h) => normalizeName(h));

  const findCol = (aliases: string[]) =>
    headers.findIndex((h) => aliases.some((a) => h === a || h.includes(a)));

  const nameIdx = findCol(['player', 'name', 'batter', 'bowler', 'titan']);
  const matchesIdx = findCol(['matches', 'mat', 'm']);
  const runsIdx = findCol(['runs', 'run']);
  const hsIdx = findCol(['highest', 'hs', 'high score']);
  const srIdx = findCol(['strike rate', 'sr']);
  const foursIdx = findCol(['fours', '4s']);
  const sixesIdx = findCol(['sixes', '6s']);
  const fiftiesIdx = findCol(['fifties', '50s']);
  const wicketsIdx = findCol(['wickets', 'wkts', 'wkt']);
  const bestIdx = findCol(['best', 'bbi']);
  const econIdx = findCol(['economy', 'econ', 'eco']);
  const catchesIdx = findCol(['catches', 'catch', 'ct']);
  const stumpingsIdx = findCol(['stumpings', 'st']);
  const runOutsIdx = findCol(['run outs', 'runouts', 'ro']);
  const mvpIdx = findCol(['mvp', 'points', 'pts']);

  if (nameIdx === -1) return [];

  const matchPlayer = (rawName: string): TitanPlayer | null => {
    const norm = normalizeName(rawName);
    if (!norm) return null;
    // 1. Exact full-name match
    const exact = players.find((p) => normalizeName(p.name) === norm);
    if (exact) return exact;
    // 2. Nickname or prefix match
    const partial = players.find((p) => {
      const pn = normalizeName(p.name);
      const nick = normalizeName(p.nickname);
      return pn.includes(norm) || norm.includes(pn) || (nick && nick === norm);
    });
    if (partial) return partial;
    // 3. First-name unique match
    const firstToken = norm.split(' ')[0];
    if (firstToken.length >= 3) {
      const firstMatches = players.filter((p) =>
        normalizeName(p.name).startsWith(firstToken)
      );
      if (firstMatches.length === 1) return firstMatches[0];
    }
    return null;
  };

  const rows: ParsedRow[] = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = splitLine(lines[i], delimiter);
    const rawName = (cols[nameIdx] || '').trim();
    if (!rawName) continue;

    const patch: Partial<PlayerStats> = {};
    const setNum = <K extends keyof PlayerStats>(idx: number, key: K) => {
      if (idx >= 0) {
        const v = parseNum(cols[idx]);
        if (v !== undefined) {
          patch[key] = v as PlayerStats[K];
        }
      }
    };

    setNum(matchesIdx, 'matches');
    setNum(runsIdx, 'runs');
    setNum(hsIdx, 'highestScore');
    setNum(srIdx, 'strikeRate');
    setNum(foursIdx, 'fours');
    setNum(sixesIdx, 'sixes');
    setNum(fiftiesIdx, 'fifties');
    setNum(wicketsIdx, 'wickets');
    setNum(econIdx, 'economy');
    setNum(catchesIdx, 'catches');
    setNum(stumpingsIdx, 'stumpings');
    setNum(runOutsIdx, 'runOuts');
    setNum(mvpIdx, 'mvpPoints');

    if (bestIdx >= 0 && cols[bestIdx]?.trim()) {
      patch.bestBowling = cols[bestIdx].trim();
    }

    rows.push({
      rawName,
      matchedPlayer: matchPlayer(rawName),
      patch,
    });
  }

  return rows;
}

export const CricHeroesSyncPanel: React.FC = () => {
  const { data, bulkUpdatePlayers, recordMatchAndStats, updateClubInfo } = useClub();

  const [mode, setMode] = useState<'stats' | 'match'>('stats');
  const [rawTable, setRawTable] = useState('');
  const [mergeMode, setMergeMode] = useState<'replace' | 'add'>('replace');
  const [syncMessage, setSyncMessage] = useState('');

  // Quick Post-Match Form (syncs both Matchday & Season Record atomically)
  const [opponent, setOpponent] = useState('');
  const [tournament, setTournament] = useState('Ruchi Masters T20 2026');
  const [dateLabel, setDateLabel] = useState('');
  const [result, setResult] = useState<'W' | 'L' | 'NR'>('W');
  const [titansScore, setTitansScore] = useState('');
  const [oppScore, setOppScore] = useState('');
  const [margin, setMargin] = useState('');
  const [starPerformer, setStarPerformer] = useState('');
  const [scorecardUrl, setScorecardUrl] = useState(
    data.club.cricHeroesUrl ||
      'https://cricheroes.com/team-profile/4220352/tsgn-titans/members'
  );
  const [nrrInput, setNrrInput] = useState(String(data.club.seasonRecord.nrr));

  const parsedRows = useMemo(
    () => parseCricHeroesTable(rawTable, data.players),
    [rawTable, data.players]
  );
  const matchedRows = parsedRows.filter((r) => r.matchedPlayer !== null);
  const unmatchedRows = parsedRows.filter((r) => r.matchedPlayer === null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawTable(String(reader.result || ''));
      setSyncMessage('');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleDownloadTemplate = () => {
    const header =
      'Player,Matches,Runs,Highest,SR,4s,6s,Wickets,Best,Economy,Catches,Run Outs,MVP';
    const sampleRows = data.players.slice(0, 6).map((p) =>
      [
        p.name,
        p.stats.matches,
        p.stats.runs,
        p.stats.highestScore,
        p.stats.strikeRate,
        p.stats.fours,
        p.stats.sixes,
        p.stats.wickets,
        p.stats.bestBowling,
        p.stats.economy,
        p.stats.catches,
        p.stats.runOuts,
        p.stats.mvpPoints,
      ].join(',')
    );
    const csv = [header, ...sampleRows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'titans-cricheroes-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApplyStatsSync = () => {
    if (matchedRows.length === 0) return;

    const patchById = new Map<string, Partial<PlayerStats>>();
    for (const row of matchedRows) {
      if (row.matchedPlayer) {
        patchById.set(row.matchedPlayer.id, row.patch);
      }
    }

    const updatedPlayers = data.players.map((player) => {
      const patch = patchById.get(player.id);
      if (!patch) return player;

      if (mergeMode === 'replace') {
        return {
          ...player,
          stats: {
            ...player.stats,
            ...patch,
          },
        };
      }

      // Add single-match increments to current totals
      return {
        ...player,
        stats: {
          ...player.stats,
          matches: player.stats.matches + (patch.matches ?? 1),
          runs: player.stats.runs + (patch.runs ?? 0),
          highestScore: Math.max(
            player.stats.highestScore,
            patch.highestScore ?? patch.runs ?? 0
          ),
          strikeRate: patch.strikeRate ?? player.stats.strikeRate,
          fours: player.stats.fours + (patch.fours ?? 0),
          sixes: player.stats.sixes + (patch.sixes ?? 0),
          fifties:
            player.stats.fifties +
            (patch.fifties ?? ((patch.runs ?? 0) >= 50 ? 1 : 0)),
          wickets: player.stats.wickets + (patch.wickets ?? 0),
          bestBowling: patch.bestBowling || player.stats.bestBowling,
          economy: patch.economy ?? player.stats.economy,
          catches: player.stats.catches + (patch.catches ?? 0),
          stumpings: player.stats.stumpings + (patch.stumpings ?? 0),
          runOuts: player.stats.runOuts + (patch.runOuts ?? 0),
          mvpPoints: Number(
            (player.stats.mvpPoints + (patch.mvpPoints ?? 0)).toFixed(2)
          ),
        },
      };
    });

    bulkUpdatePlayers(updatedPlayers);
    setSyncMessage(
      `Synced ${matchedRows.length} Titan${matchedRows.length > 1 ? 's' : ''} live to TITANS_KV!`
    );
    setRawTable('');
  };

  const handleLogPostMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!opponent.trim()) return;

    const parseRuns = (scoreStr: string) => {
      const m = scoreStr.match(/^(\d+)/);
      return m ? Number(m[1]) : 0;
    };

    const runsFor = parseRuns(titansScore);
    const runsAgainst = parseRuns(oppScore);
    const prev = data.club.seasonRecord;
    const nextNrr = Number(nrrInput);

    const updatedRecord = {
      ...prev,
      played: prev.played + 1,
      won: prev.won + (result === 'W' ? 1 : 0),
      lost: prev.lost + (result === 'L' ? 1 : 0),
      noResult: prev.noResult + (result === 'NR' ? 1 : 0),
      runsScored: prev.runsScored + runsFor,
      runsConceded: prev.runsConceded + runsAgainst,
      nrr: Number.isFinite(nextNrr) ? nextNrr : prev.nrr,
      form: [...prev.form.slice(-4), result],
    };

    recordMatchAndStats(
      {
        id: `m-ch-${Date.now()}`,
        status: 'completed',
        date: dateLabel.trim() || new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
        tournament: tournament.trim() || 'Frankfurt T20',
        opponent: opponent.trim(),
        venue: data.club.homeGround,
        result,
        titansScore: titansScore.trim() || undefined,
        opponentScore: oppScore.trim() || undefined,
        margin: margin.trim() || (result === 'W' ? 'Titans Victory' : result === 'L' ? 'Tough Battle' : 'No Result'),
        starPerformer: starPerformer.trim() || undefined,
        cricHeroesUrl: scorecardUrl.trim() || data.club.cricHeroesUrl,
      },
      updatedRecord
    );

    setOpponent('');
    setDateLabel('');
    setTitansScore('');
    setOppScore('');
    setMargin('');
    setStarPerformer('');
    setSyncMessage('Match scorecard & 2026 season record synced live to TITANS_KV!');
  };

  return (
    <div className="space-y-4">
      {/* Header + Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-[#F4C430]">
            CRICHEROES → TITANS_KV LIVE IMPORTER
          </div>
          <p className="text-xs text-white/65 mt-0.5">
            Update player stats or log a Sunday scorecard — updates Main Page Pulse, Leaderboards &amp; Squad automatically.
          </p>
        </div>

        <a
          href={
            data.club.cricHeroesUrl ||
            'https://cricheroes.com/team-profile/4220352/tsgn-titans/members'
          }
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E52534] hover:bg-[#f43645] text-white text-xs font-bold transition-colors"
        >
          <span>Open CricHeroes</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Sub-mode Toggle */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => {
            setMode('stats');
            setSyncMessage('');
          }}
          className={`h-10 rounded-xl font-mono text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
            mode === 'stats'
              ? 'bg-[#F4C430] text-[#111113] border-[#F4C430]'
              : 'bg-white/[0.04] text-white/75 border-white/10 hover:border-white/25'
          }`}
        >
          <ClipboardPaste className="w-3.5 h-3.5" />
          <span>BULK PLAYER STATS (CSV / PASTE)</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('match');
            setSyncMessage('');
          }}
          className={`h-10 rounded-xl font-mono text-xs font-bold flex items-center justify-center gap-1.5 border transition-colors cursor-pointer ${
            mode === 'match'
              ? 'bg-[#F4C430] text-[#111113] border-[#F4C430]'
              : 'bg-white/[0.04] text-white/75 border-white/10 hover:border-white/25'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" />
          <span>LOG POST-MATCH SCORECARD</span>
        </button>
      </div>

      {syncMessage && (
        <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/40 px-4 py-2.5 flex items-center gap-2 text-xs font-mono font-bold text-emerald-300">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {mode === 'stats' ? (
        <div className="space-y-3.5">
          {/* Upload CSV + Template + Replace/Add Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-white/10 hover:bg-[#F4C430] hover:text-[#111113] text-xs font-bold cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload CSV</span>
                <input
                  type="file"
                  accept=".csv,.tsv,.txt"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>

              <button
                type="button"
                onClick={handleDownloadTemplate}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-xl bg-white/[0.06] hover:bg-white/12 border border-white/12 text-xs font-bold cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#F4C430]" />
                <span>CSV Template</span>
              </button>
            </div>

            <div className="inline-flex rounded-xl bg-white/[0.05] p-0.5 border border-white/10 text-[11px] font-mono">
              <button
                type="button"
                onClick={() => setMergeMode('replace')}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                  mergeMode === 'replace'
                    ? 'bg-[#F4C430] text-[#111113]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                Replace Season
              </button>
              <button
                type="button"
                onClick={() => setMergeMode('add')}
                className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                  mergeMode === 'add'
                    ? 'bg-[#E52534] text-white'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                + Add Match
              </button>
            </div>
          </div>

          <textarea
            rows={5}
            value={rawTable}
            onChange={(e) => {
              setRawTable(e.target.value);
              setSyncMessage('');
            }}
            placeholder={
              'Paste CSV or copied table from CricHeroes:\nPlayer,Matches,Runs,Highest,SR,6s,Wickets,Economy,Catches,MVP\nSagar Rajguru,2,115,69,212.5,11,0,0,3,13.4\nBharat Bandaru,5,18,8,72.0,1,9,4.35,2,18.9'
            }
            className="w-full p-3 rounded-xl bg-[#0D0E12] border border-white/15 font-mono text-xs text-[#F7F3E8] placeholder:text-white/35 focus:outline-none focus:border-[#F4C430]"
          />

          {/* Live Match Preview */}
          {parsedRows.length > 0 && (
            <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-emerald-400 font-bold">
                  ✓ {matchedRows.length} matched Titan{matchedRows.length === 1 ? '' : 's'}
                </span>
                {unmatchedRows.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>
                      {unmatchedRows.length} unmatched ({unmatchedRows.map((u) => u.rawName).join(', ')})
                    </span>
                  </span>
                )}
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1.5">
                {matchedRows.map((row) => (
                  <div
                    key={row.matchedPlayer!.id}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#111218] text-xs font-mono"
                  >
                    <span className="font-bold text-[#F7F3E8]">
                      #{row.matchedPlayer!.jerseyNumber} {row.matchedPlayer!.name}
                    </span>
                    <span className="text-[#F4C430]">
                      {Object.entries(row.patch)
                        .map(([k, v]) => `${k}: ${v}`)
                        .join(' · ')}
                    </span>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={matchedRows.length === 0}
                onClick={handleApplyStatsSync}
                className="w-full h-10 rounded-full bg-[#F4C430] hover:bg-[#ffd34d] text-[#111113] font-extrabold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>
                  SYNC {matchedRows.length} TITAN{matchedRows.length === 1 ? '' : 'S'} TO LIVE WEBSITE
                </span>
              </button>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleLogPostMatch} className="space-y-3">
          <div className="grid sm:grid-cols-2 gap-3">
            <input
              required
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
              placeholder="Opponent Club Name *"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
            <input
              value={tournament}
              onChange={(e) => setTournament(e.target.value)}
              placeholder="Tournament (e.g. Ruchi Masters T20)"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
            <input
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              placeholder="Date (e.g. Sun, 14 Jun 2026)"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
            <select
              value={result}
              onChange={(e) => setResult(e.target.value as 'W' | 'L' | 'NR')}
              className="h-10 px-3 rounded-xl bg-[#12182d] border border-white/15 text-sm"
            >
              <option value="W">Titans Won (W)</option>
              <option value="L">Lost (L)</option>
              <option value="NR">No Result / Washout (NR)</option>
            </select>
            <input
              value={titansScore}
              onChange={(e) => setTitansScore(e.target.value)}
              placeholder="Titans Score (e.g. 158/6 (20.0))"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
            <input
              value={oppScore}
              onChange={(e) => setOppScore(e.target.value)}
              placeholder="Opponent Score (e.g. 139/9 (20.0))"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
            <input
              value={margin}
              onChange={(e) => setMargin(e.target.value)}
              placeholder="Result Margin (e.g. Won by 19 runs)"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
            <input
              value={starPerformer}
              onChange={(e) => setStarPerformer(e.target.value)}
              placeholder="Player of the Match (e.g. Sharath 4/5)"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
            />
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <input
              value={scorecardUrl}
              onChange={(e) => setScorecardUrl(e.target.value)}
              placeholder="CricHeroes Scorecard URL"
              className="sm:col-span-2 h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-mono"
            />
            <input
              value={nrrInput}
              onChange={(e) => setNrrInput(e.target.value)}
              placeholder="Updated NRR (e.g. +0.42)"
              className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-xs font-mono"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                const n = Number(nrrInput);
                if (Number.isFinite(n)) {
                  updateClubInfo({
                    seasonRecord: { ...data.club.seasonRecord, nrr: n },
                  });
                  setSyncMessage(`Updated Season NRR to ${n} live!`);
                }
              }}
              className="text-xs font-mono text-white/65 hover:text-[#F4C430] cursor-pointer"
            >
              Update NRR only
            </button>
            <button
              type="submit"
              className="px-6 h-10 rounded-full bg-[#F4C430] hover:bg-[#ffd34d] text-[#111113] text-xs font-extrabold cursor-pointer"
            >
              Publish Match &amp; Update Season Record
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
