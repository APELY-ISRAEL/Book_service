// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/(tabs)/_layout.tsx, src/app/(tabs)/home.tsx et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import Constants from 'expo-constants';
// import { Platform } from 'react-native';
//
// const API_PORT = 3000;
//
// /**
//  * Base URL of the backend.
//  * 1. `EXPO_PUBLIC_API_URL` from `mobile/.env` when set;
//  * 2. otherwise the machine running Metro (works on a real phone on the same Wi-Fi);
//  * 3. fallback: the Android emulator alias or localhost.
//  */
// function resolveApiUrl(): string {
//   const fromEnv = process.env.EXPO_PUBLIC_API_URL;
//   if (fromEnv) return fromEnv.replace(/\/$/, '');
//
//   const host = Constants.expoConfig?.hostUri?.split(':')[0];
//   if (host) return `http://${host}:${API_PORT}`;
//
//   return Platform.OS === 'android' ? `http://10.0.2.2:${API_PORT}` : `http://localhost:${API_PORT}`;
// }
//
// export const Env = {
//   apiUrl: resolveApiUrl(),
//   apiVersion: 'v1',
// } as const;
