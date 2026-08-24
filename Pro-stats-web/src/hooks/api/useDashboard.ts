import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { PopulatedMatch } from '../../types/match.types';

interface DashboardStats {
  totalMatches: number;
  activeTournaments: number;
  analyzedPlayers: number;
  recentMatches: PopulatedMatch[];
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard', 'stats'],
    queryFn: async () => {
      const { data } = await apiClient.get<DashboardStats>('/dashboard/stats');
      return data;
    },
  });
}