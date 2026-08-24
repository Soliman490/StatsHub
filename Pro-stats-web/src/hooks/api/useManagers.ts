import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Manager, CreateManagerPayload } from '../../types/manager.types';
import type { PopulatedMatch } from '../../types/match.types';

const MANAGERS_QUERY_KEY = ['managers'];

export interface ManagerWithStats extends Manager {
  totalMatches: number;
  wins: number;
  draws: number;
  losses: number;
  winRate: number;
}

export function useManagers() {
  return useQuery({
    queryKey: MANAGERS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Manager[]>('/managers');
      return data;
    },
  });
}

export function useManager(id?: string) {
  return useQuery({
    queryKey: [...MANAGERS_QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<ManagerWithStats>(`/managers/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

export function useManagerMatches(id?: string) {
  return useQuery({
    queryKey: [...MANAGERS_QUERY_KEY, 'matches', id],
    queryFn: async () => {
      const { data } = await apiClient.get<PopulatedMatch[]>(`/managers/${id}/matches`);
      return data;
    },
    enabled: !!id,
  });
}

export function useCreateManager() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreateManagerPayload) => {
      const { data } = await apiClient.post<Manager>('/managers', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANAGERS_QUERY_KEY });
    },
  });
}

export interface UpdateManagerPayload {
  id: string;
  data: Partial<CreateManagerPayload>;
}

export function useUpdateManager() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: UpdateManagerPayload) => {
      const { data: response } = await apiClient.put<Manager>(`/managers/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANAGERS_QUERY_KEY });
    },
  });
}

export function useDeleteManager() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/managers/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: MANAGERS_QUERY_KEY });
    },
  });
}

export function useManagerByTeam(teamId?: string) {
  return useQuery({
    queryKey: [...MANAGERS_QUERY_KEY, 'team', teamId],
    queryFn: async () => {
      const { data } = await apiClient.get<Manager[]>('/managers', {
        params: { teamId },
      });
      return data[0] ?? null;
    },
    enabled: !!teamId,
  });
}