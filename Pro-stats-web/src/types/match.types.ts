import type { Team } from './team.types';
import type { Stadium } from './stadium.types';
import type { Referee } from './referee.types';
import type { Season } from './season.types';
import type { MomentumPoint } from './event.types';

// ── Match-level score (used for score, xG display, etc.) ──
export interface MatchScore {
  home: number;
  away: number;
}

// ── Lineup metadata ──
export interface MatchLineup {
  formation?: string;
  managerId?: string;
}

// ── Per-team stats block inside match.home / match.away ──
export interface MatchTeamStats {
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

// ── Match-level aggregate stats produced by Python analytics ──
export interface MatchStats {
  homeScore: number;
  awayScore: number;
  totalEvents: number;
  home: MatchTeamStats;
  away: MatchTeamStats;
}

// ── Per-player stats block inside players[playerId] ──
export interface HeatmapData {
  grid: number[][];
  gridSize: number;
  maxIntensity: number;
  totalTouches: number;
}

export interface PlayerStats {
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

// ── Pass network structures ──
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

// ── ProcessedStats: exact shape written by Python analytics.py ──
export interface ProcessedStats {
  players: Record<string, PlayerStats>;
  match: MatchStats;
  momentum: MomentumPoint[];
  passNetworks: {
    home: PassNetwork;
    away: PassNetwork;
  };
  calculatedAt: string;
}

// ── Core Match document (from API) ──
export interface Match {
  _id: string;
  seasonId: string;
  competitionId: string;
  matchday?: number;
  date: string;
  stadiumId: string;
  homeTeamId: string;
  awayTeamId: string;
  refereeId?: string;
  status: 'scheduled' | 'in_progress' | 'completed';
  score: MatchScore;
  homeLineup?: MatchLineup;
  awayLineup?: MatchLineup;
  processedStats?: ProcessedStats | null;
  createdAt?: string;
  updatedAt?: string;
}

// ── Populated variant (after .populate() on the backend) ──
export interface PopulatedMatch extends Omit<Match, 'seasonId' | 'stadiumId' | 'homeTeamId' | 'awayTeamId' | 'refereeId'> {
  seasonId: Season;
  stadiumId: Stadium;
  homeTeamId: Team;
  awayTeamId: Team;
  refereeId?: Referee;
}

// ── DTO for creating a match ──
export type CreateMatchDTO = Omit<Match, '_id' | 'createdAt' | 'updatedAt'>;
