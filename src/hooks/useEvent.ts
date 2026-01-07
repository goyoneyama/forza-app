import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as eventApi from '../api/events';
import { ParticipantStatus } from '../types/database';

export function useEventByShareToken(shareToken: string) {
  return useQuery({
    queryKey: ['event', 'share', shareToken],
    queryFn: () => eventApi.getEventByShareToken(shareToken),
    enabled: !!shareToken,
  });
}

export function useEventByAdminToken(adminToken: string) {
  return useQuery({
    queryKey: ['event', 'admin', adminToken],
    queryFn: () => eventApi.getEventByAdminToken(adminToken),
    enabled: !!adminToken,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventApi.createEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      adminToken,
      data,
    }: {
      adminToken: string;
      data: { title?: string; description?: string; eventDate?: string };
    }) => eventApi.updateEvent(adminToken, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventApi.deleteEvent,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

export function useUpdateParticipantStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      participantId,
      status,
    }: {
      participantId: string;
      status: ParticipantStatus;
    }) => eventApi.updateParticipantStatus(participantId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

export function useAddParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ adminToken, name }: { adminToken: string; name: string }) =>
      eventApi.addParticipant(adminToken, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}

export function useDeleteParticipant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: eventApi.deleteParticipant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['event'] });
    },
  });
}
