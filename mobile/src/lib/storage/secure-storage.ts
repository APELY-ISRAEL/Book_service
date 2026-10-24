// ─────────────────────────────────────────────────────────────────────────────
// INTÉGRATION API DÉSACTIVÉE — en attente des tests de l'API.
// Pour réactiver : décommenter ce fichier, puis les blocs marqués « API » dans
// src/app/_layout.tsx, src/app/(tabs)/_layout.tsx, src/app/(tabs)/home.tsx et src/app/auth/*.
// ─────────────────────────────────────────────────────────────────────────────

export {};

// import * as SecureStore from 'expo-secure-store';
// import { Platform } from 'react-native';
//
// /**
//  * Key/value storage for secrets. Keychain / Keystore on native;
//  * SecureStore has no web implementation, so web falls back to localStorage.
//  */
// export const secureStorage = {
//   async get(key: string): Promise<string | null> {
//     if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
//     return SecureStore.getItemAsync(key);
//   },
//
//   async set(key: string, value: string): Promise<void> {
//     if (Platform.OS === 'web') return globalThis.localStorage?.setItem(key, value);
//     return SecureStore.setItemAsync(key, value);
//   },
//
//   async remove(key: string): Promise<void> {
//     if (Platform.OS === 'web') return globalThis.localStorage?.removeItem(key);
//     return SecureStore.deleteItemAsync(key);
//   },
// };
