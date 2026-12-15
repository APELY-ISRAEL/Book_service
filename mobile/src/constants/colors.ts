/**
 * Brand palette (from the "Sérénité RDV" mockups).
 * Screens never hardcode a hex value: they read these tokens.
 */

export const Palette = {
  // Bleu nuit
  primary: '#2B4C7E',
  primaryDark: '#1C3458',
  primarySoft: '#E6EDF7',
  primaryRing: '#CBD8EC',
  sky: '#9CC3F5',

  // Neutrals
  ink: '#142033',
  inkMuted: '#4E5D73',
  placeholder: '#5F6D82',
  background: '#F4F6FA',
  surface: '#FFFFFF',
  disabled: '#E6EAF0',

  // Borders
  border: '#C5CFDC',
  borderStrong: '#7E8BA0',
  divider: '#D5DDE8',

  // Feedback
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  amber: '#B54708',
  amberSoft: '#FEF0C7',
  green: '#047857',
  greenSoft: '#ECFDF3',

  white: '#FFFFFF',
  shadow: '#0A1424',
} as const;

/** Semantic aliases used by the UI components. */
export const AppColors = {
  text: Palette.ink,
  textMuted: Palette.inkMuted,
  textOnPrimary: Palette.white,
  placeholder: Palette.placeholder,
  link: Palette.primary,

  background: Palette.background,
  surface: Palette.surface,
  surfaceSelected: Palette.primarySoft,
  surfaceDisabled: Palette.disabled,

  border: Palette.border,
  borderInput: Palette.borderStrong,
  borderFocus: Palette.primary,
  focusRing: Palette.primaryRing,
  divider: Palette.divider,

  primary: Palette.primary,
  primaryDark: Palette.primaryDark,
  accent: Palette.sky,

  error: Palette.danger,
  errorSoft: Palette.dangerSoft,
  warning: Palette.amber,
  warningSoft: Palette.amberSoft,
  success: Palette.green,
  successSoft: Palette.greenSoft,
  shadow: Palette.shadow,

  // Translucent layers on the dark blue surfaces
  onDarkSubtle: 'rgba(255, 255, 255, 0.12)',
  onDarkBadge: 'rgba(255, 255, 255, 0.14)',
  onDarkTrack: 'rgba(255, 255, 255, 0.18)',
  onDarkBorder: 'rgba(255, 255, 255, 0.4)',
  backdrop: 'rgba(10, 20, 36, 0.4)',
} as const;

/** Drop shadows (CSS `boxShadow` syntax). */
export const Shadows = {
  card: '0 4px 14px rgba(10, 20, 36, 0.06)',
  tabBar: '0 -6px 20px rgba(10, 20, 36, 0.08)',
  floating: '0 10px 24px rgba(10, 20, 36, 0.28)',
  logo: '0 18px 40px rgba(10, 20, 36, 0.45)',
} as const;

export type AppColor = keyof typeof AppColors;
