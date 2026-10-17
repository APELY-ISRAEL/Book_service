import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

export const phoneSchema = z.string().refine((value) => {
  const phone = parsePhoneNumberFromString(value);

  return phone !== undefined && phone.isValid();
}, {
  message: 'Phone number must be valid',
});