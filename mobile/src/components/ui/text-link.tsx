import { Link, type Href } from 'expo-router';

import type { TextVariant } from '@/constants/typography';

import { AppText } from './app-text';

interface TextLinkProps {
  href: Href;
  children: string;
  variant?: TextVariant;
  /** Replace the current screen instead of pushing a new one. */
  replace?: boolean;
}

export function TextLink({ href, children, variant = 'bodyStrong', replace }: TextLinkProps) {
  return (
    <Link href={href} replace={replace} asChild>
      <AppText variant={variant} color="link" accessibilityRole="link" suppressHighlighting>
        {children}
      </AppText>
    </Link>
  );
}
