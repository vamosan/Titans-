import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { ClubProvider, useClub } from './context/ClubContext';
import { SidebarNavigation, NavSection } from './components/layout/SidebarNavigation';
import { TitansIntroStory, QuickIntent } from './components/hero/TitansIntroStory';
import { SquadArena } from './components/squad/SquadArena';
import { PlayerDossierModal } from './components/squad/PlayerDossierModal';
import { PlayingXIBuilderModal } from './components/squad/PlayingXIBuilderModal';
import { TeamJourneySection } from './components/journey/TeamJourneySection';
import { HonorRollAndStats } from './components/stats/HonorRollAndStats';
import { MatchdayHub } from './components/matchday/MatchdayHub';
import { MomentsVault } from './components/gallery/MomentsVault';
import { JoinAndFooter } from './components/community/JoinAndFooter';
import { AdminStudioModal } from './components/admin/AdminStudioModal';
import { PlayerEditorModal } from './components/admin/PlayerEditorModal';
import { FantasyComingSoonModal } from './components/fantasy/FantasyComingSoonModal';
import { MainSponsorBand } from './components/common/MainSponsorBand';
import { TitanPlayer } from './types/club';
import { trackEvent } from './utils/analytics';

const VALID_SECTIONS: NavSection[] = [
  'intro',
  'squad',
  'stats',
  'journey',
  'matchday',
  'gallery',
  'contact',
];

function parseHashToSection(hash: string): NavSection {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if (clean === 'join') return 'contact';
  if (clean === 'honor-roll' || clean === 'leaderboards') return 'stats';
  if (VALID_SECTIONS.includes(clean as NavSection)) {
    return clean as NavSection;
  }
  return 'intro';
}

const TitansExperience: React.FC = () => {
  const { data, isAdmin, updatePlayer, addPlayer, deletePlayer } = useClub();
  const [activeSection, setActiveSection] = useState<NavSection>(() =>
    parseHashToSection(window.location.hash)
  );
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [fantasyOpen, setFantasyOpen] = useState(false);
  const [xiBuilderOpen, setXiBuilderOpen] = useState(false);
  const [quickIntent, setQuickIntent] = useState<{ type: QuickIntent; seq: number } | null>(null);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    player: TitanPlayer | null;
  }>({ open: false, player: null });

  const trackedInitialView = useRef(false);

  // Track initial privacy-first pageview once per load
  useEffect(() => {
    if (trackedInitialView.current) return;
    trackedInitialView.current = true;
    trackEvent('pageview', activeSection);
  }, [activeSection]);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashToSection(window.location.hash);
      setActiveSection(next);
      trackEvent('section', next);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateSection = useCallback((section: NavSection) => {
    setActiveSection(section);
    trackEvent('section', section);
    if (window.location.hash !== `#${section}`) {
      window.history.pushState(null, '', `#${section}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenPlayer = useCallback((player: TitanPlayer) => {
    setSelectedPlayerId(player.id);
    trackEvent('player', player.id, player.name);
  }, []);

  const handleQuickAction = useCallback(
    (type: QuickIntent) => {
      setQuickIntent({ type, seq: Date.now() });
      navigateSection('contact');
    },
    [navigateSection]
  );

  const selectedPlayer =
    data.players.find((p) => p.id === selectedPlayerId) || null;

  const handleSelectPlayerByName = (name: string) => {
    const target = data.players.find(
      (p) => p.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (target) {
      handleOpenPlayer(target);
    }
  };

  const nextJerseyNumber =
    data.players.reduce((max, p) => Math.max(max, p.jerseyNumber), 0) + 1;

  return (
    <div className="min-h-screen chalk-grain text-[#F7F3E8] flex flex-col">
      {/* Persistent Championship Gold Left Sidebar (Desktop) + Top Live Ticker + Mobile Drawer */}
      <SidebarNavigation
        activeSection={activeSection}
        onSelectSection={navigateSection}
        onOpenFantasy={() => {
          trackEvent('fantasy', 'open_modal');
          setFantasyOpen(true);
        }}
      />

      {/* Main Content Column — Focused Single Curated Section View */}
      <main className="lg:pl-[272px] xl:pl-[292px] min-w-0 overflow-x-clip flex-1 flex flex-col justify-between">
        <div key={activeSection} className="flex-1">
          {activeSection === 'intro' && (
            <TitansIntroStory
              onSelectPlayer={handleOpenPlayer}
              onQuickAction={handleQuickAction}
              onNavigate={navigateSection}
              onOpenXIBuilder={() => setXiBuilderOpen(true)}
            />
          )}

          {activeSection === 'squad' && (
            <SquadArena
              onSelectPlayer={handleOpenPlayer}
              onAddNewPlayer={() => setEditorState({ open: true, player: null })}
              onOpenXIBuilder={() => setXiBuilderOpen(true)}
            />
          )}

          {activeSection === 'stats' && (
            <HonorRollAndStats
              onSelectPlayer={handleOpenPlayer}
              onSelectPlayerByName={handleSelectPlayerByName}
            />
          )}

          {activeSection === 'journey' && (
            <TeamJourneySection onSelectPlayerByName={handleSelectPlayerByName} />
          )}

          {activeSection === 'matchday' && <MatchdayHub />}

          {activeSection === 'gallery' && <MomentsVault />}

          {activeSection === 'contact' && <JoinAndFooter quickIntent={quickIntent} />}
        </div>

        {/* Official Main Sponsor Showcase at the Bottom of Every Page */}
        {activeSection !== 'contact' && <MainSponsorBand />}

        {/* Sleek Compact Club Footer Strip on every non-Contact view */}
        {activeSection !== 'contact' && (
          <footer className="px-5 sm:px-8 lg:px-12 py-7 border-t border-white/10 bg-[#101115]/90">
            <div className="max-w-[1060px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs font-mono text-[#9BA2AE]">
                <span className="font-display text-lg tracking-wider text-[#F4C430]">TITANS</span>
                <span>Frankfurt · Est. {data.club.establishedYear}</span>
                <span className="hidden sm:inline">·</span>
                <button
                  type="button"
                  onClick={() => navigateSection('squad')}
                  className="hover:text-[#F4C430] transition-colors cursor-pointer"
                >
                  Squad
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('stats')}
                  className="hover:text-[#F4C430] transition-colors cursor-pointer"
                >
                  Stats
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('matchday')}
                  className="hover:text-[#F4C430] transition-colors cursor-pointer"
                >
                  Matchday
                </button>
                <button
                  type="button"
                  onClick={() => navigateSection('gallery')}
                  className="hover:text-[#F4C430] transition-colors cursor-pointer"
                >
                  Gallery
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigateSection('contact')}
                className="fc-pill fc-pill-gold px-4 h-9 text-sm shrink-0"
              >
                <span>JOIN / CONTACT TITANS</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </footer>
        )}
      </main>

      {/* FC88-Style Full Player Dossier Modal */}
      <PlayerDossierModal
        player={selectedPlayer}
        allPlayers={data.players}
        isAdmin={isAdmin}
        onClose={() => setSelectedPlayerId(null)}
        onNavigate={handleOpenPlayer}
        onEdit={(p) => {
          setSelectedPlayerId(null);
          setEditorState({ open: true, player: p });
        }}
      />

      {/* Interactive Pick Your Playing XI Pitch Builder + Poster Exporter */}
      <PlayingXIBuilderModal
        isOpen={xiBuilderOpen}
        players={data.players}
        logoUrl={data.club.logoUrl || '/titans-logo.png'}
        onClose={() => setXiBuilderOpen(false)}
      />

      {/* Titans Fantasy League — Coming Soon Preview Modal */}
      <FantasyComingSoonModal
        isOpen={fantasyOpen}
        logoUrl={data.club.logoUrl}
        onClose={() => setFantasyOpen(false)}
      />

      {/* PIN-Protected Captain Studio (Includes Private Analytics Dashboard) */}
      <AdminStudioModal
        onOpenAddPlayer={() => setEditorState({ open: true, player: null })}
      />

      {/* Add / Edit Individual Titan Modal */}
      <PlayerEditorModal
        isOpen={editorState.open}
        initialPlayer={editorState.player}
        nextJerseyNumber={nextJerseyNumber}
        onClose={() => setEditorState({ open: false, player: null })}
        onSave={(saved, isNew) => {
          if (isNew) addPlayer(saved);
          else updatePlayer(saved);
        }}
        onDelete={deletePlayer}
      />
    </div>
  );
};

export default function App() {
  return (
    <ClubProvider>
      <TitansExperience />
    </ClubProvider>
  );
}
