import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronRight,
  FileText,
  Plus,
  SidebarCloseIcon,
  SidebarOpenIcon,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { getLessonId } from "../../utils/courseHelpers";

const CourseSidebar = ({
  course,
  selectedModuleId,
  selectedLessonId,
  currentLang,
  onSelectModule,
  onSelectLesson,
  onAddModule,
  onAddLesson,
  onDeleteModule,
  onDeleteLesson,
  readOnly = false,
}) => {
  // Track which modules are expanded; default-expand the selected one
  const [expandedModules, setExpandedModules] = useState(() => {
    const set = new Set();
    if (selectedModuleId) set.add(selectedModuleId);
    return set;
  });
  const [isSideBarClose, setisSideBarClose] = useState(false);
  const toggleExpand = (moduleId) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      next.has(moduleId) ? next.delete(moduleId) : next.add(moduleId);
      return next;
    });
  };

  const handleSelectModule = (moduleId) => {
    toggleExpand(moduleId);
    onSelectModule(moduleId);
  };

  const handleSelectLesson = (moduleId, lessonId) => {
    onSelectModule(moduleId);
    onSelectLesson(lessonId);
  };

  const getLessonName = (lesson) =>
    lesson.title?.[currentLang] || lesson.title?.en || "Untitled lesson";

  const getModuleName = (module) =>
    module.title?.[currentLang] || module.title?.en || "Untitled module";

  if (isSideBarClose) {
    return (
      <SidebarOpenIcon
        className="text-slate-500 w-4 cursor-pointer absolute top-4 left-4"
        onClick={() => setisSideBarClose(false)}
      />
    );
  } else {
    return (
      <aside className="w-60 flex-shrink-0 flex flex-col border-r border-slate-800 ">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2.5 border-b border-slate-800">
          <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Modules
          </span>
          <SidebarCloseIcon
            className="text-slate-500 w-4 cursor-pointer"
            onClick={() => setisSideBarClose(true)}
          />
        </div>

        {/* Module list */}
        <div className="flex-1 overflow-y-auto py-1">
          {course.modules.length === 0 && (
            <p className="text-xs text-slate-600 text-center mt-8 px-4">
              No modules yet. Add one below.
            </p>
          )}

          {course.modules.map((module) => {
            const isExpanded = expandedModules.has(module.id);
            const isActiveModule = selectedModuleId === module.id;

            return (
              <div key={module.id} className="mb-0.5">
                {/* Module row */}
                <div
                  className={`group flex items-center gap-1.5 px-3 py-1.5 cursor-pointer select-none transition-colors ${
                    isActiveModule ? "bg-slate-800/80" : "hover:bg-slate-900"
                  }`}
                  onClick={() => handleSelectModule(module.id)}
                >
                  <ChevronRight
                    className={`w-3 h-3 text-slate-400 flex-shrink-0 transition-transform duration-150 ${
                      isExpanded ? "rotate-90" : ""
                    }`}
                  />
                  <span className="flex-1 min-w-0 text-[13px] font-medium text-slate-300 truncate">
                    {getModuleName(module)}
                  </span>
                  <span className="text-[11px] text-slate-500 flex-shrink-0">
                    {module.lessons.length}
                  </span>
                  {!readOnly && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteModule(module.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-400 transition-all"
                      title="Delete module"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Lessons list */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      key="lessons"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <div className="pl-5 pr-2 pb-1">
                        {module.lessons.map((lesson, lessonIndex) => {
                          const lessonId = getLessonId(
                            module,
                            lesson,
                            lessonIndex,
                          );
                          const isActiveLesson = selectedLessonId === lessonId;
                          return (
                            <div
                              key={lessonId}
                              className={`group flex items-center gap-1.5 px-2 py-1 rounded-lg cursor-pointer my-0.5 transition-colors ${
                                isActiveLesson
                                  ? "bg-blue-950"
                                  : "hover:bg-slate-900"
                              }`}
                              onClick={() =>
                                handleSelectLesson(module.id, lessonId)
                              }
                            >
                              <FileText
                                className={`w-3 h-3 flex-shrink-0 ${
                                  isActiveLesson
                                    ? "text-blue-400"
                                    : "text-slate-400"
                                }`}
                              />
                              <span
                                className={`flex-1 min-w-0 text-[12px] truncate ${
                                  isActiveLesson
                                    ? "text-blue-300 font-medium"
                                    : "text-slate-400"
                                }`}
                              >
                                {getLessonName(lesson)}
                              </span>
                              {lesson.isFreePreview && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-emerald-950 text-emerald-400 flex-shrink-0">
                                  Free
                                </span>
                              )}
                              {!readOnly && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteLesson(module.id, lessonId);
                                  }}
                                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-400 hover:text-red-400 transition-all flex-shrink-0"
                                  title="Delete lesson"
                                >
                                  <Trash2 className="w-2.5 h-2.5" />
                                </button>
                              )}
                            </div>
                          );
                        })}

                        {/* Add lesson */}
                        {!readOnly && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddLesson(module.id);
                            }}
                            className="flex items-center gap-1 px-2 py-1 w-full text-left text-[11px] text-slate-600 hover:text-slate-400 rounded-lg hover:bg-slate-900 transition-colors mt-0.5"
                          >
                            <Plus className="w-3 h-3" />
                            Add lesson
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        {/* Footer: add module */}
        {!readOnly && (
          <div className="px-3 py-3 border-t border-slate-800">
            <button
              onClick={onAddModule}
              className="flex items-center justify-center gap-1.5 w-full px-3 py-2 text-xs text-slate-400 border border-dashed border-slate-700 rounded-lg hover:bg-slate-900 hover:text-slate-300 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add module
            </button>
          </div>
        )}
      </aside>
    );
  }
};

export default CourseSidebar;
