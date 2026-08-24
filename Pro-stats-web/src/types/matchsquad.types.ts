import type { Player } from './player.types';
import type { Team } from './team.types';

export interface SquadSelectionState {
  selected: boolean;
  isStarting: boolean;
  shirtNumber: string;
  position: string;
}

export type SquadSelectionMap = Record<string, SquadSelectionState>;

export interface BulkSquadEntryPayload {
  teamId: string;
  playerId: string;
  shirtNumber: number;
  position: string;
  isStarting: boolean;
}

export interface SaveMatchSquadsPayload {
  matchId: string;
  teamIds: string[];
  entries: BulkSquadEntryPayload[];
}

export interface PopulatedMatchSquadEntry {
  _id: string;
  matchId: string;
  teamId: Team;
  playerId: Player;
  shirtNumber: number;
  position: string;
  isStarting: boolean;
}