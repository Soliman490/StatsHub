import type { Team } from './team.types';
import type { Stadium } from './stadium.types';
import type { Referee } from './referee.types';
import type { Season } from './season.types';

export interface MatchScore {
  home: number;
  away: number;
}

export interface MatchLineup {
  formation?: string;
  managerId?: string;
}

export interface ProcessedStats {
  xG: MatchScore;
  xA: MatchScore;
  momentum: Array<{
    minute: number;
    home: number;
    away: number;
  }>;
  pressureIndex: MatchScore;
}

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

export interface PopulatedMatch extends Omit<Match, 'seasonId' | 'stadiumId' | 'homeTeamId' | 'awayTeamId' | 'refereeId'> {
  seasonId: Season;
  stadiumId: Stadium;
  homeTeamId: Team;
  awayTeamId: Team;
  refereeId?: Referee;
}

export type CreateMatchDTO = Omit<Match, '_id' | 'createdAt' | 'updatedAt'>;