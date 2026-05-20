import { arrayRemove, arrayUnion, doc, getDoc, updateDoc } from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { db } from "../firebase/config";
import { assertFirebaseReady } from "./firebaseGuard";

export const getWishlist = async (userId) => {
  assertFirebaseReady();
  const profileRef = doc(db, COLLECTIONS.USERS, userId);
  const profile = await getDoc(profileRef);
  if (!profile.exists()) return [];
  return profile.data().wishlist || [];
};

export const addToWishlist = async (userId, courseId) => {
  assertFirebaseReady();
  const profileRef = doc(db, COLLECTIONS.USERS, userId);
  await updateDoc(profileRef, { wishlist: arrayUnion(courseId) });
};

export const removeFromWishlist = async (userId, courseId) => {
  assertFirebaseReady();
  const profileRef = doc(db, COLLECTIONS.USERS, userId);
  await updateDoc(profileRef, { wishlist: arrayRemove(courseId) });
};
