import { collection, getDocs, query, where } from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { db } from "../firebase/config";
import { updateDocument } from "./firestoreService";
import { assertFirebaseReady } from "./firebaseGuard";

export const listStudents = async () => {
  assertFirebaseReady();
  const q = query(collection(db, COLLECTIONS.USERS), where("role", "==", "student"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const updateUserRole = async (uid, role) => {
  assertFirebaseReady();
  await updateDocument(COLLECTIONS.USERS, uid, { role });
};
