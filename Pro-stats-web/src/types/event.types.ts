import type { Team } from './team.types';
import type { Player } from './player.types';

export interface EventLocation {
  x: number;
  y: number;
}

export interface Event {
  _id: string;
  matchId: string;
  teamId?: string;
  playerId?: string;
  eventType: string;
  success: boolean | null;
  half: 1 | 2;
  minute: number;
  second: number;
  videoTime: number;
  sequence: number;
  location: EventLocation;
  normalizedLocation: EventLocation;
  chainId?: number | null;
  chainIndex?: number | null;
  relatedEventId?: string | null;
  attributes?: Record<string, any>;
}

export interface PopulatedEvent extends Omit<Event, 'teamId' | 'playerId'> {
  teamId?: Team;
  playerId?: Player;
}

export interface TeamStats {
  fouls: number;
  corners: number;
  offsides: number;
  yellowCards: number;
  redCards: number;
}

export interface MatchStats {
  homeTeam: TeamStats;
  awayTeam: TeamStats;
}

// ── Momentum interval: exact shape from Python analytics.py ──
export interface MomentumPoint {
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

export interface MatchEvent {
  id: string;
  type: string;
  playerName: string;
  teamId: string;
  minute: number;
  startX: number;
  startY: number;
  endX?: number;
  endY?: number;
  outcome: 'successful' | 'unsuccessful';
}
