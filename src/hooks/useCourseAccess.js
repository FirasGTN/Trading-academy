import { useMemo } from "react";
import { useAuth } from "./useAuth";
import { canAccessCourseById } from "../services/accessService";

/**
 * Hook wrapper around centralized access logic.
 *
 * Usage:
 *   const { canAccess, accessReason } = useCourseAccess(course);
 */
export const useCourseAccess = (course) => {
  const { profile } = useAuth();

  const canAccess = useMemo(() => {
    if (!course) return false;
    return canAccessCourseById({ user: profile, course, courseId: course.id });
  }, [course, profile]);

  return { canAccess };
};
