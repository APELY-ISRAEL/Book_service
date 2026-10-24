import { Check, ChevronDown } from 'lucide-react-native';
import { useState } from 'react';
import { FlatList, Modal, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppColors } from '@/constants/colors';
import { DIAL_COUNTRIES, type DialCountry } from '@/constants/countries';
import { countryPickerStyles as styles } from '@/styles/ui/country-picker.styles';

import { AppText } from './app-text';

interface CountryPickerProps {
  value: DialCountry;
  onChange: (country: DialCountry) => void;
}

/** Dial code button that opens a bottom sheet of countries. */
export function CountryPicker({ value, onChange }: CountryPickerProps) {
  const [open, setOpen] = useState(false);
  const insets = useSafeAreaInsets();

  const select = (country: DialCountry) => {
    onChange(country);
    setOpen(false);
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Indicatif téléphonique : ${value.dial}`}
        onPress={() => setOpen(true)}
        style={styles.trigger}>
        <AppText variant="bodyStrong">{value.dial}</AppText>
        <ChevronDown size={16} color={AppColors.textMuted} />
      </Pressable>

      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Fermer">
          <View style={[styles.sheet, { paddingBottom: insets.bottom + 16 }]} onStartShouldSetResponder={() => true}>
            <AppText variant="title" style={styles.title}>
              Indicatif du pays
            </AppText>
            <FlatList
              data={DIAL_COUNTRIES}
              keyExtractor={(c) => c.code}
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: item.code === value.code }}
                  onPress={() => select(item)}
                  style={({ pressed }) => [styles.option, pressed && styles.optionPressed]}>
                  <AppText>
                    {item.name} <AppText color="textMuted">{item.dial}</AppText>
                  </AppText>
                  {item.code === value.code && <Check size={18} color={AppColors.primary} />}
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
