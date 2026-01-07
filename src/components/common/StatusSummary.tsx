import { Box, Typography, Paper } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpIcon from '@mui/icons-material/Help';
import { Participant } from '../../types/database';

interface StatusSummaryProps {
  participants: Participant[];
}

export function StatusSummary({ participants }: StatusSummaryProps) {
  const counts = {
    attending: participants.filter(p => p.status === 'attending').length,
    not_attending: participants.filter(p => p.status === 'not_attending').length,
    pending: participants.filter(p => p.status === 'pending').length,
  };

  return (
    <Paper sx={{ p: 2 }}>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        回答状況
      </Typography>
      <Box sx={{ display: 'flex', gap: 3, flexWrap: 'wrap' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CheckCircleIcon color="success" fontSize="small" />
          <Typography variant="body2">参加: {counts.attending}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <CancelIcon color="error" fontSize="small" />
          <Typography variant="body2">不参加: {counts.not_attending}</Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <HelpIcon color="disabled" fontSize="small" />
          <Typography variant="body2">未定: {counts.pending}</Typography>
        </Box>
      </Box>
    </Paper>
  );
}
