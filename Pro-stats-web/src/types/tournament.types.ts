import type { Country } from './country.types';

export interface Tournament {
  _id: string;
  name: string;
  countryId?: Country | string | null;
  type: 'League' | 'Cup' | 'Friendly';
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateTournamentDTO {
  name: string;
  type: 'League' | 'Cup' | 'Friendly';
  countryId?: string;
}