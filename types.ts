
export enum MatchStatus {
  LIVE = 'مباشر',
  UPCOMING = 'قادمة',
  FINISHED = 'انتهت',
  HALF_TIME = 'بين الشوطين'
}

export interface MatchEvent {
  minute: number;
  type: 'goal' | 'yellow_card' | 'red_card' | 'substitution' | 'var';
  player: string;
  team: 'home' | 'away';
  description?: string;
}

export interface MatchStats {
  possession: [number, number];
  shots: [number, number];
  shotsOnTarget: [number, number];
  corners: [number, number];
  fouls: [number, number];
}

export interface Match {
  id: string;
  homeTeam: string;
  homeLogo: string;
  awayTeam: string;
  awayLogo: string;
  homeScore: number;
  awayScore: number;
  time: string;
  date: string; // ISO format or descriptive
  status: MatchStatus;
  league: string;
  minute?: number;
  events?: MatchEvent[];
  stats?: MatchStats;
}

export interface FavoriteItem {
  id: string;
  name: string;
  logo: string;
  type: 'team' | 'player' | 'league';
}

// Added NewsArticle interface to fix import error in NewsCard.tsx
export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  image: string;
  category: string;
  time: string;
}

export type AppTab = 'home' | 'news' | 'favorites' | 'settings';
