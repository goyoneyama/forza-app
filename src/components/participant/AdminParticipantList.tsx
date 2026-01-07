import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { StatusBadge } from '../common/StatusBadge';
import { ParticipantInput } from './ParticipantInput';
import { Participant } from '../../types/database';

interface AdminParticipantListProps {
  participants: Participant[];
  onAdd: (name: string) => void;
  onDelete: (participantId: string) => void;
  isAddLoading?: boolean;
  isDeleteLoading?: boolean;
}

export function AdminParticipantList({
  participants,
  onAdd,
  onDelete,
  isAddLoading,
}: AdminParticipantListProps) {
  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle1" sx={{ mb: 2 }}>
        参加者管理
      </Typography>

      <List dense>
        {participants.map(participant => (
          <ListItem key={participant.id} sx={{ bgcolor: 'grey.50', borderRadius: 1, mb: 0.5 }}>
            <ListItemText primary={participant.name} />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <StatusBadge status={participant.status} size="small" />
              <ListItemSecondaryAction>
                <IconButton
                  edge="end"
                  aria-label="delete"
                  onClick={() => onDelete(participant.id)}
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              </ListItemSecondaryAction>
            </Box>
          </ListItem>
        ))}
      </List>

      <Box sx={{ mt: 2 }}>
        <ParticipantInput onAdd={onAdd} isLoading={isAddLoading} />
      </Box>
    </Paper>
  );
}
