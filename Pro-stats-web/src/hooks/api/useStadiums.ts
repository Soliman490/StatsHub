import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Stadium, CreateStadiumDTO } from '../../types/stadium.types';

const STADIUMS_QUERY_KEY = ['stadiums'];

export function useStadiums() {
  return useQuery({
    queryKey: STADIUMS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Stadium[]>('/stadiums');
      return data;
    },
  });
}

export function useCreateStadium() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateStadiumDTO) => {
      const { data } = await apiClient.post<Stadium>('/stadiums', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STADIUMS_QUERY_KEY });
    },
  });
}

export interface UpdateStadiumPayload {
  id: string;
  data: Partial<CreateStadiumDTO>;
}

export function useUpdateStadium() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateStadiumPayload) => {
      const { data: response } = await apiClient.put<Stadium>(`/stadiums/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STADIUMS_QUERY_KEY });
    },
  });
}

export function useDeleteStadium() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/stadiums/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STADIUMS_QUERY_KEY });
    },
  });
}