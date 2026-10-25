/**
 * Brand palette (from the "Sérénité RDV" mockups).
 * Screens never hardcode a hex value: they read these tokens.
 */

export const Palette = {
  // Greens
  primary: '#1A7365',
  primaryDark: '#0F4F45',
  primarySoft: '#E3F1EE',
  primaryRing: '#CFE6E1',
  mint: '#7FE0C8',

  // Neutrals
  ink: '#12302B',
  inkMuted: '#4E665F',
  placeholder: '#5F746E',
  background: '#F4F7F6',
  surface: '#FFFFFF',
  disabled: '#E6ECEA',

  // Borders
  border: '#C3D1CC',
  borderStrong: '#7E948D',
  divider: '#D3DFDB',

  // Feedback
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  amber: '#B54708',
  amberSoft: '#FEF0C7',

  white: '#FFFFFF',
  shadow: '#051E1A',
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
  accent: Palette.mint,

  error: Palette.danger,
  errorSoft: Palette.dangerSoft,
  warning: Palette.amber,
  warningSoft: Palette.amberSoft,
  shadow: Palette.shadow,

  // Translucent layers on the dark green surfaces
  onDarkSubtle: 'rgba(255, 255, 255, 0.12)',
  onDarkBadge: 'rgba(255, 255, 255, 0.14)',
  onDarkTrack: 'rgba(255, 255, 255, 0.18)',
  backdrop: 'rgba(5, 30, 26, 0.4)',
} as const;

/** Drop shadows (CSS `boxShadow` syntax). */
export const Shadows = {
  card: '0 4px 14px rgba(5, 30, 26, 0.06)',
  tabBar: '0 -6px 20px rgba(5, 30, 26, 0.08)',
  floating: '0 10px 24px rgba(5, 30, 26, 0.28)',
  logo: '0 18px 40px rgba(5, 30, 26, 0.45)',
} as const;

export type AppColor = keyof typeof AppColors;
