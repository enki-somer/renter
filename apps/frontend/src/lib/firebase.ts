import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getMessaging, Messaging, isSupported } from 'firebase/messaging';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let app: FirebaseApp | undefined;
let messaging: Messaging | undefined;

// Initialize Firebase
export const getFirebaseApp = (): FirebaseApp | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!app) {
    // Check if app already exists
    const existingApps = getApps();
    if (existingApps.length > 0) {
      app = existingApps[0];
    } else {
      app = initializeApp(firebaseConfig);
    }
  }

  return app;
};

// Initialize Firebase Messaging
export const getFirebaseMessaging = async (): Promise<Messaging | null> => {
  if (typeof window === 'undefined') {
    return null;
  }

  // Check if messaging is supported
  const messagingSupported = await isSupported();
  if (!messagingSupported) {
    console.warn('Firebase Messaging is not supported in this browser');
    return null;
  }

  if (!messaging) {
    const app = getFirebaseApp();
    if (app) {
      messaging = getMessaging(app);
    }
  }

  return messaging || null;
};

export const getVapidKey = (): string | undefined => {
  return process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY;
};





