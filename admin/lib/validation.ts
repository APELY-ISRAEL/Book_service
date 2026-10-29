export function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Same rules as `strongPassword` on the API (admins). */
export function isStrongPassword(value: string) {
  return value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value) && /[^A-Za-z0-9]/.test(value);
}

export const STRONG_PASSWORD_HINT = "8 caractères minimum, avec une majuscule, une minuscule, un chiffre et un caractère spécial.";
