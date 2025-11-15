import React, { useContext, useState, useEffect } from 'react';
import { auth } from '../firebase/config';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  sendPasswordResetEmail,
  updateProfile,
  PhoneAuthProvider,
  RecaptchaVerifier,
  multiFactor,
  PhoneMultiFactorGenerator,
  sendEmailVerification // <-- (NAYA) Isse import karein
} from 'firebase/auth';

// reCAPTCHA ko default language dein
auth.languageCode = 'en';

// 1. Create the Context
const AuthContext = React.createContext();

// 2. Create a custom hook to use the context
export function useAuth() {
  return useContext(AuthContext);
}

// 3. Create the Provider component
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- Auth Functions ---

  function signup(email, password) {
    return createUserWithEmailAndPassword(auth, email, password);
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  function logout() {
    return signOut(auth);
  }
  
  function forgotPassword(email) {
    return sendPasswordResetEmail(auth, email);
  }

  function updateUserProfile(name) {
    return updateProfile(auth.currentUser, {
      displayName: name
    });
  }

  // --- (NAYA) Email verification function ---
  function sendVerificationEmail() {
    return sendEmailVerification(auth.currentUser);
  }
  // ------------------------------------

  // --- 2FA Functions ---
  function setupRecaptcha(elementId) {
    return new RecaptchaVerifier(auth, elementId, {
      'size': 'invisible',
      'callback': (response) => {
        console.log("reCAPTCHA solved");
      }
    });
  }

  async function send2FAVerificationCode(recaptchaVerifier, phoneNumber) {
    try {
      const provider = new PhoneAuthProvider(auth);
      const verificationId = await provider.verifyPhoneNumber(
        {
          phoneNumber: phoneNumber,
          session: await multiFactor(auth.currentUser).getSession()
        },
        recaptchaVerifier
      );
      return verificationId;
    } catch (error) {
      console.error("Error sending 2FA code:", error);
      throw error;
    }
  }

  async function verify2FACode(verificationId, verificationCode) {
    try {
      const credential = PhoneAuthProvider.credential(verificationId, verificationCode);
      const mfaAssertion = PhoneMultiFactorGenerator.assertion(credential);
      await multiFactor(auth.currentUser).enroll(mfaAssertion, `My Phone`);
    } catch (error) {
      console.error("Error verifying 2FA code:", error);
      throw error;
    }
  }
  // --- (END) 2FA Functions ---


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []); 

  const value = {
    currentUser,
    signup,
    login,
    logout,
    forgotPassword,
    updateUserProfile,
    sendVerificationEmail, // <-- (NAYA) Isse add karein
    setupRecaptcha,
    send2FAVerificationCode,
    verify2FACode
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}