import { motion } from "framer-motion";
import { BookOpenCheck } from "lucide-react";
import { Link } from "react-router-dom";
import ProgressBar from "../components/ProgressBar";
import { useAuth } from "../hooks/useAuth";
import { useCourses } from "../hooks/useCourses";
import { useUserProgress } from "../hooks/useUserProgress";
import { getNextIncompleteLessonId } from "../features/courses/courseProgress";
import {
  flattenCourseLessons,
  getCourseId,
  getLocalizedValue,
} from "../utils/courseHelpers";

const DashboardHomePage = () => {
  const { profile } = useAuth();
  const { allCourses, loading } = useCourses();
  const { progressByCourse } = useUserProgress(profile?.uid);
  const enrolledIds = profile?.enrolledCourses || [];
  const enrolledCourses = allCourses.filter((course) =>
    enrolledIds.includes(getCourseId(course)),
  );

  if (!loading && !enrolledCourses.length) {
    return (
      <div className="glass-card p-8 text-center">
        <BookOpenCheck className="mx-auto h-10 w-10 text-brand-softEmerald" />
        <h1 className="mt-3 font-display text-2xl font-semibold">
          No Courses Yet
        </h1>
        <p className="mt-2 text-brand-muted">
          Enroll in your first trading course to start tracking progress.
        </p>
        <Link to="/courses" className="btn-primary mt-5 inline-flex">
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-5"
    >
      <div>
        <h1 className="font-display text-3xl font-semibold">My Courses</h1>
        <p className="mt-2 text-sm text-brand-muted">
          Track your active courses, completed lessons, and continue where you
          stopped.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {enrolledCourses.map((course) => {
          const courseId = getCourseId(course);
          const progress = progressByCourse[courseId];
          const percent = progress?.percentComplete || 0;
          const completedLessons = progress?.completedLessons?.length || 0;
          const { lessons: allLessons, totalCount: lessonsCount } =
            flattenCourseLessons(course);
          const firstPendingLesson = getNextIncompleteLessonId(
            allLessons,
            progress?.completedLessons,
          );

          return (
            <div key={courseId} className="glass-card overflow-hidden">
              <img
                src={course.thumbnail}
                alt={getLocalizedValue(course.title)}
                className="h-40 w-full object-cover"
              />
              <div className="space-y-4 p-4">
                <h2 className="font-display text-xl font-semibold">
                  {getLocalizedValue(course.title)}
                </h2>
                <ProgressBar value={percent} />
                <p className="text-sm text-brand-muted">
                  {completedLessons} / {lessonsCount} lessons completed
                </p>
                <Link
                  to={`/learn/${courseId}/${firstPendingLesson}`}
                  className="btn-primary w-full text-sm"
                >
                  Continue
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
};

export default DashboardHomePage;
