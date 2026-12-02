export interface FirebaseClientConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export interface FirebaseReadinessReport {
  isConfigured: boolean;
  missingKeys: string[];
  config: FirebaseClientConfig | null;
}

const REQUIRED_ENV_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
] as const;

/**
 * Safely inspects client environment variables to detect whether Firebase
 * Authentication & Firestore have been configured.
 * Never attempts broken connections or throws when unconfigured.
 */
export function inspectFirebaseReadiness(): FirebaseReadinessReport {
  const env =
    typeof import.meta !== 'undefined' && import.meta.env
      ? (import.meta.env as Record<string, string | undefined>)
      : {};

  const missingKeys = REQUIRED_ENV_KEYS.filter(
    (key) => !env[key] || env[key]?.trim() === ''
  );

  if (missingKeys.length > 0) {
    return {
      isConfigured: false,
      missingKeys,
      config: null,
    };
  }

  return {
    isConfigured: true,
    missingKeys: [],
    config: {
      apiKey: env.VITE_FIREBASE_API_KEY ?? '',
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
      projectId: env.VITE_FIREBASE_PROJECT_ID ?? '',
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
      messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
      appId: env.VITE_FIREBASE_APP_ID ?? '',
    },
  };
}
