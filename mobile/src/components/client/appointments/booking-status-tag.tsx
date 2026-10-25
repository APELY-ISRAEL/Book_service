import { CircleCheck, CircleX, Clock, History, type LucideIcon } from 'lucide-react-native';

import { Tag, type TagTone } from '@/components/ui/tag';
import type { BookingStatus } from '@/types/booking';

const STATUS: Record<BookingStatus, { label: string; tone: TagTone; icon: LucideIcon }> = {
  PENDING: { label: 'En attente', tone: 'warning', icon: Clock },
  ACCEPTED: { label: 'Confirmé', tone: 'primary', icon: CircleCheck },
  REJECTED: { label: 'Refusé', tone: 'danger', icon: CircleX },
  CANCELLED: { label: 'Annulé', tone: 'danger', icon: CircleX },
  COMPLETED: { label: 'Terminé', tone: 'neutral', icon: History },
};

export function BookingStatusTag({ status }: { status: BookingStatus }) {
  const { label, tone, icon } = STATUS[status];
  return <Tag label={label} tone={tone} icon={icon} />;
}
