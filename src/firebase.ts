import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

// Detect if firebase config has valid, non-placeholder parameters
export const isFirebaseConfigured = 
  firebaseConfig && 
  firebaseConfig.apiKey && 
  firebaseConfig.apiKey !== 'PLACEHOLDER_API_KEY' &&
  firebaseConfig.projectId !== 'placeholder-project-id';

let app;
try {
  app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
} catch (error) {
  console.warn("Failed to initialize Firebase application builder:", error);
  app = initializeApp({
    apiKey: "PLACEHOLDER_API_KEY",
    authDomain: "placeholder.firebaseapp.com",
    projectId: "placeholder-project-id",
    storageBucket: "placeholder.appspot.com",
    appId: "1:0000000000:web:0000000000000000000000"
  });
}

export const db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId); /* CRITICAL: The app will break without this line */
export const auth = getAuth(app);

// Test connection strictly as requested by the skill, with graceful catch for offline / mock status
export async function testConnection() {
  if (!isFirebaseConfigured) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error("Please check your Firebase configuration: Client is offline.");
    }
  }
}

testConnection();
