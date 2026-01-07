import { Chip } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HelpIcon from '@mui/icons-material/Help';
import { ParticipantStatus } from '../../types/database';

interface StatusBadgeProps {
  status: ParticipantStatus;
  size?: 'small' | 'medium';
}

const statusConfig = {
  attending: {
    label: '参加',
    color: 'success' as const,
    icon: <CheckCircleIcon />,
  },
  not_attending: {
    label: '不参加',
    color: 'error' as const,
    icon: <CancelIcon />,
  },
  pending: {
    label: '未定',
    color: 'default' as const,
    icon: <HelpIcon />,
  },
};

export function StatusBadge({ status, size = 'medium' }: StatusBadgeProps) {
  const config = statusConfig[status];

  return (
    <Chip
      icon={config.icon}
      label={config.label}
      color={config.color}
      size={size}
      sx={{ minWidth: 80 }}
    />
  );
}
