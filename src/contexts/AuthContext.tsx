import React, { createContext, useContext, useEffect, useState } from 'react';
import { auth, db } from '../lib/firebase';
import { GoogleAuthProvider, signInWithPopup, User as FirebaseUser, onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, serverTimestamp, FieldValue } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

export interface UserDoc {
  id: string;
  email: string;
  displayName: string;
  photoURL: string;
  currentSignal: 'green' | 'yellow' | 'red' | 'none';
  coupleId?: string;
  partnerId?: string;
  onboardingComplete: boolean;
  defaultShareLevel: 'private' | 'partner' | 'therapist';
  sparkleIntensity?: number;
  createdAt: number | FieldValue;
  updatedAt: number | FieldValue;
}

export interface CoupleDoc {
  id: string;
  memberIds: string[];
  activePauseCycleId?: string;
  connectionRhythm?: string;
  currentRhythmStreak: number;
  lastActivityAt: number;
  safetyAgreement?: string;
  createdAt: number | FieldValue;
  updatedAt: number | FieldValue;
}

interface AuthContextType {
  user: FirebaseUser | null;
  userDoc: UserDoc | null;
  coupleDoc: CoupleDoc | null;
  loading: boolean;
  authError: string | null;
  liveSparkleIntensity: number | null;
  setLiveSparkleIntensity: (val: number | null) => void;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  userDoc: null,
  coupleDoc: null,
  loading: true,
  authError: null,
  liveSparkleIntensity: null,
  setLiveSparkleIntensity: () => {},
  signIn: async () => {},
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);
  const [coupleDoc, setCoupleDoc] = useState<CoupleDoc | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [liveSparkleIntensity, setLiveSparkleIntensity] = useState<number | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        // We will listen to the user doc
        const unsubDoc = onSnapshot(doc(db, 'users', u.uid), (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as UserDoc;
            setUserDoc(data);
            setLoading(false);
            setAuthError(null);
          } else {
            // Check if we just signed in 
            setLoading(false);
          }
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${u.uid}`);
          setAuthError(err.message);
          setLoading(false);
        });
        return () => unsubDoc();
      } else {
        setUserDoc(null);
        setCoupleDoc(null);
        setLoading(false);
      }
    });
    return () => unsub();
  }, []);

  // Listen to coupleDoc separately when userDoc.coupleId changes
  useEffect(() => {
    if (!userDoc?.coupleId) {
      setCoupleDoc(null);
      return;
    }
    const unsub = onSnapshot(doc(db, 'couples', userDoc.coupleId), (snap) => {
      if (snap.exists()) {
        setCoupleDoc(snap.data() as CoupleDoc);
      } else {
        setCoupleDoc(null);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `couples/${userDoc.coupleId}`);
    });
    return () => unsub();
  }, [userDoc?.coupleId]);

  const signIn = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const u = result.user;
      
      const userRef = doc(db, 'users', u.uid);
      const userSnap = await getDoc(userRef);
      if (!userSnap.exists()) {
        const newDoc: UserDoc = {
          id: u.uid,
          email: u.email || '',
          displayName: u.displayName || 'User',
          photoURL: u.photoURL || '',
          currentSignal: 'none',
          onboardingComplete: false,
          defaultShareLevel: 'partner',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        try {
            await setDoc(userRef, newDoc);
        } catch(e) {
            handleFirestoreError(e, OperationType.CREATE, `users/${u.uid}`);
        }
      }
    } catch (error) {
      console.error('Sign in failed', error);
    }
  };

  const signOut = async () => {
    await auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, userDoc, coupleDoc, loading, authError, liveSparkleIntensity, setLiveSparkleIntensity, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};
