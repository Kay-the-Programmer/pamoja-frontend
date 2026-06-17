import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import {
  ActivityEntry,
  AdminStats,
  Contribution,
  Cycle,
  Dispute,
  GroupDetail,
  GroupSummary,
  IntegrityResult,
  Member,
  Notification,
  Payout,
  RoundDetail,
} from './types';

export const useGroups = () =>
  useQuery({
    queryKey: ['groups'],
    queryFn: async () => (await api.get<GroupSummary[]>('/groups')).data,
  });

export const useGroup = (id: string) =>
  useQuery({
    queryKey: ['group', id],
    queryFn: async () => (await api.get<GroupDetail>(`/groups/${id}`)).data,
    enabled: !!id,
  });

export const useMembers = (id: string) =>
  useQuery({
    queryKey: ['members', id],
    queryFn: async () => (await api.get<Member[]>(`/groups/${id}/members`)).data,
    enabled: !!id,
  });

export const useCurrentCycle = (id: string, refetchInterval?: number) =>
  useQuery({
    queryKey: ['cycle', id],
    queryFn: async () => (await api.get<Cycle | null>(`/groups/${id}/cycles/current`)).data,
    enabled: !!id,
    refetchInterval,
  });

export const useRound = (roundId: string) =>
  useQuery({
    queryKey: ['round', roundId],
    queryFn: async () => (await api.get<RoundDetail>(`/rounds/${roundId}`)).data,
    enabled: !!roundId,
  });

export const useContributions = (
  id: string,
  params: Record<string, string | undefined> = {},
  refetchInterval?: number
) =>
  useQuery({
    queryKey: ['contributions', id, params],
    queryFn: async () =>
      (await api.get<Contribution[]>(`/groups/${id}/contributions`, { params })).data,
    enabled: !!id,
    refetchInterval,
  });

export const useMyContributions = (groupId: string) =>
  useQuery({
    queryKey: ['my-contributions', groupId],
    queryFn: async () =>
      (await api.get<Contribution[]>('/users/me/contributions', { params: { groupId } })).data,
    enabled: !!groupId,
  });

export const usePayouts = (id: string) =>
  useQuery({
    queryKey: ['payouts', id],
    queryFn: async () => (await api.get<Payout[]>(`/groups/${id}/payouts`)).data,
    enabled: !!id,
  });

export const useDisputes = (id: string) =>
  useQuery({
    queryKey: ['disputes', id],
    queryFn: async () => (await api.get<Dispute[]>(`/groups/${id}/disputes`)).data,
    enabled: !!id,
  });

export const useAdminStats = (enabled: boolean) =>
  useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => (await api.get<AdminStats>('/admin/stats')).data,
    enabled,
    refetchInterval: 30000,
  });

export const useActivity = (id: string) =>
  useQuery({
    queryKey: ['activity', id],
    queryFn: async () => (await api.get<ActivityEntry[]>(`/groups/${id}/activity`)).data,
    enabled: !!id,
  });

export const useIntegrity = (id: string) =>
  useQuery({
    queryKey: ['integrity', id],
    queryFn: async () => (await api.get<IntegrityResult>(`/groups/${id}/integrity`)).data,
    enabled: !!id,
  });

export const useNotifications = () =>
  useQuery({
    queryKey: ['notifications'],
    queryFn: async () =>
      (await api.get<{ notifications: Notification[]; unread: number }>('/users/me/notifications')).data,
    refetchInterval: 30000,
  });

export const useInvalidate = () => {
  const qc = useQueryClient();
  return (keys: string[]) => keys.forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
};

export { useMutation };
