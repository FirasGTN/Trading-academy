import { isFreeCourse } from "../utils/courseHelpers";

/**
 * Centralized access rules.
 *
 * Access is granted if:
 *  - user purchased the course directly (purchasedCourses includes courseId)
 *  - OR user has an active subscription whose plan is allowed by the course access
 *  - OR legacy fallback: user.enrolledCourses includes courseId (until migrated)
 *  - OR the course is marked free (demo mode)
 */
export const canAccessCourse = ({ user, course }) => {
  if (!course) return false;

  const courseId = course.id;
  if (!courseId) return false;

  if (isFreeCourse(course)) return true;

  // No user => no access
  if (!user) return false;

  const purchasedCourses = Array.isArray(user.purchasedCourses)
    ? user.purchasedCourses
    : [];

  if (purchasedCourses.includes(courseId)) return true;

  const subscription = user.subscription;
  if (
    subscription?.status === "active" &&
    typeof subscription.plan === "string" &&
    Array.isArray(course?.access?.subscriptionPlans)
  ) {
    if (course.access.subscriptionPlans.includes(subscription.plan))
      return true;
  }

  // Legacy fallback (backward compatibility)
  const legacyEnrolled = Array.isArray(user.enrolledCourses)
    ? user.enrolledCourses
    : [];

  if (legacyEnrolled.includes(courseId)) return true;

  return false;
};

export const canAccessCourseById = ({ user, course, courseId }) => {
  if (course?.id && course.id !== courseId) {
    // Caller passed course with mismatched id; fall through to course itself.
  }
  const resolvedCourse = course?.id ? course : { ...course, id: courseId };
  return canAccessCourse({ user, course: resolvedCourse });
};
