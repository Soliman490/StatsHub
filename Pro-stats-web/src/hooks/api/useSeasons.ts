import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Season, CreateSeasonDTO } from '../../types/season.types';

const SEASONS_QUERY_KEY = ['seasons'];

export function useSeasons(competitionId?: string) {
  return useQuery({
    queryKey: [...SEASONS_QUERY_KEY, competitionId],
    queryFn: async () => {
      const { data } = await apiClient.get<Season[]>('/seasons', {
        params: { competitionId },
      });
      return data;
    },
    enabled: !!competitionId,
  });
}

export function useCreateSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateSeasonDTO) => {
      const { data } = await apiClient.post<Season>('/seasons', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SEASONS_QUERY_KEY });
    },
  });
}

// ─── NEW: Single season with populated teams ───
export function useSeason(id?: string) {
  return useQuery({
    queryKey: [...SEASONS_QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Season>(`/seasons/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

// ─── NEW: Assign a team to a season ───
export function useAddTeamToSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ seasonId, teamId }: { seasonId: string; teamId: string }) => {
      const { data } = await apiClient.post<Season>(`/seasons/${seasonId}/teams`, { teamId });
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SEASONS_QUERY_KEY, 'detail', variables.seasonId] });
    },
  });
}

// ─── NEW: Remove a team from a season ───
export function useRemoveTeamFromSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ seasonId, teamId }: { seasonId: string; teamId: string }) => {
      const { data } = await apiClient.delete<Season>(`/seasons/${seasonId}/teams/${teamId}`);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [...SEASONS_QUERY_KEY, 'detail', variables.seasonId] });
    },
  });
}