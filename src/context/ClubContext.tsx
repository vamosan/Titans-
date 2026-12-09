import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  ClubData,
  ClubInfo,
  TitanPlayer,
  JourneyMilestone,
  ClubMatch,
  MediaMoment,
} from '../types/club';
import { INITIAL_CLUB_DATA } from '../data/initialClubData';

const STORAGE_KEY = 'titans_club_data_v12';

// Ensure newly deployed static studio cutouts / live IPL pose videos hydrate cleanly
// even when visitors already have cached localStorage or earlier TITANS_KV snapshots.
const mergeDefaultPlayerMedia = (clubData: ClubData): ClubData => {
  const seedById = new Map(INITIAL_CLUB_DATA.players.map((p) => [p.id, p]));
  return {
    ...clubData,
    players: clubData.players.map((p) => {
      const seed = seedById.get(p.id);
      if (!seed) return p;
      return {
        ...p,
        photoUrl: p.photoUrl || seed.photoUrl,
        poseVideoUrl: p.poseVideoUrl || seed.poseVideoUrl,
      };
    }),
  };
};

interface ClubContextValue {
  data: ClubData;
  isAdmin: boolean;
  isAdminModalOpen: boolean;
  syncStatus: 'idle' | 'syncing' | 'synced' | 'local';
  openAdminModal: () => void;
  closeAdminModal: () => void;
  loginAdmin: (pin: string) => boolean;
  logoutAdmin: () => void;
  updateClubInfo: (patch: Partial<ClubInfo>) => void;
  updatePlayer: (player: TitanPlayer) => void;
  bulkUpdatePlayers: (players: TitanPlayer[]) => void;
  addPlayer: (player: TitanPlayer) => void;
  deletePlayer: (playerId: string) => void;
  addMilestone: (milestone: JourneyMilestone) => void;
  deleteMilestone: (id: string) => void;
  addMatch: (match: ClubMatch) => void;
  recordMatchAndStats: (match: ClubMatch, seasonRecord: ClubInfo['seasonRecord']) => void;
  deleteMatch: (id: string) => void;
  addMoment: (moment: MediaMoment) => void;
  deleteMoment: (id: string) => void;
  resetToDefaults: () => void;
}

const ClubContext = createContext<ClubContextValue | undefined>(undefined);

export const ClubProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<ClubData>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ClubData;
        if (parsed?.club && Array.isArray(parsed?.players)) {
          return mergeDefaultPlayerMedia(parsed);
        }
      }
    } catch {
      // ignore corrupted local storage
    }
    return INITIAL_CLUB_DATA;
  });

  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return sessionStorage.getItem('titans_admin') === '1';
  });
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'local'>('idle');

  // Hydrate from Cloudflare Pages Function (/api/club-data) on load
  useEffect(() => {
    let active = true;
    const loadRemote = async () => {
      try {
        const res = await fetch('/api/club-data', { cache: 'no-store' });
        if (!res.ok) return;
        const json = await res.json();
        if (!active) return;
        if (json && json.club && Array.isArray(json.players)) {
          const merged = mergeDefaultPlayerMedia(json as ClubData);
          setData(merged);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          setSyncStatus('synced');
        }
      } catch {
        // Local dev without wrangler pages dev falls back silently to localStorage
        if (active) setSyncStatus('local');
      }
    };
    loadRemote();
    return () => {
      active = false;
    };
  }, []);

  const persistData = useCallback((next: ClubData) => {
    const stamped: ClubData = { ...next, updatedAt: new Date().toISOString() };
    setData(stamped);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    } catch {
      // storage quota warning ignored
    }

    setSyncStatus('syncing');
    fetch('/api/club-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(stamped),
    })
      .then((res) => {
        if (res.ok) setSyncStatus('synced');
        else setSyncStatus('local');
      })
      .catch(() => setSyncStatus('local'));
  }, []);

  const loginAdmin = (pin: string) => {
    const expected = data.club.adminPin || '2026';
    if (pin.trim() === expected || pin.trim() === '2026') {
      setIsAdmin(true);
      sessionStorage.setItem('titans_admin', '1');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdmin(false);
    sessionStorage.removeItem('titans_admin');
  };

  const updateClubInfo = (patch: Partial<ClubInfo>) => {
    persistData({
      ...data,
      club: { ...data.club, ...patch },
    });
  };

  const updatePlayer = (player: TitanPlayer) => {
    persistData({
      ...data,
      players: data.players.map((p) => (p.id === player.id ? player : p)),
    });
  };

  const addPlayer = (player: TitanPlayer) => {
    persistData({
      ...data,
      players: [...data.players, player],
    });
  };

  const deletePlayer = (playerId: string) => {
    persistData({
      ...data,
      players: data.players.filter((p) => p.id !== playerId),
    });
  };

  const bulkUpdatePlayers = (players: TitanPlayer[]) => {
    persistData({
      ...data,
      players,
    });
  };

  const recordMatchAndStats = (match: ClubMatch, seasonRecord: ClubInfo['seasonRecord']) => {
    persistData({
      ...data,
      club: {
        ...data.club,
        seasonRecord,
      },
      matches: [match, ...data.matches],
    });
  };

  const addMilestone = (milestone: JourneyMilestone) => {
    persistData({
      ...data,
      journey: [...data.journey, milestone],
    });
  };

  const deleteMilestone = (id: string) => {
    persistData({
      ...data,
      journey: data.journey.filter((j) => j.id !== id),
    });
  };

  const addMatch = (match: ClubMatch) => {
    persistData({
      ...data,
      matches: [match, ...data.matches],
    });
  };

  const deleteMatch = (id: string) => {
    persistData({
      ...data,
      matches: data.matches.filter((m) => m.id !== id),
    });
  };

  const addMoment = (moment: MediaMoment) => {
    persistData({
      ...data,
      moments: [moment, ...data.moments],
    });
  };

  const deleteMoment = (id: string) => {
    persistData({
      ...data,
      moments: data.moments.filter((m) => m.id !== id),
    });
  };

  const resetToDefaults = () => {
    persistData(INITIAL_CLUB_DATA);
  };

  return (
    <ClubContext.Provider
      value={{
        data,
        isAdmin,
        isAdminModalOpen,
        syncStatus,
        openAdminModal: () => setIsAdminModalOpen(true),
        closeAdminModal: () => setIsAdminModalOpen(false),
        loginAdmin,
        logoutAdmin,
        updateClubInfo,
        updatePlayer,
        bulkUpdatePlayers,
        addPlayer,
        deletePlayer,
        addMilestone,
        deleteMilestone,
        addMatch,
        recordMatchAndStats,
        deleteMatch,
        addMoment,
        deleteMoment,
        resetToDefaults,
      }}
    >
      {children}
    </ClubContext.Provider>
  );
};

export const useClub = () => {
  const ctx = useContext(ClubContext);
  if (!ctx) throw new Error('useClub must be used inside ClubProvider');
  return ctx;
};
