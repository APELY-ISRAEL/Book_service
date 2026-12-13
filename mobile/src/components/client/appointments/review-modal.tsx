import { Star } from 'lucide-react-native';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/text-field';
import { AppColors } from '@/constants/colors';
import { Radius } from '@/constants/layout';

interface ReviewModalProps {
  /** Shop and service names shown in the title; the modal is hidden while null. */
  subject: string | null;
  loading: boolean;
  onSubmit: (rating: number, comment: string) => void;
  onClose: () => void;
}

const LABELS = ['', 'Décevant', 'Moyen', 'Bien', 'Très bien', 'Excellent'];

/** Star rating + optional comment for a completed booking. */
export function ReviewModal({ subject, loading, onSubmit, onClose }: ReviewModalProps) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');

  // A new booking to rate starts from scratch.
  const [shownSubject, setShownSubject] = useState(subject);
  if (shownSubject !== subject) {
    setShownSubject(subject);
    setRating(0);
    setComment('');
  }

  return (
    <Modal visible={subject !== null} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
        <View style={styles.sheet}>
          <AppText variant="title">Noter votre rendez-vous</AppText>
          <AppText variant="small" color="textMuted">
            {subject}
          </AppText>

          <View style={styles.stars}>
            {[1, 2, 3, 4, 5].map((value) => (
              <Pressable
                key={value}
                accessibilityRole="button"
                accessibilityLabel={`${value} étoile${value > 1 ? 's' : ''}`}
                hitSlop={6}
                onPress={() => setRating(value)}>
                <Star
                  size={36}
                  color={value <= rating ? AppColors.warning : AppColors.borderInput}
                  fill={value <= rating ? AppColors.warning : 'transparent'}
                />
              </Pressable>
            ))}
          </View>
          <AppText variant="label" color="textMuted" style={styles.center}>
            {rating > 0 ? LABELS[rating] : 'Touchez une étoile'}
          </AppText>

          <TextField
            label="Commentaire (facultatif)"
            value={comment}
            onChangeText={setComment}
            placeholder="Accueil, ponctualité, résultat…"
            multiline
            maxLength={1000}
            style={styles.comment}
          />

          <Button title="Publier mon avis" loading={loading} disabled={rating === 0} onPress={() => onSubmit(rating, comment.trim())} />
          <Button variant="ghost" title="Plus tard" onPress={onClose} disabled={loading} />
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(10, 20, 36, 0.45)',
  },
  sheet: {
    gap: 12,
    padding: 20,
    paddingBottom: 32,
    backgroundColor: AppColors.surface,
    borderTopLeftRadius: Radius.xxl,
    borderTopRightRadius: Radius.xxl,
  },
  stars: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 10,
    marginTop: 8,
  },
  center: {
    textAlign: 'center',
  },
  comment: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
});
