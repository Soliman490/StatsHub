import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { PopulatedMatch, CreateMatchDTO } from '../../types/match.types';

const MATCHES_QUERY_KEY = ['matches'];

export function useMatches(competitionId?: string, seasonId?: string, matchday?: string) {
  return useQuery({
    queryKey: [...MATCHES_QUERY_KEY, competitionId, seasonId, matchday],
    queryFn: async () => {
      const { data } = await apiClient.get<PopulatedMatch[]>('/matches', {
        params: { competitionId, seasonId, matchday },
      });
      return data;
    },
    enabled: !!competitionId && !!seasonId,
  });
}

export function useCreateMatch() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateMatchDTO) => {
      const { data } = await apiClient.post<PopulatedMatch>('/matches', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
    },
  });
} // 👈 القوس ده كان ناقص عندك

export interface UpdateMatchPayload {
  id: string;
  data: Partial<CreateMatchDTO>;
}

export function useUpdateMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: UpdateMatchPayload) => {
      const { data: response } = await apiClient.patch<PopulatedMatch>(`/matches/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
    },
  });
}

export function useDeleteMatch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { data } = await apiClient.delete(`/matches/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MATCHES_QUERY_KEY });
    },
  });
}
  export function useMatch(id?: string) {
  return useQuery({
    queryKey: [...MATCHES_QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<PopulatedMatch>(`/matches/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useMatchesByTeam(teamId?: string) {
  return useQuery({
    queryKey: [...MATCHES_QUERY_KEY, 'team', teamId],
    queryFn: async () => {
      const { data } = await apiClient.get<PopulatedMatch[]>('/matches', {
        params: { teamId },
      });
      return data;
    },
    enabled: !!teamId,
  });
}