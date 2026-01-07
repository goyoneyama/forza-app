import { useState } from 'react';
import { Box, TextField, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';

interface ParticipantInputProps {
  onAdd: (name: string) => void;
  isLoading?: boolean;
}

export function ParticipantInput({ onAdd, isLoading }: ParticipantInputProps) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    if (name.trim()) {
      onAdd(name.trim());
      setName('');
    }
  };

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <TextField
        placeholder="名前を入力..."
        value={name}
        onChange={e => setName(e.target.value)}
        size="small"
        fullWidth
        inputProps={{ maxLength: 50 }}
        disabled={isLoading}
        onKeyDown={e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            handleSubmit();
          }
        }}
      />
      <Button
        variant="outlined"
        onClick={handleSubmit}
        disabled={!name.trim() || isLoading}
        startIcon={<AddIcon />}
      >
        追加
      </Button>
    </Box>
  );
}
