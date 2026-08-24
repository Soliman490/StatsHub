import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Tournament, CreateTournamentDTO } from '../../types/tournament.types';

const TOURNAMENTS_QUERY_KEY = ['tournaments'];

export function useTournaments() {
  return useQuery({
    queryKey: TOURNAMENTS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Tournament[]>('/competitions');
      return data;
    },
  });
}

export function useCreateTournament() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTournamentDTO) => {
      const { data } = await apiClient.post<Tournament>('/competitions', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TOURNAMENTS_QUERY_KEY });
    },
  });
}

export interface UpdateTournamentPayload {
  id: string;
  data: Partial<CreateTournamentDTO>;
}

export function useUpdateTournament() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateTournamentPayload) => {
      const { data: response } = await apiClient.put<Tournament>(`/competitions/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TOURNAMENTS_QUERY_KEY });
    },
  });
}

export function useDeleteTournament() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/competitions/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TOURNAMENTS_QUERY_KEY });
    },
  });
}

// ─── NEW: Single tournament fetch ───
export function useTournament(id?: string) {
  return useQuery({
    queryKey: [...TOURNAMENTS_QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Tournament>(`/competitions/${id}`);
      return data;
    },
    enabled: !!id,
  });
}