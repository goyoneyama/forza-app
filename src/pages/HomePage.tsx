import { Container, Box } from '@mui/material';
import { EventForm } from '../components/event/EventForm';

export function HomePage() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ py: 3 }}>
        <EventForm />
      </Box>
    </Container>
  );
}
