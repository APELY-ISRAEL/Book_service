/**
 * Builds the E.164 number expected by the API (`+33612345678`)
 * from a dial code and a national number typed with spaces or a leading 0.
 */
export function toE164(dial: string, national: string): string {
  const digits = national.replace(/\D/g, '').replace(/^0+/, '');
  return `${dial}${digits}`;
}
