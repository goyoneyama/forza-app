export type ParticipantStatus = 'attending' | 'not_attending' | 'pending';

export interface Event {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  admin_token: string;
  share_token: string;
  created_at: string;
  updated_at: string;
}

export interface Participant {
  id: string;
  event_id: string;
  name: string;
  status: ParticipantStatus;
  created_at: string;
  updated_at: string;
}

export interface EventPublic {
  id: string;
  title: string;
  description: string | null;
  event_date: string;
  share_token: string;
  created_at: string;
  participants: Participant[];
}

export interface EventAdmin extends EventPublic {
  admin_token: string;
}
