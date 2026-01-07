import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Box,
} from '@mui/material';
import { formatDateForInput } from '../../utils/date';

interface EventEditDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; description: string; eventDate: string }) => void;
  isLoading?: boolean;
  initialData: {
    title: string;
    description: string | null;
    event_date: string;
  };
}

export function EventEditDialog({
  open,
  onClose,
  onSubmit,
  isLoading,
  initialData,
}: EventEditDialogProps) {
  const [title, setTitle] = useState(initialData.title);
  const [description, setDescription] = useState(initialData.description || '');
  const [eventDate, setEventDate] = useState(formatDateForInput(initialData.event_date));

  useEffect(() => {
    setTitle(initialData.title);
    setDescription(initialData.description || '');
    setEventDate(formatDateForInput(initialData.event_date));
  }, [initialData]);

  const handleSubmit = () => {
    onSubmit({ title, description, eventDate });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>イベント編集</DialogTitle>
      <DialogContent>
        <Box sx={{ pt: 1 }}>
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
            InputLabelProps={{ shrink: true }}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={isLoading}>
          キャンセル
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={!title.trim() || !eventDate || isLoading}
        >
          {isLoading ? '保存中...' : '保存'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
