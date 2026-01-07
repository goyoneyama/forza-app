import dayjs from 'dayjs';
import 'dayjs/locale/ja';

dayjs.locale('ja');

export function formatEventDate(dateString: string): string {
  return dayjs(dateString).format('YYYY/MM/DD HH:mm');
}

export function formatDateForInput(dateString: string): string {
  return dayjs(dateString).format('YYYY-MM-DDTHH:mm');
}

export function isValidDate(dateString: string): boolean {
  return dayjs(dateString).isValid();
}
