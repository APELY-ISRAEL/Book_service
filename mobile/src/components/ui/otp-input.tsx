import { useRef, useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputKeyPressEvent } from 'react-native';

import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';
import { FontFamily } from '@/constants/typography';

import { FieldMessage } from './field-message';

interface OtpInputProps {
  value: string;
  onChange: (code: string) => void;
  length?: number;
  error?: string;
  onComplete?: (code: string) => void;
}

/** One box per digit, auto-advance, backspace goes back, paste of the full code. */
export function OtpInput({ value, onChange, length = 6, error, onComplete }: OtpInputProps) {
  const inputs = useRef<(TextInputInstance | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  // An empty cell is stored as a space so the other digits keep their position.
  const digits = Array.from({ length }, (_, i) => (value[i] ?? '').trim());

  const update = (next: string[]) => {
    const code = next.map((d) => d || ' ').join('').trimEnd();
    onChange(code);
    if (/^\d+$/.test(code) && code.length === length) onComplete?.(code);
  };

  const handleChange = (index: number, text: string) => {
    const typed = text.replace(/\D/g, '');

    // Paste or SMS autofill: spread the digits from this cell.
    if (typed.length > 1) {
      const next = [...digits];
      typed.split('').forEach((d, offset) => {
        if (index + offset < length) next[index + offset] = d;
      });
      update(next);
      inputs.current[Math.min(index + typed.length, length - 1)]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = typed;
    update(next);
    if (typed && index < length - 1) inputs.current[index + 1]?.focus();
  };

  const handleKeyPress = (index: number, e: TextInputKeyPressEvent) => {
    if (e.nativeEvent.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      update(next);
      inputs.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.row} accessibilityLabel={`Code de vérification à ${length} chiffres`}>
        {digits.map((digit, index) => (
          <TextInput
            key={index}
            ref={(el) => {
              inputs.current[index] = el;
            }}
            value={digit}
            onChangeText={(text) => handleChange(index, text)}
            onKeyPress={(e) => handleKeyPress(index, e)}
            onFocus={() => setFocusedIndex(index)}
            onBlur={() => setFocusedIndex(null)}
            keyboardType="number-pad"
            textContentType="oneTimeCode"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={index === 0 ? length : 1}
            selectTextOnFocus
            selectionColor={AppColors.primary}
            accessibilityLabel={`Chiffre ${index + 1} sur ${length}`}
            style={[
              styles.cell,
              !!digit && styles.filled,
              focusedIndex === index && styles.focused,
              !!error && styles.invalid,
            ]}
          />
        ))}
      </View>
      <FieldMessage error={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  cell: {
    flex: 1,
    maxWidth: 52,
    height: 60,
    padding: 0,
    borderRadius: Radius.md,
    borderWidth: 2,
    borderColor: AppColors.borderInput,
    backgroundColor: AppColors.surface,
    textAlign: 'center',
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    color: AppColors.text,
  },
  filled: {
    borderColor: AppColors.primary,
    backgroundColor: AppColors.surfaceSelected,
  },
  focused: {
    borderColor: AppColors.primary,
    boxShadow: `0 0 0 3px ${AppColors.focusRing}`,
  },
  invalid: {
    borderColor: AppColors.error,
  },
});
