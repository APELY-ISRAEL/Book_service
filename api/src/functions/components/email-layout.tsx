import type { ReactNode } from 'react';
import { Body, Button, Container, Head, Heading, Hr, Html, Preview, Section, Text } from '@react-email/components';

// ── Shared email layout ──
// Every template renders inside <EmailLayout>: same header, width and footer.
// Styles are inline objects: most mail clients ignore <style> tags.

export const BRAND = 'Sérénité RDV';

const colors = {
  background: '#f4f1ee',
  card: '#ffffff',
  text: '#2b2b2b',
  muted: '#7a7570',
  accent: '#8a6d5b',
};

const styles = {
  body: { backgroundColor: colors.background, fontFamily: 'Helvetica, Arial, sans-serif', margin: 0, padding: '24px 0' },
  container: { backgroundColor: colors.card, borderRadius: '12px', margin: '0 auto', maxWidth: '520px', padding: '32px' },
  brand: { color: colors.accent, fontSize: '14px', fontWeight: 700, letterSpacing: '0.08em', margin: '0 0 24px', textTransform: 'uppercase' as const },
  heading: { color: colors.text, fontSize: '22px', margin: '0 0 16px' },
  text: { color: colors.text, fontSize: '15px', lineHeight: '24px', margin: '0 0 16px' },
  muted: { color: colors.muted, fontSize: '13px', lineHeight: '20px', margin: '0 0 8px' },
  code: {
    backgroundColor: colors.background, borderRadius: '8px', color: colors.text, fontSize: '32px',
    fontWeight: 700, letterSpacing: '0.3em', margin: '8px 0 24px', padding: '16px', textAlign: 'center' as const,
  },
  button: {
    backgroundColor: colors.accent, borderRadius: '8px', color: '#ffffff', display: 'inline-block',
    fontSize: '15px', fontWeight: 600, padding: '12px 24px', textDecoration: 'none',
  },
  hr: { borderColor: colors.background, margin: '24px 0' },
};

interface EmailLayoutProps {
  /** Short line shown next to the subject in the inbox. */
  preview: string;
  heading: string;
  children: ReactNode;
}

export function EmailLayout({ preview, heading, children }: EmailLayoutProps) {
  return (
    <Html lang="fr">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={styles.body}>
        <Container style={styles.container}>
          <Text style={styles.brand}>{BRAND}</Text>
          <Heading as="h1" style={styles.heading}>{heading}</Heading>
          {children}
          <Hr style={styles.hr} />
          <Text style={styles.muted}>Cet e-mail a été envoyé automatiquement par {BRAND}, merci de ne pas y répondre.</Text>
        </Container>
      </Body>
    </Html>
  );
}

export function Paragraph({ children }: { children: ReactNode }) {
  return <Text style={styles.text}>{children}</Text>;
}

export function Note({ children }: { children: ReactNode }) {
  return <Text style={styles.muted}>{children}</Text>;
}

/** One-time code, displayed large and spaced. */
export function CodeBlock({ code }: { code: string }) {
  return <Text style={styles.code}>{code}</Text>;
}

/** Call-to-action button, with the raw link below for clients that block buttons. */
export function ActionButton({ href, label }: { href: string; label: string }) {
  return (
    <Section style={{ margin: '8px 0 24px' }}>
      <Button href={href} style={styles.button}>{label}</Button>
      <Text style={{ ...styles.muted, marginTop: '16px', wordBreak: 'break-all' as const }}>
        Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur : {href}
      </Text>
    </Section>
  );
}
