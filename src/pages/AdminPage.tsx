import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Alert,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import {
  useEventByAdminToken,
  useUpdateEvent,
  useDeleteEvent,
  useAddParticipant,
  useDeleteParticipant,
} from '../hooks/useEvent';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { StatusSummary } from '../components/common/StatusSummary';
import { EventInfo } from '../components/event/EventInfo';
import { EventEditDialog } from '../components/event/EventEditDialog';
import { ShareLinkCard } from '../components/event/ShareLinkCard';
import { AdminParticipantList } from '../components/participant/AdminParticipantList';

export function AdminPage() {
  const { adminToken } = useParams<{ adminToken: string }>();
  const navigate = useNavigate();
  const { data: event, isLoading, error } = useEventByAdminToken(adminToken || '');
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();
  const addParticipant = useAddParticipant();
  const deleteParticipant = useDeleteParticipant();

  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleEditSubmit = async (data: {
    title: string;
    description: string;
    eventDate: string;
  }) => {
    if (!adminToken) return;

    try {
      await updateEvent.mutateAsync({ adminToken, data });
      setEditDialogOpen(false);
    } catch (error) {
      console.error('Failed to update event:', error);
    }
  };

  const handleDeleteEvent = async () => {
    if (!adminToken) return;

    try {
      await deleteEvent.mutateAsync(adminToken);
      navigate('/');
    } catch (error) {
      console.error('Failed to delete event:', error);
    }
  };

  const handleAddParticipant = async (name: string) => {
    if (!adminToken) return;

    try {
      await addParticipant.mutateAsync({ adminToken, name });
    } catch (error) {
      console.error('Failed to add participant:', error);
    }
  };

  const handleDeleteParticipant = async (participantId: string) => {
    try {
      await deleteParticipant.mutateAsync(participantId);
    } catch (error) {
      console.error('Failed to delete participant:', error);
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
        <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
          イベント管理
        </Typography>

        <ShareLinkCard shareToken={event.share_token} />

        <Box sx={{ mb: 2, position: 'relative' }}>
          <EventInfo
            title={event.title}
            eventDate={event.event_date}
            description={event.description}
          />
          <Button
            variant="outlined"
            size="small"
            startIcon={<EditIcon />}
            onClick={() => setEditDialogOpen(true)}
            sx={{ position: 'absolute', top: 16, right: 16 }}
          >
            編集
          </Button>
        </Box>

        <Box sx={{ mb: 3 }}>
          <AdminParticipantList
            participants={event.participants}
            onAdd={handleAddParticipant}
            onDelete={handleDeleteParticipant}
            isAddLoading={addParticipant.isPending}
          />
        </Box>

        {event.participants.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <StatusSummary participants={event.participants} />
          </Box>
        )}

        <Button
          variant="outlined"
          color="error"
          fullWidth
          startIcon={<DeleteIcon />}
          onClick={() => setDeleteDialogOpen(true)}
        >
          イベントを削除
        </Button>

        <EventEditDialog
          open={editDialogOpen}
          onClose={() => setEditDialogOpen(false)}
          onSubmit={handleEditSubmit}
          isLoading={updateEvent.isPending}
          initialData={{
            title: event.title,
            description: event.description,
            event_date: event.event_date,
          }}
        />

        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>イベントを削除しますか？</DialogTitle>
          <DialogContent>
            <DialogContentText>
              この操作は取り消せません。イベントと全ての参加者情報が削除されます。
            </DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>キャンセル</Button>
            <Button
              onClick={handleDeleteEvent}
              color="error"
              disabled={deleteEvent.isPending}
            >
              {deleteEvent.isPending ? '削除中...' : '削除'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
}
