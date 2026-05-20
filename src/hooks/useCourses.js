import { useEffect, useMemo, useState } from "react";
import { hasFirebaseConfig } from "../firebase/config";
import { mockCourses } from "../data/courseData";
import { listCourses } from "../services/courseService";
import { getLocalizedValue } from "../utils/courseHelpers";
import { normalizeCourse } from "../features/courses/courseModel";

export const useCourses = ({ search = "", category = "All", difficulty = "All" } = {}) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        if (!hasFirebaseConfig) {
          setCourses(mockCourses.map(normalizeCourse));
          return;
        }
        const data = await listCourses({ category, difficulty });
        setCourses(data.map(normalizeCourse));
      } catch (err) {
        setError(err.message || "Failed to load courses.");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [category, difficulty]);

  const filtered = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    return courses.filter((course) => {
      const categoryOk = category === "All" || course.category === category;
      const difficultyOk = difficulty === "All" || course.difficulty === difficulty;
      const keywordOk =
        !keyword ||
        [
          getLocalizedValue(course.title),
          getLocalizedValue(course.description),
          course.category,
          course.difficulty || course.level,
        ]
          .join(" ")
          .toLowerCase()
          .includes(keyword);
      return categoryOk && difficultyOk && keywordOk;
    });
  }, [category, courses, difficulty, search]);

  const categories = useMemo(() => {
    const unique = new Set(courses.map((item) => item.category).filter(Boolean));
    return ["All", ...Array.from(unique)];
  }, [courses]);

  return { courses: filtered, allCourses: courses, categories, loading, error };
};
