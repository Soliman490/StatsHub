import type { Team } from './team.types';

export interface Player {
  _id: string;
  name: string;
  birthDate: string;
  nationalityId: string | any;
  preferredFoot: 'Left' | 'Right' | 'Both';
  primaryPosition: string;
  secondaryPositions: string[];
  height?: number;
  weight?: number;
  primaryTeamId?: Team | string | null;
  nationalTeamId?: Team | string | null;
  imageUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePlayerPayload {
  name: string;
  birthDate: string;
  nationalityId: string;
  preferredFoot: 'Left' | 'Right' | 'Both';
  primaryPosition: string;
  primaryTeamId?: string;
  nationalTeamId?: string;
  height?: number;
}

// ─── NEW: Advanced Stats Types ───

export interface HeatmapData {
  grid: number[][];
  gridSize: number;
  maxIntensity: number;
  totalTouches: number;
}

export interface PassNetworkNode {
  playerId: string;
  passes: number;
  centrality: number;
}

export interface PassNetworkEdge {
  source: string;
  target: string;
  passes: number;
  successRate: number;
  xA: number;
}

export interface PassNetwork {
  nodes: PassNetworkNode[];
  edges: PassNetworkEdge[];
  totalPasses: number;
  uniqueConnections: number;
}

export interface MomentumInterval {
  startMinute: number;
  endMinute: number;
  homePossession: number;
  awayPossession: number;
  homeTerritory: number;
  awayTerritory: number;
  homeShots: number;
  awayShots: number;
  dominance: number;
}

export interface PlayerAdvancedStats {
  teamId: string;
  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;
  xG: number;
  xA: number;
  passes: number;
  passesCompleted: number;
  passAccuracy: number;
  keyPasses: number;
  duelsWon: number;
  duelsTotal: number;
  tackles: number;
  interceptions: number;
  yellowCards: number;
  redCards: number;
  saves: number;
  minutesPlayed: number;
  rating: number;
  heatmap: HeatmapData;
  eventCount: number;
}

export interface TeamMatchStats {
  xG: number;
  xA: number;
  shots: number;
  shotsOnTarget: number;
  passes: number;
  passAccuracy: number;
  duelsWon: number;
  tackles: number;
  interceptions: number;
  yellowCards: number;
  redCards: number;
}

export interface MatchStats {
  homeScore: number;
  awayScore: number;
  totalEvents: number;
  home: TeamMatchStats;
  away: TeamMatchStats;
}

export interface PlayerAdvancedStatsResponse {
  status: 'ready' | 'processing' | 'error';
  message?: string;
  matchId?: string;
  processingStatus?: string;
  data?: PlayerAdvancedStats;
}