import { Box, Typography } from '@mui/material';
import { ParticipantCard } from './ParticipantCard';
import { Participant } from '../../types/database';

interface ParticipantListProps {
  participants: Participant[];
  onParticipantClick: (participant: Participant) => void;
}

export function ParticipantList({ participants, onParticipantClick }: ParticipantListProps) {
  return (
    <Box>
      <Typography variant="subtitle2" sx={{ mb: 1 }}>
        あなたの名前を選択してください
      </Typography>
      {participants.map(participant => (
        <ParticipantCard
          key={participant.id}
          participant={participant}
          onClick={() => onParticipantClick(participant)}
        />
      ))}
    </Box>
  );
}
