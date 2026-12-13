import { parsePhoneNumber, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';

/**
 * Builds the E.164 number expected by the API (`+33612345678`)
 * from a national number (formatted or not, with or without a leading 0) and its country.
 */
export function toE164(national: string, country: string): string {
  return parsePhoneNumber(national, country as CountryCode).number;
}

/**
 * Splits an E.164 number from the API (`+33612345678`) into the country and the
 * national number the phone field edits (`FR`, `6 12 34 56 78`).
 */
export function fromE164(phone: string | null | undefined, fallbackCountry = 'FR'): { country: string; national: string } {
  const parsed = phone ? parsePhoneNumberFromString(phone) : undefined;
  if (!parsed) return { country: fallbackCountry, national: phone ?? '' };
  return { country: parsed.country ?? fallbackCountry, national: parsed.formatNational() };
}
