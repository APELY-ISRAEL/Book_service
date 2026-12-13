import { router } from 'expo-router';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';

import { NotificationToast } from '@/components/notifications/notification-toast';
import { notificationService } from '@/services/notification.service';
import type { AppNotification } from '@/types/notification';

/** How often the app checks for new notifications while it is open. */
const POLL_INTERVAL_MS = 30_000;

interface NotificationsContextValue {
  unreadCount: number;
  /** Re-reads the unread counter, e.g. after marking notifications as read. */
  refresh: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextValue>({
  unreadCount: 0,
  refresh: async () => undefined,
});

/**
 * Follows the signed-in user's unread notifications (owner accepting a
 * booking, reminder…) and shows a banner when a new one arrives while the
 * app is open.
 */
export function NotificationsProvider({ children }: PropsWithChildren) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [toast, setToast] = useState<AppNotification | null>(null);
  /** Newest notification already seen: null until the first check. */
  const lastSeenId = useRef<string | null | undefined>(undefined);

  const refresh = useCallback(async () => {
    try {
      const [{ count }, latest] = await Promise.all([
        notificationService.unreadCount(),
        notificationService.list({ limit: 1 }),
      ]);
      setUnreadCount(count);
      const newest = latest.data[0] ?? null;
      // Not on the first check: only what arrives while the app is open.
      if (lastSeenId.current !== undefined && newest && newest.id !== lastSeenId.current && !newest.isRead) {
        setToast(newest);
      }
      lastSeenId.current = newest?.id ?? null;
    } catch {
      // Offline or session over: the next check retries.
    }
  }, []);

  useEffect(() => {
    // First check right after mount, then every 30 s while the app is in the foreground.
    const first = setTimeout(refresh, 0);
    let timer = setInterval(refresh, POLL_INTERVAL_MS);
    const subscription = AppState.addEventListener('change', (state) => {
      clearInterval(timer);
      if (state === 'active') {
        refresh();
        timer = setInterval(refresh, POLL_INTERVAL_MS);
      }
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      subscription.remove();
    };
  }, [refresh]);

  const value = useMemo(() => ({ unreadCount, refresh }), [unreadCount, refresh]);

  return (
    <NotificationsContext.Provider value={value}>
      {children}
      <NotificationToast
        notification={toast}
        onPress={() => {
          setToast(null);
          router.navigate('/settings/notifications');
        }}
        onDismiss={() => setToast(null)}
      />
    </NotificationsContext.Provider>
  );
}

export const useNotifications = () => useContext(NotificationsContext);
