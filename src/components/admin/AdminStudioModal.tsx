import React, { useState } from 'react';
import {
  X,
  KeyRound,
  ShieldCheck,
  Upload,
  Plus,
  LogOut,
  RotateCcw,
  Camera,
  Calendar,
  Trophy,
  Settings,
} from 'lucide-react';
import { useClub } from '../../context/ClubContext';
import { compressImageFile } from '../../utils/imageUtils';
import { MediaMoment } from '../../types/club';

interface AdminStudioModalProps {
  onOpenAddPlayer: () => void;
}

export const AdminStudioModal: React.FC<AdminStudioModalProps> = ({ onOpenAddPlayer }) => {
  const {
    data,
    isAdmin,
    isAdminModalOpen,
    closeAdminModal,
    loginAdmin,
    logoutAdmin,
    updateClubInfo,
    addMilestone,
    addMatch,
    addMoment,
    resetToDefaults,
  } = useClub();

  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');
  const [tab, setTab] = useState<'club' | 'journey' | 'match' | 'moment'>('club');

  // Journey Form
  const [jYear, setJYear] = useState('2027');
  const [jTitle, setJTitle] = useState('');
  const [jSubtitle, setJSubtitle] = useState('');
  const [jLocation, setJLocation] = useState('Frankfurt, Germany');
  const [jStory, setJStory] = useState('');
  const [jPhoto, setJPhoto] = useState('');

  // Match Form
  const [mStatus, setMStatus] = useState<'upcoming' | 'completed'>('completed');
  const [mDate, setMDate] = useState('');
  const [mTournament, setMTournament] = useState('Ruchi Masters T20');
  const [mOpponent, setMOpponent] = useState('');
  const [mVenue, setMVenue] = useState('Apex Oval Complex, Frankfurt');
  const [mResult, setMResult] = useState<'W' | 'L' | 'NR'>('W');
  const [mTitansScore, setMTitansScore] = useState('');
  const [mOppScore, setMOppScore] = useState('');
  const [mMargin, setMMargin] = useState('');
  const [mStar, setMStar] = useState('');

  // Moment Form
  const [momType, setMomType] = useState<'photo' | 'video'>('photo');
  const [momTitle, setMomTitle] = useState('');
  const [momCaption, setMomCaption] = useState('');
  const [momYear, setMomYear] = useState('2026');
  const [momCat, setMomCat] = useState<MediaMoment['category']>('Team Photos');
  const [momUrl, setMomUrl] = useState('');

  if (!isAdminModalOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginAdmin(pin)) {
      setPin('');
      setPinError('');
    } else {
      setPinError('Incorrect Captain PIN. Default PIN is 2026.');
    }
  };

  const handleUploadClubAsset = async (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'logoUrl' | 'heroBannerUrl'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await compressImageFile(
        file,
        field === 'logoUrl' ? 320 : 1400,
        field === 'logoUrl' ? 320 : 850,
        0.84
      );
      updateClubInfo({ [field]: url });
    } catch {
      alert('Failed to process image.');
    }
  };

  const handleAddJourney = (e: React.FormEvent) => {
    e.preventDefault();
    if (!jTitle.trim()) return;
    addMilestone({
      id: `j-${Date.now()}`,
      year: jYear || '2027',
      seasonTag: `CHAPTER · ${jYear}`,
      title: jTitle.trim(),
      subtitle: jSubtitle.trim() || 'Titans Club Milestone',
      location: jLocation.trim() || 'Frankfurt, Germany',
      story: jStory.trim(),
      highlights: ['Added via Titans Captain Studio'],
      keyHeroes: [],
      badge: jYear,
      photoUrl: jPhoto || '/art/titans-huddle.jpg',
    });
    setJTitle('');
    setJSubtitle('');
    setJStory('');
    setJPhoto('');
    alert('Journey chapter published!');
  };

  const handleAddMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mOpponent.trim()) return;
    addMatch({
      id: `m-${Date.now()}`,
      status: mStatus,
      date: mDate.trim() || 'Upcoming Fixture',
      tournament: mTournament.trim(),
      opponent: mOpponent.trim(),
      venue: mVenue.trim(),
      result: mStatus === 'completed' ? mResult : undefined,
      titansScore: mTitansScore.trim() || undefined,
      opponentScore: mOppScore.trim() || undefined,
      margin: mMargin.trim() || undefined,
      starPerformer: mStar.trim() || undefined,
      cricHeroesUrl: data.club.cricHeroesUrl,
    });
    setMOpponent('');
    setMTitansScore('');
    setMOppScore('');
    setMMargin('');
    setMStar('');
    alert('Match saved!');
  };

  const handleAddMoment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!momTitle.trim() || !momUrl.trim()) return;
    addMoment({
      id: `mom-${Date.now()}`,
      type: momType,
      title: momTitle.trim(),
      caption: momCaption.trim(),
      year: momYear,
      category: momCat,
      url: momUrl.trim(),
    });
    setMomTitle('');
    setMomCaption('');
    setMomUrl('');
    alert('Moment added to Vault!');
  };

  return (
    <div
      onClick={closeAdminModal}
      className="fixed inset-0 z-[115] bg-black/85 backdrop-blur-lg flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl bg-[#141416] border border-white/15 text-[#F7F3E8] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F4C430] text-[#111113] flex items-center justify-center">
              {isAdmin ? <ShieldCheck className="w-5 h-5" /> : <KeyRound className="w-5 h-5" />}
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#F4C430]">
                Cloudflare KV Live CMS
              </div>
              <h3 className="font-display text-2xl text-[#F7F3E8]">TITANS CAPTAIN STUDIO</h3>
            </div>
          </div>

          <button
            onClick={closeAdminModal}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-rose-500 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Auth Gate */}
        {!isAdmin ? (
          <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5">
            <p className="text-sm text-white/75">
              Enter the Titans Captain PIN to upload player portraits, club logo, team banner,
              new journey chapters, match results, and gallery moments live across all devices.
            </p>
            <div>
              <label className="block text-xs font-mono uppercase text-white/55 mb-2">
                Captain Passcode (Default: 2026)
              </label>
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter 4-digit PIN…"
                autoFocus
                className="w-full h-12 px-4 rounded-xl bg-white/[0.06] border border-white/15 text-lg font-mono tracking-[0.3em] text-white focus:outline-none focus:border-[#f5c542]"
              />
              {pinError && <p className="text-xs text-rose-400 mt-2">{pinError}</p>}
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-full bg-[#f5c542] hover:bg-[#ffd666] text-[#060913] font-extrabold text-sm cursor-pointer"
            >
              Unlock Captain Studio
            </button>
          </form>
        ) : (
          <div className="p-6 space-y-6">
            {/* Quick Action Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'club', label: 'Club & Brand', icon: Settings },
                  { id: 'journey', label: '+ Journey', icon: Calendar },
                  { id: 'match', label: '+ Match', icon: Trophy },
                  { id: 'moment', label: '+ Moment', icon: Camera },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setTab(t.id as typeof tab)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                        tab === t.id
                          ? 'bg-[#1d5bff] text-white'
                          : 'bg-white/[0.06] text-white/70 hover:bg-white/10'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => {
                  closeAdminModal();
                  onOpenAddPlayer();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f5c542] text-[#060913] text-xs font-extrabold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Player
              </button>
            </div>

            {/* Tab 1: Club Identity */}
            {tab === 'club' && (
              <div className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <label className="p-4 rounded-2xl bg-white/[0.04] border border-dashed border-white/20 hover:border-[#f5c542] flex items-center gap-3 cursor-pointer">
                    <Upload className="w-5 h-5 text-[#f5c542]" />
                    <div>
                      <div className="text-xs font-bold">Upload Club Crest Logo</div>
                      <div className="text-[11px] text-white/50">PNG or JPG (auto-resized)</div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadClubAsset(e, 'logoUrl')}
                    />
                  </label>

                  <label className="p-4 rounded-2xl bg-white/[0.04] border border-dashed border-white/20 hover:border-[#60a5fa] flex items-center gap-3 cursor-pointer">
                    <Upload className="w-5 h-5 text-[#60a5fa]" />
                    <div>
                      <div className="text-xs font-bold">Upload Team Hero Photo</div>
                      <div className="text-[11px] text-white/50">Full squad photo for hero bg</div>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleUploadClubAsset(e, 'heroBannerUrl')}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-white/55 mb-1">Club Slogan</label>
                  <input
                    value={data.club.slogan}
                    onChange={(e) => updateClubInfo({ slogan: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-white/55 mb-1">Hero Intro Paragraph</label>
                  <textarea
                    rows={2}
                    value={data.club.heroSubline}
                    onChange={(e) => updateClubInfo({ heroSubline: e.target.value })}
                    className="w-full p-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-white/55 mb-1">Instagram URL</label>
                    <input
                      value={data.club.instagramUrl}
                      onChange={(e) => updateClubInfo({ instagramUrl: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-white/55 mb-1">CricHeroes URL</label>
                    <input
                      value={data.club.cricHeroesUrl}
                      onChange={(e) => updateClubInfo({ cricHeroesUrl: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-white/55 mb-1">Contact Email</label>
                    <input
                      value={data.club.contactEmail}
                      onChange={(e) => updateClubInfo({ contactEmail: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-mono uppercase text-white/55 mb-1">Captain PIN</label>
                    <input
                      value={data.club.adminPin}
                      onChange={(e) => updateClubInfo({ adminPin: e.target.value })}
                      className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm font-mono"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Journey Chapter */}
            {tab === 'journey' && (
              <form onSubmit={handleAddJourney} className="space-y-3.5">
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    value={jYear}
                    onChange={(e) => setJYear(e.target.value)}
                    placeholder="Year (e.g. 2027)"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                  <input
                    required
                    value={jTitle}
                    onChange={(e) => setJTitle(e.target.value)}
                    placeholder="Chapter Title *"
                    className="sm:col-span-2 h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <input
                    value={jSubtitle}
                    onChange={(e) => setJSubtitle(e.target.value)}
                    placeholder="Subtitle"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                  <input
                    value={jLocation}
                    onChange={(e) => setJLocation(e.target.value)}
                    placeholder="Location"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  value={jStory}
                  onChange={(e) => setJStory(e.target.value)}
                  placeholder="Tell the story of this chapter…"
                  className="w-full p-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                />
                <label className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-white/[0.08] hover:bg-white/15 text-xs font-bold cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {jPhoto ? 'Chapter Photo Ready ✓' : 'Upload Chapter Photo'}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (f) setJPhoto(await compressImageFile(f, 1000, 700, 0.82));
                    }}
                  />
                </label>
                <div>
                  <button
                    type="submit"
                    className="px-6 h-10 rounded-full bg-[#f5c542] text-[#060913] text-xs font-extrabold cursor-pointer"
                  >
                    Publish Journey Chapter
                  </button>
                </div>
              </form>
            )}

            {/* Tab 3: Match */}
            {tab === 'match' && (
              <form onSubmit={handleAddMatch} className="space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-3">
                  <select
                    value={mStatus}
                    onChange={(e) => setMStatus(e.target.value as 'upcoming' | 'completed')}
                    className="h-10 px-3 rounded-xl bg-[#0d142c] border border-white/15 text-sm"
                  >
                    <option value="completed">Completed Result</option>
                    <option value="upcoming">Upcoming Fixture</option>
                  </select>
                  <input
                    value={mDate}
                    onChange={(e) => setMDate(e.target.value)}
                    placeholder="Date (e.g. Sun, May 10)"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                  <input
                    required
                    value={mOpponent}
                    onChange={(e) => setMOpponent(e.target.value)}
                    placeholder="Opponent Club *"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                  <input
                    value={mTournament}
                    onChange={(e) => setMTournament(e.target.value)}
                    placeholder="Tournament"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                  <input
                    value={mVenue}
                    onChange={(e) => setMVenue(e.target.value)}
                    placeholder="Venue"
                    className="sm:col-span-2 h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                </div>

                {mStatus === 'completed' && (
                  <div className="grid sm:grid-cols-3 gap-3">
                    <select
                      value={mResult}
                      onChange={(e) => setMResult(e.target.value as 'W' | 'L' | 'NR')}
                      className="h-10 px-3 rounded-xl bg-[#0d142c] border border-white/15 text-sm"
                    >
                      <option value="W">Titans Won</option>
                      <option value="L">Titans Lost</option>
                      <option value="NR">No Result</option>
                    </select>
                    <input
                      value={mTitansScore}
                      onChange={(e) => setMTitansScore(e.target.value)}
                      placeholder="Titans Score (e.g. 168/5)"
                      className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                    <input
                      value={mOppScore}
                      onChange={(e) => setMOppScore(e.target.value)}
                      placeholder="Opp Score (e.g. 152/9)"
                      className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                    <input
                      value={mMargin}
                      onChange={(e) => setMMargin(e.target.value)}
                      placeholder="Margin (e.g. Won by 16 runs)"
                      className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                    <input
                      value={mStar}
                      onChange={(e) => setMStar(e.target.value)}
                      placeholder="Star Performer"
                      className="sm:col-span-2 h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="px-6 h-10 rounded-full bg-[#f5c542] text-[#060913] text-xs font-extrabold cursor-pointer"
                >
                  Add to Matchday Center
                </button>
              </form>
            )}

            {/* Tab 4: Gallery Moment */}
            {tab === 'moment' && (
              <form onSubmit={handleAddMoment} className="space-y-3.5">
                <div className="grid sm:grid-cols-3 gap-3">
                  <select
                    value={momType}
                    onChange={(e) => setMomType(e.target.value as 'photo' | 'video')}
                    className="h-10 px-3 rounded-xl bg-[#0d142c] border border-white/15 text-sm"
                  >
                    <option value="photo">Photo</option>
                    <option value="video">YouTube Video</option>
                  </select>
                  <select
                    value={momCat}
                    onChange={(e) => setMomCat(e.target.value as MediaMoment['category'])}
                    className="h-10 px-3 rounded-xl bg-[#0d142c] border border-white/15 text-sm"
                  >
                    <option value="Team Photos">Team Photos</option>
                    <option value="Matchday">Matchday</option>
                    <option value="Celebrations">Celebrations</option>
                    <option value="Practice & Nets">Practice &amp; Nets</option>
                    <option value="Tournaments">Tournaments</option>
                    <option value="Off-Field">Off-Field</option>
                  </select>
                  <input
                    value={momYear}
                    onChange={(e) => setMomYear(e.target.value)}
                    placeholder="Year"
                    className="h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                </div>
                <input
                  required
                  value={momTitle}
                  onChange={(e) => setMomTitle(e.target.value)}
                  placeholder="Moment Title *"
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                />
                <input
                  value={momCaption}
                  onChange={(e) => setMomCaption(e.target.value)}
                  placeholder="Short Caption"
                  className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                />
                {momType === 'photo' ? (
                  <label className="inline-flex items-center gap-2 px-4 h-10 rounded-xl bg-white/[0.08] hover:bg-white/15 text-xs font-bold cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {momUrl ? 'Photo Ready ✓' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (f) setMomUrl(await compressImageFile(f, 1100, 800, 0.82));
                      }}
                    />
                  </label>
                ) : (
                  <input
                    required
                    value={momUrl}
                    onChange={(e) => setMomUrl(e.target.value)}
                    placeholder="Paste YouTube video or Shorts URL *"
                    className="w-full h-10 px-3 rounded-xl bg-white/[0.06] border border-white/15 text-sm"
                  />
                )}
                <div>
                  <button
                    type="submit"
                    className="px-6 h-10 rounded-full bg-[#f5c542] text-[#060913] text-xs font-extrabold cursor-pointer"
                  >
                    Post to Moments Vault
                  </button>
                </div>
              </form>
            )}

            {/* Studio Footer */}
            <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all club data back to initial seeded roster & timeline?')) {
                    resetToDefaults();
                  }
                }}
                className="inline-flex items-center gap-1.5 text-white/50 hover:text-rose-400 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Seed Data
              </button>

              <button
                type="button"
                onClick={() => {
                  logoutAdmin();
                  closeAdminModal();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-rose-500/80 text-white font-bold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
