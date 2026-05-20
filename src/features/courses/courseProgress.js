import { EMPTY_PROGRESS } from "./constants";

const safeDocPart = (value) => String(value || "").replace(/\//g, "_");

export const getProgressDocumentId = ({ userId, courseId }) =>
  `${safeDocPart(userId)}_${safeDocPart(courseId)}`;

export const createEmptyProgress = ({ userId, courseId } = {}) => ({
  ...EMPTY_PROGRESS,
  userId,
  courseId,
});

export const normalizeCompletedLessons = (completedLessons = []) =>
  Array.from(new Set(Array.isArray(completedLessons) ? completedLessons.filter(Boolean) : []));

export const calculateProgressPercent = (completedLessons = [], totalLessons = 0) => {
  if (!totalLessons) return 0;
  return Math.min(
    100,
    Math.max(0, Math.round((normalizeCompletedLessons(completedLessons).length / totalLessons) * 100)),
  );
};

export const toggleCompletedLesson = (completedLessons = [], lessonId) => {
  if (!lessonId) return normalizeCompletedLessons(completedLessons);

  const completedSet = new Set(normalizeCompletedLessons(completedLessons));
  if (completedSet.has(lessonId)) {
    completedSet.delete(lessonId);
  } else {
    completedSet.add(lessonId);
  }
  return Array.from(completedSet);
};

export const getNextIncompleteLessonId = (lessons = [], completedLessons = []) => {
  const completedSet = new Set(normalizeCompletedLessons(completedLessons));
  return lessons.find((lesson) => !completedSet.has(lesson.id))?.id || lessons[0]?.id || "lesson-1";
};
