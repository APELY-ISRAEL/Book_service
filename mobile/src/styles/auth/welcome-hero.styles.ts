import { StyleSheet } from 'react-native';

import { AppColors, Shadows } from '@/constants/colors';
import { Radius } from '@/constants/layout';

export const welcomeHeroStyles = StyleSheet.create({
  hero: {
    height: 330,
    borderRadius: Radius.xxl,
    backgroundColor: AppColors.primaryDark,
    overflow: 'hidden',
    padding: 20,
  },
  rings: {
    position: 'absolute',
    right: -70,
    top: -70,
  },
  liveBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: Radius.pill,
    backgroundColor: AppColors.onDarkBadge,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: AppColors.accent,
  },
  slotCard: {
    marginTop: 14,
    padding: 16,
    borderRadius: Radius.xl,
    backgroundColor: AppColors.surface,
  },
  slotHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  slots: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  slot: {
    flex: 1,
    height: 36,
    borderRadius: Radius.sm,
    backgroundColor: AppColors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slotSelected: {
    backgroundColor: AppColors.primary,
  },
  toast: {
    position: 'absolute',
    left: 44,
    right: 20,
    top: 146,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: Radius.lg,
    backgroundColor: AppColors.surfaceSelected,
    boxShadow: Shadows.floating,
  },
  toastIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: AppColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toastText: {
    flex: 1,
    gap: 2,
  },
  categories: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    gap: 8,
  },
  category: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: Radius.md,
    backgroundColor: AppColors.onDarkSubtle,
  },
  categoryLabel: {
    textAlign: 'center',
  },
});
