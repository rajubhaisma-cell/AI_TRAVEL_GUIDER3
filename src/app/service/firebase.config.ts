import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBODKaz7638ZJK8RGdKa0lydw31TwE9_tQ",
  authDomain: "ai-travel-planner-a640d.firebaseapp.com",
  projectId: "ai-travel-planner-a640d",
  storageBucket: "ai-travel-planner-a640d.firebasestorage.app",
  messagingSenderId: "570128753840",
  appId: "1:570128753840:android:3db08c58a632090d42c775"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);