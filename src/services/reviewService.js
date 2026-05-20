import { collection, getDocs, query, serverTimestamp, where } from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { db } from "../firebase/config";
import { createDocument } from "./firestoreService";
import { assertFirebaseReady } from "./firebaseGuard";

export const addReview = async ({ userId, courseId, rating, review, studentName }) => {
  assertFirebaseReady();
  return createDocument(COLLECTIONS.REVIEWS, {
    userId,
    courseId,
    rating,
    review,
    studentName,
    createdAt: serverTimestamp(),
  });
};

export const listReviewsByCourse = async (courseId) => {
  assertFirebaseReady();
  const q = query(collection(db, COLLECTIONS.REVIEWS), where("courseId", "==", courseId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};
