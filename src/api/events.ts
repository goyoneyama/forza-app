import { supabase } from '../lib/supabase';
import { ParticipantStatus } from '../types/database';
import { generateToken } from '../utils/token';

export async function createEvent(data: {
  title: string;
  description?: string;
  eventDate: string;
  participantNames: string[];
}) {
  const adminToken = generateToken();
  const shareToken = generateToken();

  const { data: event, error: eventError } = await supabase
    .from('events')
    .insert({
      title: data.title,
      description: data.description || null,
      event_date: data.eventDate,
      admin_token: adminToken,
      share_token: shareToken,
    })
    .select()
    .single();

  if (eventError) throw eventError;

  if (data.participantNames.length > 0) {
    const participants = data.participantNames.map(name => ({
      event_id: event.id,
      name,
      status: 'pending' as ParticipantStatus,
    }));

    const { error: participantsError } = await supabase
      .from('participants')
      .insert(participants);

    if (participantsError) throw participantsError;
  }

  return event;
}

export async function getEventByShareToken(shareToken: string) {
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('id, title, description, event_date, share_token, created_at')
    .eq('share_token', shareToken)
    .single();

  if (eventError) throw eventError;

  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('*')
    .eq('event_id', event.id)
    .order('created_at', { ascending: true });

  if (participantsError) throw participantsError;

  return { ...event, participants };
}

export async function getEventByAdminToken(adminToken: string) {
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('*')
    .eq('admin_token', adminToken)
    .single();

  if (eventError) throw eventError;

  const { data: participants, error: participantsError } = await supabase
    .from('participants')
    .select('*')
    .eq('event_id', event.id)
    .order('created_at', { ascending: true });

  if (participantsError) throw participantsError;

  return { ...event, participants };
}

export async function updateEvent(
  adminToken: string,
  data: { title?: string; description?: string; eventDate?: string }
) {
  const { data: event, error } = await supabase
    .from('events')
    .update({
      ...(data.title && { title: data.title }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.eventDate && { event_date: data.eventDate }),
    })
    .eq('admin_token', adminToken)
    .select()
    .single();

  if (error) throw error;
  return event;
}

export async function deleteEvent(adminToken: string) {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('admin_token', adminToken);

  if (error) throw error;
}

export async function addParticipant(adminToken: string, name: string) {
  const { data: event, error: eventError } = await supabase
    .from('events')
    .select('id')
    .eq('admin_token', adminToken)
    .single();

  if (eventError) throw eventError;

  const { data: participant, error } = await supabase
    .from('participants')
    .insert({
      event_id: event.id,
      name,
      status: 'pending',
    })
    .select()
    .single();

  if (error) throw error;
  return participant;
}

export async function deleteParticipant(participantId: string) {
  const { error } = await supabase
    .from('participants')
    .delete()
    .eq('id', participantId);

  if (error) throw error;
}

export async function updateParticipantStatus(
  participantId: string,
  status: ParticipantStatus
) {
  const { data, error } = await supabase
    .from('participants')
    .update({ status })
    .eq('id', participantId)
    .select()
    .single();

  if (error) throw error;
  return data;
}
