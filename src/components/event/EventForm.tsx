import { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  TextField,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import { useCreateEvent } from '../../hooks/useEvent';
import { useNavigate } from 'react-router-dom';

export function EventForm() {
  const navigate = useNavigate();
  const createEvent = useCreateEvent();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [participantNames, setParticipantNames] = useState<string[]>([]);
  const [newParticipant, setNewParticipant] = useState('');

  const handleAddParticipant = () => {
    if (newParticipant.trim()) {
      setParticipantNames([...participantNames, newParticipant.trim()]);
      setNewParticipant('');
    }
  };

  const handleRemoveParticipant = (index: number) => {
    setParticipantNames(participantNames.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const event = await createEvent.mutateAsync({
        title,
        description: description || undefined,
        eventDate,
        participantNames,
      });
      navigate(`/admin/${event.admin_token}`);
    } catch (error) {
      console.error('Failed to create event:', error);
    }
  };

  const isValid = title.trim() && eventDate && participantNames.length > 0;

  return (
    <Card>
      <CardContent>
        <Typography variant="h5" component="h2" sx={{ mb: 3 }}>
          イベント作成
        </Typography>

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            label="イベント名"
            value={title}
            onChange={e => setTitle(e.target.value)}
            fullWidth
            required
            sx={{ mb: 2 }}
            inputProps={{ maxLength: 100 }}
          />

          <TextField
            label="詳細（任意）"
            value={description}
            onChange={e => setDescription(e.target.value)}
            fullWidth
            multiline
            rows={3}
            sx={{ mb: 2 }}
          />

          <TextField
            label="開催日時"
            type="datetime-local"
            value={eventDate}
            onChange={e => setEventDate(e.target.value)}
            fullWidth
            required
            sx={{ mb: 3 }}
            InputLabelProps={{ shrink: true }}
          />

          <Typography variant="subtitle1" sx={{ mb: 1 }}>
            参加者
          </Typography>

          {participantNames.length > 0 && (
            <List dense sx={{ mb: 1 }}>
              {participantNames.map((name, index) => (
                <ListItem key={index} sx={{ bgcolor: 'grey.100', borderRadius: 1, mb: 0.5 }}>
                  <ListItemText primary={name} />
                  <ListItemSecondaryAction>
                    <IconButton
                      edge="end"
                      aria-label="delete"
                      onClick={() => handleRemoveParticipant(index)}
                      size="small"
                    >
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          )}

          <Box sx={{ display: 'flex', gap: 1, mb: 3 }}>
            <TextField
              placeholder="名前を入力..."
              value={newParticipant}
              onChange={e => setNewParticipant(e.target.value)}
              size="small"
              fullWidth
              inputProps={{ maxLength: 50 }}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddParticipant();
                }
              }}
            />
            <Button
              variant="outlined"
              onClick={handleAddParticipant}
              disabled={!newParticipant.trim()}
              startIcon={<AddIcon />}
            >
              追加
            </Button>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={!isValid || createEvent.isPending}
          >
            {createEvent.isPending ? '作成中...' : 'イベントを作成'}
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}
