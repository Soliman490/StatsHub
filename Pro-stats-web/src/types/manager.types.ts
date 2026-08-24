import type { Team } from './team.types';
import type { Country } from './country.types';

export interface Manager {
  _id: string;
  name: string;
  nationalityId?: Country | string | null;
  birthDate?: string;
  currentTeamId?: Team | string | null;
  winRate?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateManagerPayload {
  name: string;
  nationalityId?: string;
  birthDate?: string;
  currentTeamId?: string;
  winRate?: number;
}