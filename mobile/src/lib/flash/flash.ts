/** Short success message shown on top of any screen (e.g. « Connexion réussie »). */
export interface FlashMessage {
  id: number;
  title: string;
  message?: string;
}

type Listener = (flash: FlashMessage | null) => void;

let current: FlashMessage | null = null;
const listeners = new Set<Listener>();

const emit = () => listeners.forEach((listener) => listener(current));

export function showSuccess(title: string, message?: string) {
  current = { id: Date.now(), title, message };
  emit();
}

export function hideFlash() {
  current = null;
  emit();
}

export function subscribeFlash(listener: Listener) {
  listeners.add(listener);
  listener(current);
  return () => {
    listeners.delete(listener);
  };
}
