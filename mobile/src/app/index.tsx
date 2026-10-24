import { Redirect } from 'expo-router';

/** App entry: always starts with the intro animation. */
export default function Index() {
  return <Redirect href="/aniamtion" />;
}
