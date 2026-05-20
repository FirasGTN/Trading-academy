import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { assertFirebaseReady } from "./firebaseGuard";

export const createDocument = async (collectionName, payload, id = null) => {
  assertFirebaseReady();
  if (id) {
    const ref = doc(db, collectionName, id);
    await setDoc(ref, payload);
    return { id, ...payload };
  }
  const ref = await addDoc(collection(db, collectionName), payload);
  return { id: ref.id, ...payload };
};

export const getDocumentById = async (collectionName, id) => {
  assertFirebaseReady();
  const ref = doc(db, collectionName, id);
  const snapshot = await getDoc(ref);
  return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
};

export const updateDocument = async (collectionName, id, payload) => {
  assertFirebaseReady();
  const ref = doc(db, collectionName, id);
  await updateDoc(ref, payload);
};

export const deleteDocument = async (collectionName, id) => {
  assertFirebaseReady();
  const ref = doc(db, collectionName, id);
  await deleteDoc(ref);
};

export const getCollection = async (collectionName, constraints = []) => {
  assertFirebaseReady();
  const ref = collection(db, collectionName);
  const q = constraints.length ? query(ref, ...constraints) : query(ref);
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};
