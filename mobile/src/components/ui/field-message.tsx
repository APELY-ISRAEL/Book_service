import { AppText } from './app-text';

interface FieldMessageProps {
  error?: string;
  hint?: string;
}

/** Error under a field, or its hint when there is no error. */
export function FieldMessage({ error, hint }: FieldMessageProps) {
  if (error) {
    return (
      <AppText variant="caption" color="error" accessibilityLiveRegion="polite">
        {error}
      </AppText>
    );
  }
  if (hint) {
    return (
      <AppText variant="caption" color="textMuted">
        {hint}
      </AppText>
    );
  }
  return null;
}
