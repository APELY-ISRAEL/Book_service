import {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';

/** Font files loaded once in the root layout. */
export const FontAssets = {
  PlusJakartaSans_400Regular,
  PlusJakartaSans_500Medium,
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
};

/** One family per weight: custom fonts ignore `fontWeight` on Android. */
export const FontFamily = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semiBold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extraBold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const TextVariants = {
  display: { fontFamily: FontFamily.extraBold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  title: { fontFamily: FontFamily.extraBold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: FontFamily.medium, fontSize: 15, lineHeight: 22 },
  bodyStrong: { fontFamily: FontFamily.bold, fontSize: 15, lineHeight: 22 },
  label: { fontFamily: FontFamily.bold, fontSize: 13, lineHeight: 18 },
  small: { fontFamily: FontFamily.medium, fontSize: 13, lineHeight: 19 },
  caption: { fontFamily: FontFamily.semiBold, fontSize: 12, lineHeight: 16 },
  button: { fontFamily: FontFamily.bold, fontSize: 16, lineHeight: 20 },
  input: { fontFamily: FontFamily.medium, fontSize: 16 },
} as const;

export type TextVariant = keyof typeof TextVariants;
