import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Debug logging
console.log('Firebase config check:', {
  apiKey: firebaseConfig.apiKey ? 'Found' : 'Missing',
  authDomain: firebaseConfig.authDomain ? 'Found' : 'Missing',
  projectId: firebaseConfig.projectId ? 'Found' : 'Missing',
  messagingSenderId: firebaseConfig.messagingSenderId ? 'Found' : 'Missing',
  appId: firebaseConfig.appId ? 'Found' : 'Missing',
});

// Check for required environment variables
if (!firebaseConfig.apiKey) {
  throw new Error('Missing NEXT_PUBLIC_FIREBASE_API_KEY environment variable');
}
if (!firebaseConfig.authDomain) {
  throw new Error('Missing NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN environment variable');
}
if (!firebaseConfig.projectId) {
  throw new Error('Missing NEXT_PUBLIC_FIREBASE_PROJECT_ID environment variable');
}

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);

export default app;
