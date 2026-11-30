import React, { useState } from 'react';
import { ClubProvider, useClub } from './context/ClubContext';
import { SidebarNavigation } from './components/layout/SidebarNavigation';
import { TitansIntroStory, QuickIntent } from './components/hero/TitansIntroStory';
import { SquadArena } from './components/squad/SquadArena';
import { PlayerDossierModal } from './components/squad/PlayerDossierModal';
import { TeamJourneySection } from './components/journey/TeamJourneySection';
import { HonorRollAndStats } from './components/stats/HonorRollAndStats';
import { MatchdayHub } from './components/matchday/MatchdayHub';
import { MomentsVault } from './components/gallery/MomentsVault';
import { JoinAndFooter } from './components/community/JoinAndFooter';
import { AdminStudioModal } from './components/admin/AdminStudioModal';
import { PlayerEditorModal } from './components/admin/PlayerEditorModal';
import { FantasyComingSoonModal } from './components/fantasy/FantasyComingSoonModal';
import { TitanPlayer } from './types/club';

const TitansExperience: React.FC = () => {
  const { data, isAdmin, updatePlayer, addPlayer, deletePlayer } = useClub();
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);
  const [fantasyOpen, setFantasyOpen] = useState(false);
  const [quickIntent, setQuickIntent] = useState<{ type: QuickIntent; seq: number } | null>(null);
  const [editorState, setEditorState] = useState<{
    open: boolean;
    player: TitanPlayer | null;
  }>({ open: false, player: null });

  const selectedPlayer =
    data.players.find((p) => p.id === selectedPlayerId) || null;

  const handleSelectPlayerByName = (name: string) => {
    const target = data.players.find(
      (p) => p.name.toLowerCase() === name.trim().toLowerCase()
    );
    if (target) {
      setSelectedPlayerId(target.id);
    }
  };

  const nextJerseyNumber =
    data.players.reduce((max, p) => Math.max(max, p.jerseyNumber), 0) + 1;

  return (
    <div className="min-h-screen chalk-grain text-[#F7F3E8]">
      {/* Persistent Championship Gold Left Sidebar (Desktop) + Top Live Ticker + Mobile Drawer */}
      <SidebarNavigation onOpenFantasy={() => setFantasyOpen(true)} />

      {/* Main Content Column shifted right on desktop to clear the fixed rail */}
      <main className="lg:pl-[272px] xl:pl-[292px] min-w-0 overflow-x-clip">
        <TitansIntroStory
          onSelectPlayer={(p) => setSelectedPlayerId(p.id)}
          onQuickAction={(type) => setQuickIntent({ type, seq: Date.now() })}
        />

        <SquadArena
          onSelectPlayer={(p) => setSelectedPlayerId(p.id)}
          onAddNewPlayer={() => setEditorState({ open: true, player: null })}
        />

        <TeamJourneySection onSelectPlayerByName={handleSelectPlayerByName} />

        <HonorRollAndStats
          onSelectPlayer={(p) => setSelectedPlayerId(p.id)}
          onSelectPlayerByName={handleSelectPlayerByName}
        />

        <MatchdayHub />

        <MomentsVault />

        <JoinAndFooter quickIntent={quickIntent} />
      </main>

      {/* FC88-Style Full Player Dossier Modal */}
      <PlayerDossierModal
        player={selectedPlayer}
        allPlayers={data.players}
        isAdmin={isAdmin}
        onClose={() => setSelectedPlayerId(null)}
        onNavigate={(p) => setSelectedPlayerId(p.id)}
        onEdit={(p) => {
          setSelectedPlayerId(null);
          setEditorState({ open: true, player: p });
        }}
      />

      {/* Titans Fantasy League — Coming Soon Preview Modal */}
      <FantasyComingSoonModal
        isOpen={fantasyOpen}
        logoUrl={data.club.logoUrl}
        onClose={() => setFantasyOpen(false)}
      />

      {/* PIN-Protected Captain Studio */}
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
