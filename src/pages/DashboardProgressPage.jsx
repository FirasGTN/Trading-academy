import { useAuth } from "../hooks/useAuth";
import { useCourses } from "../hooks/useCourses";
import { useUserProgress } from "../hooks/useUserProgress";
import {
  flattenCourseLessons,
  getCourseId,
  getLocalizedValue,
} from "../utils/courseHelpers";

const DashboardProgressPage = () => {
  const { profile } = useAuth();
  const { allCourses } = useCourses();
  const { progressByCourse } = useUserProgress(profile?.uid);
  const enrolledIds = profile?.enrolledCourses || [];

  const rows = enrolledIds.map((courseId) => {
    const course = allCourses.find((item) => getCourseId(item) === courseId);
    const progress = progressByCourse[courseId];
    const { totalCount } = flattenCourseLessons(course);
    return {
      id: courseId,
      title: getLocalizedValue(course?.title) || "Course",
      totalLessons: totalCount,
      completed: progress?.completedLessons?.length || 0,
      percent: progress?.percentComplete || 0,
    };
  });

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Progress</h1>
        <p className="mt-2 text-sm text-brand-muted">Detailed completion status for all enrolled courses.</p>
      </div>

      <div className="glass-card overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-brand-border text-brand-muted">
            <tr>
              <th className="px-5 py-4">Course</th>
              <th className="px-5 py-4">Completed Lessons</th>
              <th className="px-5 py-4">Progress</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((row) => (
                <tr key={row.id} className="border-b border-brand-border/60">
                  <td className="px-5 py-4">{row.title}</td>
                  <td className="px-5 py-4">
                    {row.completed} / {row.totalLessons}
                  </td>
                  <td className="px-5 py-4">{row.percent}%</td>
                </tr>
              ))
            ) : (
              <tr>
                <td className="px-5 py-6 text-brand-muted" colSpan={3}>
                  Enroll in a course to start tracking progress.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default DashboardProgressPage;
