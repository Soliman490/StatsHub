import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Team, CreateTeamPayload } from '../../types/team.types';

const TEAMS_QUERY_KEY = ['teams'];
const COUNTRIES_QUERY_KEY = ['countries'];

export function useTeams() {
  return useQuery({
    queryKey: TEAMS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Team[]>('/teams');
      return data;
    },
  });
}

export function useCreateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateTeamPayload) => {
      const { data } = await apiClient.post<Team>('/teams', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_QUERY_KEY });
    },
  });
}

export interface UpdateTeamPayload {
  id: string;
  data: Partial<CreateTeamPayload>;
}

export function useUpdateTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateTeamPayload) => {
      const { data: response } = await apiClient.put<Team>(`/teams/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_QUERY_KEY });
    },
  });
}

export function useDeleteTeam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/teams/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: TEAMS_QUERY_KEY });
    },
  });
}

export function useTeam(id?: string) {
  return useQuery({
    queryKey: [...TEAMS_QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Team>(`/teams/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCountries() {
  return useQuery({
    queryKey: COUNTRIES_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<{ _id: string; name: string }[]>('/countries');
      return data;
    },
  });
}