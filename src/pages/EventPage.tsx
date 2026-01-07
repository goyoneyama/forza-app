import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Box, Typography, Alert } from '@mui/material';
import { useEventByShareToken, useUpdateParticipantStatus } from '../hooks/useEvent';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusSummary } from '../components/common/StatusSummary';
import { EventInfo } from '../components/event/EventInfo';
import { ParticipantList } from '../components/participant/ParticipantList';
import { StatusDialog } from '../components/participant/StatusDialog';
import { Participant, ParticipantStatus } from '../types/database';

export function EventPage() {
  const { shareToken } = useParams<{ shareToken: string }>();
  const { data: event, isLoading, error } = useEventByShareToken(shareToken || '');
  const updateStatus = useUpdateParticipantStatus();

  const [selectedParticipant, setSelectedParticipant] = useState<Participant | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleParticipantClick = (participant: Participant) => {
    setSelectedParticipant(participant);
    setDialogOpen(true);
  };

  const handleStatusSubmit = async (status: ParticipantStatus) => {
    if (!selectedParticipant) return;

    try {
      await updateStatus.mutateAsync({
        participantId: selectedParticipant.id,
        status,
      });
      setDialogOpen(false);
      setSelectedParticipant(null);
    } catch (error) {
      console.error('Failed to update status:', error);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error || !event) {
    return (
      <Container maxWidth="sm">
        <Box sx={{ py: 3 }}>
          <Alert severity="error">
            イベントが見つかりませんでした。URLを確認してください。
          </Alert>
        </Box>
      </Container>
    );
  }

  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 3 }}>
        <EventInfo
          title={event.title}
          eventDate={event.event_date}
          description={event.description}
        />

        {event.participants.length === 0 ? (
          <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>
            参加者がまだ登録されていません
          </Typography>
        ) : (
          <>
            <Box sx={{ mb: 3 }}>
              <ParticipantList
                participants={event.participants}
                onParticipantClick={handleParticipantClick}
              />
            </Box>

            <StatusSummary participants={event.participants} />
          </>
        )}

        <StatusDialog
          open={dialogOpen}
          participant={selectedParticipant}
          onClose={() => {
            setDialogOpen(false);
            setSelectedParticipant(null);
          }}
          onSubmit={handleStatusSubmit}
          isLoading={updateStatus.isPending}
        />
      </Box>
    </Container>
  );
}
