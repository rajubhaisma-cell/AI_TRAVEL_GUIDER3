import { Injectable } from '@angular/core';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  signOut,
  User,
  updateProfile,
  GoogleAuthProvider,
  signInWithCredential
} from 'firebase/auth';
import { auth } from '../firebase.config';
import { GoogleAuth } from '@codetrix-studio/capacitor-google-auth';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  constructor() {
    // Initialize Google Auth
    GoogleAuth.initialize({
      clientId: '570128753840-lviesfk4k56ecvfero5poqnp2a6os774.apps.googleusercontent.com',
      scopes: ['profile', 'email'],
      grantOfflineAccess: true
    });
  }

  // Sign Up with Email and Password
  async signUp(email: string, password: string, fullName: string) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, {
          displayName: fullName
        });
      }
      return { success: true, user: userCredential.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Sign In with Email and Password
  async signIn(email: string, password: string) {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      return { success: true, user: userCredential.user };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Sign In with Google (Native)
  async signInWithGoogle() {
    try {
      // Native Google Sign In
      const googleUser = await GoogleAuth.signIn();
      
      // Get credential from Google token
      const credential = GoogleAuthProvider.credential(
        googleUser.authentication.idToken
      );
      
      // Sign in to Firebase with credential
      const userCredential = await signInWithCredential(auth, credential);
      return { success: true, user: userCredential.user };

    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Sign Out
  async logout() {
    try {
      await GoogleAuth.signOut(); // Sign out from Google too
      await signOut(auth);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  // Get Current User
  getCurrentUser(): User | null {
    return auth.currentUser;
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    return auth.currentUser !== null;
  }

  // Send Password Reset Email
  async resetPassword(email: string) {
    try {
      const { sendPasswordResetEmail } = await import('firebase/auth');
      await sendPasswordResetEmail(auth, email);
      return { success: true, message: 'Password reset email sent successfully' };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }
}