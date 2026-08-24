import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { PopulatedMatchSquadEntry, SaveMatchSquadsPayload } from '../../types/matchsquad.types';

export function useMatchSquads(matchId?: string) {
  return useQuery({
    queryKey: ['matchsquads', matchId],
    queryFn: async () => {
      const { data } = await apiClient.get<PopulatedMatchSquadEntry[]>('/matchsquads', {
        params: { matchId },
      });
      return data;
    },
    enabled: !!matchId,
  });
}

export function useSaveMatchSquads() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: SaveMatchSquadsPayload) => {
      const { data } = await apiClient.post<PopulatedMatchSquadEntry[]>('/matchsquads/bulk', payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['matchsquads', variables.matchId] });
    },
  });
}