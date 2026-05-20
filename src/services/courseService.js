import {
  arrayUnion,
  doc,
  getDoc,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { db } from "../firebase/config";
import {
  createDocument,
  deleteDocument,
  getCollection,
  getDocumentById,
  updateDocument,
} from "./firestoreService";
import { assertFirebaseReady } from "./firebaseGuard";

export const listCourses = async ({ category, difficulty } = {}) => {
  const constraints = [];
  if (category && category !== "All") {
    constraints.push(where("category", "==", category));
  }
  if (difficulty && difficulty !== "All") {
    constraints.push(where("difficulty", "==", difficulty));
  }
  return getCollection(COLLECTIONS.COURSES, constraints);
};

export const getCourseById = async (courseId) =>
  getDocumentById(COLLECTIONS.COURSES, courseId);

export const createCourse = async (payload) =>
  createDocument(COLLECTIONS.COURSES, {
    progress: payload.progress || {},
    ...payload,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

export const editCourse = async (courseId, payload) =>
  updateDocument(COLLECTIONS.COURSES, courseId, {
    ...payload,
    updatedAt: serverTimestamp(),
  });

export const removeCourse = async (courseId) =>
  deleteDocument(COLLECTIONS.COURSES, courseId);

export const addModuleToCourse = async (courseId, module) => {
  assertFirebaseReady();
  const courseRef = doc(db, COLLECTIONS.COURSES, courseId);
  const courseSnap = await getDoc(courseRef);
  const course = courseSnap.data();
  const modules = course.modules || [];
  const newModules = [...modules, module];
  await updateDoc(courseRef, {
    modules: newModules,
    updatedAt: serverTimestamp(),
  });
};

export const updateLessonInCourse = async (
  courseId,
  moduleIndex,
  lessonIndex,
  lesson,
) => {
  assertFirebaseReady();
  const courseRef = doc(db, COLLECTIONS.COURSES, courseId);
  await updateDoc(courseRef, {
    [`modules.${moduleIndex}.lessons.${lessonIndex}`]: lesson,
    updatedAt: serverTimestamp(),
  });
};

export const getFeaturedCourses = async () => {
  const courses = await listCourses();
  return courses.slice(0, 3);
};

export const isUserEnrolled = async ({ userId, courseId }) => {
  assertFirebaseReady();
  const profile = await getDoc(doc(db, COLLECTIONS.USERS, userId));
  if (!profile.exists()) return false;
  const enrolledCourses = profile.data().enrolledCourses || [];
  return enrolledCourses.includes(courseId);
};
