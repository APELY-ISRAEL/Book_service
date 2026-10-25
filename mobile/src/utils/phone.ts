import { parsePhoneNumber, type CountryCode } from 'libphonenumber-js/max';

/**
 * Builds the E.164 number expected by the API (`+33612345678`)
 * from a national number (formatted or not, with or without a leading 0) and its country.
 */
export function toE164(national: string, country: string): string {
  return parsePhoneNumber(national, country as CountryCode).number;
}
