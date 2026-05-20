import { useEffect, useMemo, useState } from "react";
import { flattenCourseLessons, getCourseId } from "../utils/courseHelpers";
import { normalizeCourse } from "../features/courses/courseModel";
import { hasFirebaseConfig } from "../firebase/config";
import { mockCourses } from "../data/courseData";
import { getCourseById } from "../services/courseService";

export const useCourseDetails = (courseId) => {
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!courseId) return;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!hasFirebaseConfig) {
          const localCourse =
            mockCourses.find((item) => getCourseId(item) === courseId) || null;
          setCourse(localCourse ? normalizeCourse(localCourse) : null);
          return;
        }
        const data = await getCourseById(courseId);
        setCourse(data ? normalizeCourse(data) : null);
      } catch (err) {
        setError(err.message || "Could not load course details.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [courseId]);

  const flattened = useMemo(() => {
    if (!course) return { lessons: [], totalCount: 0, hasModules: false };
    return flattenCourseLessons(course);
  }, [course]);

  return { course, flattened, loading, error };
};
