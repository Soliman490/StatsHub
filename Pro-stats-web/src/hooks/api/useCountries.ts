import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';

export interface Country {
  _id: string;
  name: string;
  code: string;
}

export function useCountries() {
  return useQuery({
    queryKey: ['countries'],
    queryFn: async () => {
      const { data } = await apiClient.get<Country[]>('/countries');
      return data;
    },
  });
}