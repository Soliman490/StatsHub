import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../services/apiClient';
import type { Referee, CreateRefereeDTO } from '../../types/referee.types';

const REFEREES_QUERY_KEY = ['referees'];

export function useReferees() {
  return useQuery({
    queryKey: REFEREES_QUERY_KEY,
    queryFn: async () => {
      const { data } = await apiClient.get<Referee[]>('/referees');
      return data;
    },
  });
}

export function useCreateReferee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateRefereeDTO) => {
      const { data } = await apiClient.post<Referee>('/referees', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REFEREES_QUERY_KEY });
    },
  });
}

export interface UpdateRefereePayload {
  id: string;
  data: Partial<CreateRefereeDTO>;
}

export function useUpdateReferee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, data }: UpdateRefereePayload) => {
      const { data: response } = await apiClient.put<Referee>(`/referees/${id}`, data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REFEREES_QUERY_KEY });
    },
  });
}

export function useDeleteReferee() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/referees/${id}`);
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: REFEREES_QUERY_KEY });
    },
  });
}