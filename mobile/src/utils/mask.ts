/** `camille.martin@exemple.fr` → `ca••••••@exemple.fr` */
export function maskEmail(email: string): string {
  const [local, domain] = email.split('@');
  if (!domain) return email;
  const visible = local.slice(0, 2);
  return `${visible}${'•'.repeat(Math.max(local.length - visible.length, 3))}@${domain}`;
}
