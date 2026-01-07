import { Card, CardActionArea, CardContent, Box, Typography } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import { StatusBadge } from '../common/StatusBadge';
import { Participant } from '../../types/database';

interface ParticipantCardProps {
  participant: Participant;
  onClick: () => void;
}

export function ParticipantCard({ participant, onClick }: ParticipantCardProps) {
  return (
    <Card sx={{ mb: 1 }}>
      <CardActionArea onClick={onClick} sx={{ minHeight: 64 }}>
        <CardContent>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <PersonIcon color="action" />
              <Typography variant="body1">{participant.name}</Typography>
            </Box>
            <StatusBadge status={participant.status} size="small" />
          </Box>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
