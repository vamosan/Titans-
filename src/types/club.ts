export type PlayerRole =
  | 'batter'
  | 'fast_bowler'
  | 'spin_bowler'
  | 'pace_allrounder'
  | 'spin_allrounder'
  | 'wk_batter';

export interface PlayerSkills {
  batting: number;   // 1-99
  bowling: number;   // 1-99
  fielding: number;  // 1-99
  clutch: number;    // 1-99
}

export interface TitanPlayer {
  id: string;
  name: string;
  nickname: string;
  jerseyNumber: number;
  role: PlayerRole;
  battingStyle: string;
  bowlingStyle: string;
  isCaptain?: boolean;
  isViceCaptain?: boolean;
  isWicketKeeper?: boolean;
  joinedYear: number;
  photoUrl?: string;
  poseVideoUrl?: string; // Live broadcast head-up / arms-crossed motion pose clip
  photoPosY?: number; // 0-100 vertical focus
  idPassNumber: string;
  knownFor: string;
  signatureShotOrBall: string;
  walkoutAnthem: string;
  teammateQuote: string;
  bio: string;
  funFact: string;
  badges: string[];
  skills: PlayerSkills;
  stats: {
    matches: number;
    runs: number;
    highestScore: number;
    strikeRate: number;
    fours: number;
    sixes: number;
    fifties: number;
    wickets: number;
    bestBowling: string;
    economy: number;
    catches: number;
    stumpings: number;
    runOuts: number;
    mvpPoints: number;
  };
}

export interface JourneyMilestone {
  id: string;
  year: string;
  seasonTag: string;
  title: string;
  subtitle: string;
  location: string;
  story: string;
  highlights: string[];
  keyHeroes: string[];
  badge: string;
  photoUrl: string;
  scoreline?: string;
}

export interface ClubMatch {
  id: string;
  status: 'upcoming' | 'completed';
  date: string;
  tournament: string;
  opponent: string;
  venue: string;
  result?: 'W' | 'L' | 'NR' | 'T';
  titansScore?: string;
  opponentScore?: string;
  margin?: string;
  starPerformer?: string;
  cricHeroesUrl?: string;
}

export interface ClubAward {
  id: string;
  category: string;
  season: string;
  winnerName: string;
  winnerJersey: number;
  statHighlight: string;
  accent: 'gold' | 'cobalt' | 'orange' | 'emerald' | 'violet';
  quote: string;
}

export type GalleryCategory =
  | 'Team Photos'
  | 'Matchday'
  | 'Celebrations'
  | 'Practice & Nets'
  | 'Tournaments'
  | 'Off-Field';

export interface MediaMoment {
  id: string;
  type: 'photo' | 'video';
  title: string;
  caption: string;
  year: string;
  category: GalleryCategory;
  url: string;
  thumbnailUrl?: string;
}

export interface ClubSponsor {
  id: string;
  name: string;
  tier: string;
  tagline: string;
  website?: string;
}

export interface ClubInfo {
  name: string;
  shortName: string;
  code: string;
  establishedYear: number;
  city: string;
  homeGround: string;
  slogan: string;
  heroHeadline: string;
  heroSubline: string;
  aboutStory: string;
  logoUrl?: string;
  heroBannerUrl: string;
  instagramUrl: string;
  youtubeUrl: string;
  cricHeroesUrl: string;
  ruchiMastersUrl: string;
  contactEmail: string;
  whatsappGroupNote: string;
  adminPin: string;
  seasonRecord: {
    seasonLabel: string;
    played: number;
    won: number;
    lost: number;
    noResult: number;
    runsScored: number;
    runsConceded: number;
    nrr: number;
    form: ('W' | 'L' | 'NR')[];
  };
}

export interface ClubData {
  club: ClubInfo;
  players: TitanPlayer[];
  journey: JourneyMilestone[];
  matches: ClubMatch[];
  awards: ClubAward[];
  moments: MediaMoment[];
  sponsors: ClubSponsor[];
  updatedAt: string;
}
