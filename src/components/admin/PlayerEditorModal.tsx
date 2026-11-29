import React, { useState, useEffect } from 'react';
import { X, Upload, Trash2, Save } from 'lucide-react';
import { TitanPlayer, PlayerRole } from '../../types/club';
import { compressImageFile } from '../../utils/imageUtils';

interface PlayerEditorModalProps {
  isOpen: boolean;
  initialPlayer: TitanPlayer | null;
  nextJerseyNumber: number;
  onClose: () => void;
  onSave: (player: TitanPlayer, isNew: boolean) => void;
  onDelete?: (playerId: string) => void;
}

const createBlankPlayer = (jerseyNumber: number): TitanPlayer => ({
  id: `tt-${Date.now()}`,
  name: '',
  nickname: 'Titan',
  jerseyNumber,
  role: 'batter',
  battingStyle: 'Right-hand Bat',
  bowlingStyle: 'Right-arm Medium',
  isCaptain: false,
  isViceCaptain: false,
  isWicketKeeper: false,
  joinedYear: new Date().getFullYear(),
  photoPosY: 22,
  idPassNumber: `TT-2026-${String(jerseyNumber).padStart(2, '0')}`,
  knownFor: 'Fearless matchday competitor',
  signatureShotOrBall: 'Clean lofted drive',
  walkoutAnthem: 'Remember the Name — Fort Minor',
  teammateQuote: '“Always brings energy to the Titans huddle.”',
  bio: 'Proud squad member of Titans Cricket Club in Frankfurt.',
  funFact: 'Never misses a weekend net session.',
  badges: ['Titans Squad'],
  skills: { batting: 75, bowling: 70, fielding: 78, clutch: 80 },
  stats: {
    matches: 0,
    runs: 0,
    highestScore: 0,
    strikeRate: 0,
    fours: 0,
    sixes: 0,
    fifties: 0,
    wickets: 0,
    bestBowling: '0/0',
    economy: 0,
    catches: 0,
    stumpings: 0,
    runOuts: 0,
    mvpPoints: 0,
  },
});

export const PlayerEditorModal: React.FC<PlayerEditorModalProps> = ({
  isOpen,
  initialPlayer,
  nextJerseyNumber,
  onClose,
  onSave,
  onDelete,
}) => {
  const isNew = !initialPlayer;
  const [form, setForm] = useState<TitanPlayer>(() =>
    initialPlayer ? { ...initialPlayer } : createBlankPlayer(nextJerseyNumber)
  );
  const [badgesText, setBadgesText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const base = initialPlayer ? { ...initialPlayer } : createBlankPlayer(nextJerseyNumber);
    setForm(base);
    setBadgesText(base.badges.join(', '));
  }, [isOpen, initialPlayer, nextJerseyNumber]);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file, 540, 680, 0.84);
      setForm((prev) => ({ ...prev, photoUrl: dataUrl }));
    } catch {
      alert('Failed to process portrait photo.');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const badges = badgesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    onSave({ ...form, name: form.name.trim(), badges: badges.length ? badges : ['Titans Squad'] }, isNew);
    onClose();
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-lg flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#141416] border border-white/15 text-[#F7F3E8] shadow-2xl"
      >
        <div className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 bg-[#141416]/95 backdrop-blur-md border-b border-white/10">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#F4C430]">
              Captain Studio · Player Profile
            </div>
            <h3 className="font-display text-3xl text-[#F7F3E8]">
              {isNew ? 'ADD NEW TITAN' : `EDIT ${form.name.toUpperCase()}`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Portrait & Identity */}
          <div className="grid sm:grid-cols-12 gap-5 items-start">
            <div className="sm:col-span-4 space-y-2.5">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-white/[0.04] border border-white/15 flex items-center justify-center">
                {form.photoUrl ? (
                  <img
                    src={form.photoUrl}
                    alt={form.name}
                    style={{ objectPosition: `50% ${form.photoPosY ?? 22}%` }}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-mono text-white/40 px-4 text-center">
                    No photo uploaded (Jersey Avatar active)
                  </span>
                )}
              </div>

              <label className="w-full h-10 rounded-xl bg-[#1d5bff] hover:bg-[#3570ff] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                Upload Portrait
                <input type="file" accept="image/*" className="hidden" onChange={handlePhotoUpload} />
              </label>

              {form.photoUrl && (
                <div>
                  <label className="block text-[10px] font-mono text-white/55 mb-1">
                    Vertical Focus ({form.photoPosY ?? 22}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={form.photoPosY ?? 22}
                    onChange={(e) => setForm({ ...form, photoPosY: Number(e.target.value) })}
                    className="w-full accent-[#f5c542]"
                  />
                </div>
              )}
            </div>

            <div className="sm:col-span-8 grid sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Nickname</label>
                <input
                  value={form.nickname}
                  onChange={(e) => setForm({ ...form, nickname: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Jersey #</label>
                <input
                  type="number"
                  value={form.jerseyNumber}
                  onChange={(e) => setForm({ ...form, jerseyNumber: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as PlayerRole })}
                  className="w-full h-10 px-3 rounded-xl bg-[#0d142c] border border-white/15 text-sm text-white"
                >
                  <option value="batter">Batter</option>
                  <option value="fast_bowler">Fast Bowler</option>
                  <option value="spin_bowler">Spin Bowler</option>
                  <option value="pace_allrounder">Pace All-Rounder</option>
                  <option value="spin_allrounder">Spin All-Rounder</option>
                  <option value="wk_batter">WK-Batter</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Joined Year</label>
                <input
                  type="number"
                  value={form.joinedYear}
                  onChange={(e) => setForm({ ...form, joinedYear: Number(e.target.value) })}
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1 text-xs">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isCaptain)}
                    onChange={(e) => setForm({ ...form, isCaptain: e.target.checked })}
                  />
                  Club Captain
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isViceCaptain)}
                    onChange={(e) => setForm({ ...form, isViceCaptain: e.target.checked })}
                  />
                  Vice-Captain
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(form.isWicketKeeper)}
                    onChange={(e) => setForm({ ...form, isWicketKeeper: e.target.checked })}
                  />
                  Wicket-Keeper
                </label>
              </div>
            </div>
          </div>

          {/* Personality & Dossier Copy */}
          <div className="grid sm:grid-cols-2 gap-3.5 pt-4 border-t border-white/10">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Known For (Card Tagline)</label>
              <input
                value={form.knownFor}
                onChange={(e) => setForm({ ...form, knownFor: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Signature Shot / Ball</label>
              <input
                value={form.signatureShotOrBall}
                onChange={(e) => setForm({ ...form, signatureShotOrBall: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Walkout Anthem</label>
              <input
                value={form.walkoutAnthem}
                onChange={(e) => setForm({ ...form, walkoutAnthem: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Teammate Quote</label>
              <input
                value={form.teammateQuote}
                onChange={(e) => setForm({ ...form, teammateQuote: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Full Bio</label>
              <textarea
                rows={2}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                className="w-full p-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Fun Fact</label>
              <input
                value={form.funFact}
                onChange={(e) => setForm({ ...form, funFact: e.target.value })}
                className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-mono uppercase text-white/60 mb-1">Badges (comma-separated)</label>
              <input
                value={badgesText}
                onChange={(e) => setBadgesText(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm text-white"
              />
            </div>
          </div>

          {/* 4-Axis Skill Sliders */}
          <div className="pt-4 border-t border-white/10">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#f5c542] mb-3">
              Skill Radar Attributes (1–99)
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {(['batting', 'bowling', 'fielding', 'clutch'] as const).map((k) => (
                <div key={k}>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="uppercase text-white/70">{k}</span>
                    <span className="font-bold text-[#f5c542]">{form.skills[k]}</span>
                  </div>
                  <input
                    type="range"
                    min={40}
                    max={99}
                    value={form.skills[k]}
                    onChange={(e) =>
                      setForm({ ...form, skills: { ...form.skills, [k]: Number(e.target.value) } })
                    }
                    className="w-full accent-[#1d5bff]"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Season Stats */}
          <div className="pt-4 border-t border-white/10">
            <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#60a5fa] mb-3">
              Season Statistics
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { key: 'matches', label: 'Matches' },
                { key: 'runs', label: 'Runs' },
                { key: 'highestScore', label: 'High Score' },
                { key: 'strikeRate', label: 'Strike Rate' },
                { key: 'sixes', label: 'Sixes' },
                { key: 'wickets', label: 'Wickets' },
                { key: 'economy', label: 'Economy' },
                { key: 'catches', label: 'Catches' },
                { key: 'runOuts', label: 'Run Outs' },
                { key: 'mvpPoints', label: 'MVP Pts' },
              ].map((s) => (
                <div key={s.key}>
                  <label className="block text-[10px] font-mono uppercase text-white/55 mb-1">
                    {s.label}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={form.stats[s.key as keyof typeof form.stats] as number}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        stats: { ...form.stats, [s.key]: Number(e.target.value) },
                      })
                    }
                    className="w-full h-9 px-2.5 rounded-lg bg-white/[0.06] border border-white/15 text-sm font-mono text-white"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
            {!isNew && onDelete ? (
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Remove ${form.name} from the Titans roster?`)) {
                    onDelete(form.id);
                    onClose();
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 h-10 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500 hover:text-white text-xs font-bold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Player
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-5 h-10 rounded-full bg-white/10 text-white text-xs font-bold hover:bg-white/20 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 h-10 rounded-full bg-[#f5c542] hover:bg-[#ffd666] text-[#060913] text-xs font-extrabold cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Save & Sync Live
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
