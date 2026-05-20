import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import CoursePlayer from "../components/player/CoursePlayer";
import CoursePlayerSkeleton from "../components/player/skeletons/CoursePlayerSkeleton";

import { hasFirebaseConfig } from "../firebase/config";
import { useAuth } from "../hooks/useAuth";
import { useCourseDetails } from "../hooks/useCourseDetails";
import { useCourseAccess } from "../hooks/useCourseAccess";

import {
  getCourseProgress,
  saveLessonCompletion,
} from "../services/progressService";
import {
  calculateProgressPercent,
  toggleCompletedLesson,
} from "../features/courses/courseProgress";
import {
  flattenCourseLessons,
  getLocalizedValue,
  isFreeCourse,
} from "../utils/courseHelpers";

const localProgressKey = (userId, courseId) =>
  `trade-progress-${userId}-${courseId}`;

const CoursePlayerPage = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const { profile, loading: authLoading } = useAuth();

  const { course, loading } = useCourseDetails(courseId);

  const [progressRecord, setProgressRecord] = useState({
    id: null,
    completedLessons: [],
    percentComplete: 0,
  });

  // Centralized access check (subscription or standalone course)
  const { canAccess: enrolled } = useCourseAccess(course);

  const allLessons = useMemo(
    () => flattenCourseLessons(course).lessons,
    [course],
  );

  useEffect(() => {
    if (authLoading || loading || !course) return;
    if (!enrolled) {
      toast.error("You need to be enrolled to access this course.");
      navigate(`/course/${courseId}`, { replace: true });
    }
  }, [authLoading, course, courseId, enrolled, loading, navigate]);

  useEffect(() => {
    const loadProgress = async () => {
      if (!courseId) return;

      if (!hasFirebaseConfig) {
        const raw = localStorage.getItem(
          localProgressKey(profile?.uid || "demo", courseId),
        );
        if (raw) {
          setProgressRecord(JSON.parse(raw));
        }
        return;
      }

      if (!profile?.uid) return;

      try {
        const dbProgress = await getCourseProgress({
          userId: profile.uid,
          courseId,
        });
        setProgressRecord({
          id: dbProgress.id || null,
          completedLessons: dbProgress.completedLessons || [],
          percentComplete: dbProgress.percentComplete || 0,
        });
      } catch (error) {
        toast.error(error.message || "Could not load progress");
      }
    };

    loadProgress();
  }, [courseId, profile?.uid]);

  const handleLessonComplete = async (lessonId) => {
    if (!lessonId) return;

    const completedLessons = toggleCompletedLesson(
      progressRecord.completedLessons,
      lessonId,
    );
    const percentComplete = calculateProgressPercent(
      completedLessons,
      allLessons.length,
    );

    const updatedRecord = {
      ...progressRecord,
      completedLessons,
      percentComplete,
    };

    setProgressRecord(updatedRecord);

    if (!hasFirebaseConfig) {
      localStorage.setItem(
        localProgressKey(profile?.uid || "demo", courseId),
        JSON.stringify(updatedRecord),
      );
      toast.success("Progress updated");
      return;
    }

    if (!profile?.uid) return;

    try {
      const result = await saveLessonCompletion({
        progressId: progressRecord.id,
        userId: profile.uid,
        courseId,
        completedLessons,
        percentComplete,
      });
      setProgressRecord((prev) => ({
        ...prev,
        id: result.id || prev.id,
      }));
      toast.success("Progress updated");
    } catch (error) {
      toast.error(error.message || "Could not save progress");
    }
  };

  if (loading) {
    return (
      <motion.section
        className="mx-auto max-w-7xl px-4 py-8 md:px-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <CoursePlayerSkeleton />
      </motion.section>
    );
  }

  if (!course) {
    return (
      <section className="p-8">
        <div className="glass-card p-6">
          <p className="text-brand-muted">Course not found.</p>
          <Link className="btn-secondary mt-4 inline-flex" to="/dashboard">
            Return to Dashboard
          </Link>
        </div>
      </section>
    );
  }

  return (
    <motion.section
      className="mx-auto max-w-7xl px-4 py-8 md:px-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold md:text-3xl">
            {getLocalizedValue(course.title)}
          </h1>
          <p className="mt-1 text-sm text-brand-muted">
            {progressRecord.percentComplete}% completed
          </p>
        </div>
        <Link to="/dashboard" className="btn-secondary text-sm">
          Back to Dashboard
        </Link>
      </div>

      <CoursePlayer
        course={course}
        courseId={courseId}
        initialLessonId={lessonId || allLessons[0]?.id}
        completedLessons={progressRecord.completedLessons}
        onLessonComplete={handleLessonComplete}
        enrolled={enrolled}
      />
    </motion.section>
  );
};

export default CoursePlayerPage;
