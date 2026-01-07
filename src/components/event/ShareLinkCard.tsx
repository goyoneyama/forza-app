import { useState } from 'react';
import { Paper, Typography, Box, TextField, Button, Snackbar } from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

interface ShareLinkCardProps {
  shareToken: string;
}

export function ShareLinkCard({ shareToken }: ShareLinkCardProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/event/${shareToken}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  return (
    <>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle1" sx={{ mb: 1 }}>
          共有リンク
        </Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <TextField
            value={shareUrl}
            fullWidth
            size="small"
            InputProps={{ readOnly: true }}
          />
          <Button variant="outlined" onClick={handleCopy} startIcon={<ContentCopyIcon />}>
            コピー
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={copied}
        autoHideDuration={2000}
        onClose={() => setCopied(false)}
        message="リンクをコピーしました"
      />
    </>
  );
}
