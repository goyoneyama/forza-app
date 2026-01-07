import { useState, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpIcon from '@mui/icons-material/Help';
import { Participant, ParticipantStatus } from '../../types/database';

interface StatusDialogProps {
  open: boolean;
  participant: Participant | null;
  onClose: () => void;
  onSubmit: (status: ParticipantStatus) => void;
  isLoading?: boolean;
}

export function StatusDialog({
  open,
  participant,
  onClose,
  onSubmit,
  isLoading,
}: StatusDialogProps) {
  const [status, setStatus] = useState<ParticipantStatus>('pending');

  useEffect(() => {
    if (participant) {
      setStatus(participant.status);
    }
  }, [participant]);

  const handleSubmit = () => {
    onSubmit(status);
  };

  if (!participant) return null;

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle sx={{ textAlign: 'center' }}>
        {participant.name}さんの参加状況
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
          <ToggleButtonGroup
            value={status}
            exclusive
            onChange={(_, value) => value && setStatus(value)}
            aria-label="参加状況"
          >
            <ToggleButton
              value="attending"
              aria-label="参加"
              sx={{
                flexDirection: 'column',
                px: 3,
                py: 2,
                minWidth: 80,
                '&.Mui-selected': {
                  backgroundColor: 'success.light',
                  '&:hover': { backgroundColor: 'success.light' },
                },
              }}
            >
              <CheckCircleIcon sx={{ fontSize: 32 }} />
              <Typography variant="caption">参加</Typography>
            </ToggleButton>
            <ToggleButton
              value="not_attending"
              aria-label="不参加"
              sx={{
                flexDirection: 'column',
                px: 3,
                py: 2,
                minWidth: 80,
                '&.Mui-selected': {
                  backgroundColor: 'error.light',
                  '&:hover': { backgroundColor: 'error.light' },
                },
              }}
            >
              <CancelIcon sx={{ fontSize: 32 }} />
              <Typography variant="caption">不参加</Typography>
            </ToggleButton>
            <ToggleButton
              value="pending"
              aria-label="未定"
              sx={{
                flexDirection: 'column',
                px: 3,
                py: 2,
                minWidth: 80,
                '&.Mui-selected': {
                  backgroundColor: 'grey.300',
                  '&:hover': { backgroundColor: 'grey.300' },
                },
              }}
            >
              <HelpIcon sx={{ fontSize: 32 }} />
              <Typography variant="caption">未定</Typography>
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} disabled={isLoading} fullWidth variant="outlined">
          キャンセル
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={isLoading}
          fullWidth
        >
          {isLoading ? '送信中...' : '回答する'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
