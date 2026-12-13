import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppScreen } from '@/components/navigation/app-screen';
import { AppText } from '@/components/ui/app-text';
import { Card } from '@/components/ui/card';
import { APP_NAME } from '@/constants/app';

type Page = 'help' | 'terms' | 'privacy';

interface Section {
  title: string;
  body: string;
}

const PAGES: Record<Page, { title: string; intro: string; sections: Section[] }> = {
  help: {
    title: "Centre d'aide",
    intro: `Les réponses aux questions les plus fréquentes sur ${APP_NAME}.`,
    sections: [
      {
        title: 'Comment réserver ?',
        body: 'Dans Explorer, choisissez une prestation puis « Réserver ». Sélectionnez le jour, le professionnel si vous le souhaitez, puis un créneau libre et confirmez.',
      },
      {
        title: 'Ma réservation est « en attente »',
        body: "Le professionnel doit accepter votre demande. Vous recevez une notification dès qu'il l'accepte ou la refuse : touchez la cloche en haut de l'écran ou ouvrez Paramètres › Notifications.",
      },
      {
        title: 'Modifier ou annuler un rendez-vous',
        body: 'Dans Mes RDV, utilisez « Modifier » pour choisir un nouvel horaire ou « Annuler ». C’est possible sans frais tant que le rendez-vous n’a pas commencé, sauf délai fixé par l’établissement.',
      },
      {
        title: 'Être prévenu quand un créneau se libère',
        body: "Sur l'écran de réservation, touchez « Créer » sous « Aucun créneau qui vous convient ? ». Retrouvez et gérez vos alertes dans Paramètres › Alertes de créneaux.",
      },
      {
        title: 'Noter un rendez-vous',
        body: 'Une fois le rendez-vous marqué terminé par le professionnel, le bouton « Noter ce rendez-vous » apparaît dans Mes RDV › Historique.',
      },
      {
        title: 'Mot de passe oublié',
        body: 'Sur l’écran de connexion, touchez « Mot de passe oublié » : un code vous est envoyé par e-mail pour en choisir un nouveau.',
      },
    ],
  },
  terms: {
    title: "Conditions d'utilisation",
    intro: `En utilisant ${APP_NAME}, vous acceptez les conditions suivantes.`,
    sections: [
      {
        title: 'Objet du service',
        body: `${APP_NAME} met en relation des clients et des établissements pour la prise de rendez-vous. Les prestations sont réalisées et facturées par les établissements.`,
      },
      {
        title: 'Votre compte',
        body: 'Vous êtes responsable des informations saisies et de la confidentialité de votre mot de passe. Un compte est personnel.',
      },
      {
        title: 'Réservations',
        body: "Une réservation est une demande tant que l'établissement ne l'a pas acceptée. Merci d'annuler au plus tôt un rendez-vous auquel vous ne pourrez pas vous rendre.",
      },
      {
        title: 'Avis',
        body: 'Les avis doivent refléter une expérience réelle et rester courtois. Un établissement peut signaler un avis, qui est alors examiné par la plateforme.',
      },
      {
        title: 'Suppression du compte',
        body: 'Vous pouvez supprimer votre compte à tout moment depuis Paramètres › Supprimer mon compte.',
      },
    ],
  },
  privacy: {
    title: 'Politique de confidentialité',
    intro: 'Comment vos données sont utilisées et protégées.',
    sections: [
      {
        title: 'Données collectées',
        body: 'Nom, prénom, e-mail, téléphone, ville, photo de profil facultative, et l’historique de vos réservations et avis.',
      },
      {
        title: 'Utilisation',
        body: 'Ces données servent uniquement à gérer vos rendez-vous : transmission à l’établissement choisi, rappels et notifications.',
      },
      {
        title: 'Notifications',
        body: 'Vous choisissez les canaux (application, e-mail, SMS, créneaux libérés) dans Paramètres › Notifications.',
      },
      {
        title: 'Sécurité',
        body: 'Votre mot de passe est chiffré et votre session est stockée de façon sécurisée sur votre téléphone.',
      },
      {
        title: 'Vos droits',
        body: 'Vous pouvez consulter et modifier vos informations dans Mon profil, et supprimer votre compte et vos données depuis les Paramètres.',
      },
    ],
  },
};

/** Static help and legal pages opened from the settings. */
export default function LegalScreen() {
  const { page } = useLocalSearchParams<{ page?: Page }>();
  const content = PAGES[page && page in PAGES ? page : 'help'];

  return (
    <AppScreen title={content.title} hasTabBar={false} showBack>
      <AppText variant="body" color="textMuted">
        {content.intro}
      </AppText>
      {content.sections.map((section) => (
        <Card key={section.title}>
          <View style={styles.section}>
            <AppText variant="title">{section.title}</AppText>
            <AppText variant="body" color="textMuted">
              {section.body}
            </AppText>
          </View>
        </Card>
      ))}
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  section: {
    gap: 6,
  },
});
