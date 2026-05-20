import { Download } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useCourses } from "../hooks/useCourses";
import {
  flattenCourseLessons,
  getCourseId,
  getLocalizedValue,
} from "../utils/courseHelpers";

const DashboardDownloadsPage = () => {
  const { profile } = useAuth();
  const { allCourses } = useCourses();
  const enrolledIds = profile?.enrolledCourses || [];
  const enrolledCourses = allCourses.filter((course) =>
    enrolledIds.includes(getCourseId(course)),
  );

  const resources = enrolledCourses.flatMap((course) =>
    flattenCourseLessons(course).lessons.flatMap((lesson) =>
      (lesson.resources || []).map((resource) => ({
        ...resource,
        courseTitle: getLocalizedValue(course.title),
        lessonTitle: getLocalizedValue(lesson.title),
      }))
    ),
  );

  return (
    <section className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Downloads</h1>
        <p className="mt-2 text-sm text-brand-muted">Course PDFs, templates, and supplemental resources.</p>
      </div>

      <div className="grid gap-4">
        {resources.length ? (
          resources.map((resource) => (
            <a
              key={`${resource.courseTitle}-${resource.name}`}
              href={resource.url}
              target="_blank"
              rel="noreferrer"
              className="glass-card flex items-center justify-between rounded-2xl p-4 transition hover:border-brand-softEmerald/40"
            >
              <div>
                <p className="font-medium">{resource.name}</p>
                <p className="text-xs text-brand-muted">
                  {resource.courseTitle} - {resource.lessonTitle}
                </p>
              </div>
              <Download className="h-4 w-4 text-brand-softEmerald" />
            </a>
          ))
        ) : (
          <div className="glass-card p-6 text-sm text-brand-muted">
            No downloadable resources available yet.
          </div>
        )}
      </div>
    </section>
  );
};

export default DashboardDownloadsPage;
