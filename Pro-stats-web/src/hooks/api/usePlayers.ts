import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Player, CreatePlayerPayload, PlayerAdvancedStatsResponse } from '../../types/player.types';

const PLAYERS_QUERY_KEY = ['players'];

export function usePlayers(teamId?: string) {
  return useQuery({
    queryKey: [...PLAYERS_QUERY_KEY, teamId],
    queryFn: async () => {
      const { data } = await apiClient.get<Player[]>('/players', {
        params: { teamId },
      });
      return data;
    },
  });
}

// ─── NEW: Single player fetch ───
export function usePlayer(id?: string) {
  return useQuery({
    queryKey: [...PLAYERS_QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await apiClient.get<Player>(`/players/${id}`);
      return data;
    },
    enabled: !!id,
  });
}

// ─── NEW: Player advanced stats with smart polling ───
export function usePlayerAdvancedStats(playerId?: string) {
  return useQuery({
    queryKey: [...PLAYERS_QUERY_KEY, 'stats', playerId],
    queryFn: async () => {
      const { data } = await apiClient.get<PlayerAdvancedStatsResponse>(
        `/players/${playerId}/advanced-stats`
      );
      return data;
    },
    enabled: !!playerId,
    // Poll every 30 seconds while processing
    refetchInterval: (query) => {
      return query.state.data?.status === 'processing' ? 30000 : false;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry if stats are still processing (expected state)
      if (error?.response?.data?.status === 'processing') return false;
      return failureCount < 3;
    },
  });
}

export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: CreatePlayerPayload) => {
      const { data } = await apiClient.post<Player>('/players', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYERS_QUERY_KEY });
    },
  });
}

export interface UpdatePlayerPayload {
  id: string;
  data: Partial<CreatePlayerPayload>;
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }: UpdatePlayerPayload) => {
      const { data: response } = await apiClient.put<Player>(`/players/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYERS_QUERY_KEY });
    },
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/players/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PLAYERS_QUERY_KEY });
    },
  });
}

export function usePlayersByTeam(teamId?: string, teamType?: 'club' | 'national') {
  return useQuery({
    queryKey: ['players', 'team', teamId, teamType],
    queryFn: async () => {
      const { data } = await apiClient.get<Player[]>(`/players/team/${teamId}`, {
        params: teamType ? { teamType } : undefined,
      });
      return data;
    },
    enabled: !!teamId,
  });
}