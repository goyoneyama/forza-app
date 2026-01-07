import { AppBar, Toolbar, Typography } from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';

export function Header() {
  return (
    <AppBar position="static" elevation={0}>
      <Toolbar>
        <CalendarMonthIcon sx={{ mr: 1 }} />
        <Typography variant="h6" component="h1">
          予定管理アプリ
        </Typography>
      </Toolbar>
    </AppBar>
  );
}
