import { Box, Typography, Paper } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import NotesIcon from '@mui/icons-material/Notes';
import { formatEventDate } from '../../utils/date';

interface EventInfoProps {
  title: string;
  eventDate: string;
  description?: string | null;
}

export function EventInfo({ title, eventDate, description }: EventInfoProps) {
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h5" component="h2" sx={{ mb: 2 }}>
        {title}
      </Typography>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
        <CalendarMonthIcon color="primary" fontSize="small" />
        <Typography variant="body1">{formatEventDate(eventDate)}</Typography>
      </Box>

      {description && (
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
          <NotesIcon color="action" fontSize="small" sx={{ mt: 0.3 }} />
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </Box>
      )}
    </Paper>
  );
}
