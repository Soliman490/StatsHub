export interface Stadium {
  _id: string;
  name: string;
  city?: string;
  countryId?: {
    _id: string;
    name: string;
    code: string;
  };
  capacity?: number;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateStadiumDTO = Omit<Stadium, '_id' | 'createdAt' | 'updatedAt' | 'countryId'> & {
  countryId?: string;
};