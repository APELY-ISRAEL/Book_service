import { RefreshCw } from 'lucide-react-native';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { useCountdown } from '@/hooks/use-countdown';

const RESEND_DELAY_SECONDS = 60;

interface ResendCodeButtonProps {
  onResend: () => Promise<unknown>;
}

/** Disabled during the countdown, then calls `onResend` and restarts it. */
export function ResendCodeButton({ onResend }: ResendCodeButtonProps) {
  const { isDone, label, restart } = useCountdown(RESEND_DELAY_SECONDS);
  const [sending, setSending] = useState(false);

  const resend = async () => {
    setSending(true);
    try {
      await onResend();
      restart();
    } finally {
      setSending(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="medium"
      iconLeft={RefreshCw}
      title={isDone ? 'Renvoyer le code' : `Renvoyer le code dans ${label}`}
      disabled={!isDone}
      loading={sending}
      onPress={resend}
    />
  );
}
