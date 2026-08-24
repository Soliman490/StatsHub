import type { Country } from '../hooks/api/useCountries';

export interface Referee {
  _id: string;
  name: string;
  nationalityId?: Country;
  isActive: boolean;
}

export interface CreateRefereeDTO {
  name: string;
  nationalityId?: string;
}