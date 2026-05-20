import { motion } from "framer-motion";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileText,
  FolderOpen,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import LessonViewer from "./LessonViewer";
import {
  flattenCourseLessons,
  getLessonId,
  getLocalizedValue,
} from "../../utils/courseHelpers";

const CoursePlayer = ({
  course,
  courseId,
  initialLessonId,
  completedLessons = [],
  onLessonComplete,
  enrolled = true,
}) => {
  const navigate = useNavigate();
  const [selectedLessonId, setSelectedLessonId] = useState(initialLessonId);
  const [currentLang, setCurrentLang] = useState("en");
  const [expandedModules, setExpandedModules] = useState(new Set());

  const allLessons = useMemo(() => flattenCourseLessons(course).lessons, [course]);

  useEffect(() => {
    if (initialLessonId) {
      setSelectedLessonId(initialLessonId);
    } else if (!selectedLessonId && allLessons[0]?.id) {
      setSelectedLessonId(allLessons[0].id);
    }
  }, [allLessons, initialLessonId, selectedLessonId]);
  // Find current lesson
  const selectedLesson =
    allLessons.find((l) => l.id === selectedLessonId) || allLessons[0];

  // Get current lesson index
  const currentIndex = allLessons.findIndex((l) => l.id === selectedLesson?.id);
  const hasNext = currentIndex < allLessons.length - 1;
  const hasPrev = currentIndex > 0;

  useEffect(() => {
    if (!selectedLesson?.moduleId) return;
    setExpandedModules((prev) => {
      if (prev.has(selectedLesson.moduleId)) return prev;
      const next = new Set(prev);
      next.add(selectedLesson.moduleId);
      return next;
    });
  }, [selectedLesson?.moduleId]);

  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }
      return next;
    });
  };

  const handleSelectLesson = (lessonId) => {
    setSelectedLessonId(lessonId);
    navigate(`/learn/${courseId}/${lessonId}`, { replace: true });
  };

  const handleNext = () => {
    if (hasNext) {
      const nextLesson = allLessons[currentIndex + 1];
      handleSelectLesson(nextLesson.id);
    }
  };

  const handlePrev = () => {
    if (hasPrev) {
      const prevLesson = allLessons[currentIndex - 1];
      handleSelectLesson(prevLesson.id);
    }
  };

  const handleToggleComplete = () => {
    if (selectedLesson && onLessonComplete) {
      onLessonComplete(selectedLesson.id);
    }
  };

  const isCompleted = (lessonId) => completedLessons.includes(lessonId);

  if (!course) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-brand-muted">
        <FileText className="mb-3 h-12 w-12 opacity-50" />
        <p className="text-lg font-medium">Course Not Found</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col lg:flex-row "
    >
      {/* Sidebar */}
      <div className="flex h-full w-full flex-col border-b border-brand-border lg:w-80 lg:border-b-0 lg:border-r">
        {/* Course Header */}
        <div className="border-b border-brand-border bg-slate-950/50 p-4">
          <h2 className="font-display text-lg font-semibold truncate">
            {getLocalizedValue(course.title) || "Course"}
          </h2>
          <p className="mt-1 text-sm text-brand-muted">
            {completedLessons.length} / {allLessons.length} completed
          </p>
        </div>

        {/* Module/Lesson List */}
        <div className="flex-1 overflow-y-auto p-2">
          {course.modules?.map((module) => {
            const isExpanded = expandedModules.has(module.id);
            const completedInModule =
              module.lessons?.filter((lesson, lessonIndex) =>
                isCompleted(getLessonId(module, lesson, lessonIndex)),
              ).length || 0;
            const totalInModule = module.lessons?.length || 0;

            return (
              <div key={module.id} className="mb-2">
                <button
                  type="button"
                  onClick={() => toggleModule(module.id)}
                  className="flex w-full items-center gap-2 rounded-lg border border-brand-border bg-white/5 px-3 py-2 text-left transition hover:bg-white/10"
                >
                  {isExpanded ? (
                    <ChevronRight className="h-4 w-4 shrink-0 rotate-90 text-brand-muted" />
                  ) : (
                    <ChevronRight className="h-4 w-4 shrink-0 text-brand-muted" />
                  )}
                  <FolderOpen className="h-4 w-4 shrink-0 text-brand-gold" />
                  <span className="flex-1 truncate text-sm font-medium">
                    {getLocalizedValue(module.title) || "Module"}
                  </span>
                  <span className="text-xs text-brand-emerald">
                    {completedInModule}/{totalInModule}
                  </span>
                </button>

                {isExpanded && (
                  <div className="ml-6 mt-1 space-y-1">
                    {module.lessons?.map((lesson, lessonIndex) => {
                      const lessonId = getLessonId(module, lesson, lessonIndex);
                      const isSelected = selectedLesson?.id === lessonId;
                      const done = isCompleted(lessonId);

                      return (
                        <button
                          key={lessonId}
                          type="button"
                          onClick={() => handleSelectLesson(lessonId)}
                          className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition ${
                            isSelected
                              ? "border-brand-softEmerald bg-brand-emerald/10"
                              : "border-transparent hover:border-brand-border hover:bg-white/5"
                          }`}
                        >
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-emerald" />
                          ) : (
                            <Circle className="h-4 w-4 shrink-0 text-brand-muted" />
                          )}
                          <span className="flex-1 truncate">
                            {getLocalizedValue(lesson.title) || "Lesson"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <LessonViewer
          lesson={selectedLesson}
          lang={currentLang}
          onLanguageChange={setCurrentLang}
        />

        {/* Navigation Footer */}
        {selectedLesson && (
          <div className="flex items-center justify-between border-t border-brand-border bg-slate-950/50 p-4">
            <button
              type="button"
              onClick={handlePrev}
              disabled={!hasPrev}
              className={`flex items-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm transition ${
                hasPrev ? "hover:bg-white/10" : "cursor-not-allowed opacity-50"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>

            <button
              type="button"
              onClick={handleToggleComplete}
              className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                isCompleted(selectedLesson?.id)
                  ? "border border-brand-border bg-white/5 text-brand-muted hover:bg-white/10"
                  : "btn-primary"
              }`}
            >
              {isCompleted(selectedLesson?.id) ? "Completed" : "Mark Complete"}
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={!hasNext}
              className={`flex items-center gap-2 rounded-lg border border-brand-border px-4 py-2 text-sm transition ${
                hasNext ? "hover:bg-white/10" : "cursor-not-allowed opacity-50"
              }`}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default CoursePlayer;
