import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "../firebase/config";
import { COLLECTIONS } from "../firebase/collections";
import { assertFirebaseReady } from "./firebaseGuard";

export const registerUser = async ({ name, email, password }) => {
  assertFirebaseReady();

  const credential = await createUserWithEmailAndPassword(auth, email, password);
  const userDocRef = doc(db, COLLECTIONS.USERS, credential.user.uid);

  await setDoc(userDocRef, {
    uid: credential.user.uid,
    name,
    email,
    role: "student",
    enrolledCourses: [],
    wishlist: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return credential.user;
};

export const loginUser = async ({ email, password }) => {
  assertFirebaseReady();
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
};

export const logoutUser = async () => {
  assertFirebaseReady();
  await signOut(auth);
};

export const resetPassword = async (email) => {
  assertFirebaseReady();
  await sendPasswordResetEmail(auth, email);
};

export const getUserProfile = async (uid) => {
  assertFirebaseReady();
  const profileRef = doc(db, COLLECTIONS.USERS, uid);
  const snapshot = await getDoc(profileRef);
  return snapshot.exists() ? snapshot.data() : null;
};

export const upsertUserProfile = async (uid, payload) => {
  assertFirebaseReady();
  const profileRef = doc(db, COLLECTIONS.USERS, uid);
  const snapshot = await getDoc(profileRef);

  if (!snapshot.exists()) {
    await setDoc(profileRef, {
      uid,
      role: "student",
      enrolledCourses: [],
      wishlist: [],
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return;
  }

  await updateDoc(profileRef, {
    ...payload,
    updatedAt: serverTimestamp(),
  });
};
