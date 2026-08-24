import type { Tournament } from './tournament.types';
import type { Team } from './team.types';

export interface Season {
  _id: string;
  competitionId: Tournament | string;
  label: string;
  startDate?: string;
  endDate?: string;
  teams?: Team[];        // ← NEW: populated when fetched via /seasons/:id
  createdAt?: string;
  updatedAt?: string;
}

export type CreateSeasonDTO = Omit<Season, '_id' | 'createdAt' | 'updatedAt' | 'teams'>;