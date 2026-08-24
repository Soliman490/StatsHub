import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { PopulatedEvent, MatchStats } from '../../types/event.types';

export function useMatchEvents(matchId?: string) {
  return useQuery({
    queryKey: ['events', 'match', matchId],
    queryFn: async () => {
      const { data } = await apiClient.get<PopulatedEvent[]>(`/events/match/${matchId}`);
      return data;
    },
    enabled: !!matchId,
  });
}

export function useMatchStats(matchId?: string) {
  return useQuery({
    queryKey: ['matchStats', matchId],
    queryFn: async () => {
      const { data } = await apiClient.get<MatchStats>(`/events/match/${matchId}/stats`);
      return data;
    },
    enabled: !!matchId,
  });
}