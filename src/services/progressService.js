import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { db } from "../firebase/config";
import { createDocument, updateDocument } from "./firestoreService";
import { assertFirebaseReady } from "./firebaseGuard";
import {
  createEmptyProgress,
  getProgressDocumentId,
  normalizeCompletedLessons,
} from "../features/courses/courseProgress";

export const getUserProgress = async (userId) => {
  assertFirebaseReady();
  const q = query(collection(db, COLLECTIONS.PROGRESS), where("userId", "==", userId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const getCourseProgress = async ({ userId, courseId }) => {
  assertFirebaseReady();
  const deterministicId = getProgressDocumentId({ userId, courseId });
  const progressSnap = await getDoc(doc(db, COLLECTIONS.PROGRESS, deterministicId));

  if (progressSnap.exists()) {
    return { id: progressSnap.id, ...progressSnap.data() };
  }

  const q = query(
    collection(db, COLLECTIONS.PROGRESS),
    where("userId", "==", userId),
    where("courseId", "==", courseId),
  );
  const snapshot = await getDocs(q);
  const legacyRecord = snapshot.docs[0];

  return legacyRecord
    ? { id: legacyRecord.id, ...legacyRecord.data() }
    : createEmptyProgress({ userId, courseId });
};

export const saveLessonCompletion = async ({
  progressId,
  userId,
  courseId,
  completedLessons,
  percentComplete,
}) => {
  const payload = {
    userId,
    courseId,
    completedLessons: normalizeCompletedLessons(completedLessons),
    percentComplete,
    updatedAt: serverTimestamp(),
  };

  if (!progressId) {
    const documentId = getProgressDocumentId({ userId, courseId });
    return createDocument(COLLECTIONS.PROGRESS, {
      ...payload,
      createdAt: serverTimestamp(),
    }, documentId);
  }

  await updateDocument(COLLECTIONS.PROGRESS, progressId, payload);
  return { id: progressId, ...payload };
};

export const getProgressByCourse = async (courseId) => {
  assertFirebaseReady();
  const q = query(collection(db, COLLECTIONS.PROGRESS), where("courseId", "==", courseId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};
