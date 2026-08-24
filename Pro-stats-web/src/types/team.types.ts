export interface Team {
  _id: string;
  name: string;
  shortName: string;
  type: 'club' | 'national';
  countryId: {
    _id: string;
    name: string;
    code?: string;
    flag?: string;
  }; 
  logoUrl: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeamPayload {
  name: string;
  shortName: string;
  type: 'club' | 'national';
  countryId: string; 
  logoUrl?: string;
}