import { motion } from "framer-motion";
import { BookOpen, Eye, Edit3, Save, Upload } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";

import CourseSidebar from "./CourseSidebar";
import CoursePlayerPreview from "../player/CoursePlayerPreview";
import LessonContentEditor from "./LessonContentEditor";
import ImportJsonModal from "./ImportJsonModal";

import {
  generateId,
  getLessonId,
  prepareForFirestore,
} from "../../utils/courseHelpers";
import { assertCourseCanBeSaved } from "../../features/courses/courseValidation";
import { LANGUAGES } from "../../utils/blockTemplates";

const CourseManagementEditor = ({ initialCourse, onSave, onCancel }) => {
  const [course, setCourse] = useState(
    initialCourse || {
      id: "",
      title: { en: "", fr: "", ar: "" },
      description: { en: "", fr: "", ar: "" },
      price: 0,
      currency: "USD",
      level: "beginner",
      category: "forex",
      thumbnail: "",
      languages: ["en", "fr", "ar"],
      modules: [],
    },
  );

  const [selectedModuleId, setSelectedModuleId] = useState(null);
  const [selectedLessonId, setSelectedLessonId] = useState(null);
  const [currentLang, setCurrentLang] = useState("en");
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [importOpen, setImportOpen] = useState(false);

  // -----------------------------
  // Derived state
  // -----------------------------
  const selectedModule = course.modules.find((m) => m.id === selectedModuleId);
  const selectedLesson = selectedModule?.lessons.find(
    (lesson, lessonIndex) =>
      getLessonId(selectedModule, lesson, lessonIndex) === selectedLessonId,
  );

  // -----------------------------
  // Course field updates
  // -----------------------------
  const handleCourseFieldChange = (field, lang, value) => {
    setCourse((prev) => ({
      ...prev,
      [field]: { ...prev[field], [lang]: value },
    }));
  };

  const handleMetaChange = (field, value) => {
    setCourse((prev) => ({ ...prev, [field]: value }));
  };

  // -----------------------------
  // Modules
  // -----------------------------
  const handleAddModule = () => {
    const newModule = {
      id: generateId("module"),
      title: { en: "", fr: "", ar: "" },
      lessons: [],
    };
    setCourse((prev) => ({ ...prev, modules: [...prev.modules, newModule] }));
    setSelectedModuleId(newModule.id);
    setSelectedLessonId(null);
  };

  const handleDeleteModule = (moduleId) => {
    setCourse((prev) => ({
      ...prev,
      modules: prev.modules.filter((m) => m.id !== moduleId),
    }));
    if (selectedModuleId === moduleId) {
      setSelectedModuleId(null);
      setSelectedLessonId(null);
    }
  };

  const handleSelectModule = (moduleId) => {
    setSelectedModuleId(moduleId);
    const module = course.modules.find((m) => m.id === moduleId);
    setSelectedLessonId(
      module?.lessons?.[0] ? getLessonId(module, module.lessons[0], 0) : null,
    );
  };

  // -----------------------------
  // Lessons
  // -----------------------------
  const handleAddLesson = (moduleId) => {
    const newLesson = {
      id: generateId("lesson"),
      title: { en: "", fr: "", ar: "" },
      slug: "",
      isFreePreview: false,
      content: [],
    };
    setCourse((prev) => ({
      ...prev,
      modules: prev.modules.map((mod) =>
        mod.id === moduleId
          ? { ...mod, lessons: [...mod.lessons, newLesson] }
          : mod,
      ),
    }));
    setSelectedModuleId(moduleId);
    setSelectedLessonId(newLesson.id);
  };

  const handleDeleteLesson = (moduleId, lessonId) => {
    setCourse((prev) => ({
      ...prev,
      modules: prev.modules.map((mod) =>
        mod.id === moduleId
          ? {
              ...mod,
              lessons: mod.lessons.filter(
                (lesson, lessonIndex) =>
                  getLessonId(mod, lesson, lessonIndex) !== lessonId,
              ),
            }
          : mod,
      ),
    }));
    if (selectedLessonId === lessonId) setSelectedLessonId(null);
  };

  const handleLessonChange = (updatedLesson) => {
    setCourse((prev) => ({
      ...prev,
      modules: prev.modules.map((mod) =>
        mod.id === selectedModuleId
          ? {
              ...mod,
              lessons: mod.lessons.map((lesson, lessonIndex) =>
                getLessonId(mod, lesson, lessonIndex) === selectedLessonId
                  ? updatedLesson
                  : lesson,
              ),
            }
          : mod,
      ),
    }));
  };

  // -----------------------------
  // Validation & save
  // -----------------------------
  const handleSave = async () => {
    setSaving(true);
    try {
      const validCourse = assertCourseCanBeSaved(course);
      const cleaned = prepareForFirestore(validCourse);
      await onSave(cleaned);
      toast.success("Course saved successfully");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleImportJson = (jsonString) => {
    try {
      const imported = JSON.parse(jsonString);

      // Support top-level array (mockCourseData format) or single course object
      const raw = Array.isArray(imported)
        ? imported[0]
        : imported.mockCourseData
          ? imported.mockCourseData[0]
          : imported;

      if (!raw.title || typeof raw.title !== "object") {
        throw new Error("Invalid JSON: Missing or invalid title object");
      }
      if (!Array.isArray(raw.modules)) {
        throw new Error("Invalid JSON: modules must be an array");
      }
      if (raw.modules.some((m) => !Array.isArray(m.lessons))) {
        throw new Error("Invalid JSON: Each module must have lessons array");
      }

      // Converts { en: "...", fr: "...", ar: "..." } content into a content block array
      const normalizeContent = (content) => {
        if (Array.isArray(content)) return content;
        if (typeof content === "string") {
          return [
            {
              type: "paragraph",
              text: { en: content, fr: content, ar: content },
            },
          ];
        }
        if (content && typeof content === "object") {
          return [{ type: "paragraph", text: content }];
        }
        return [];
      };

      const normalized = {
        ...raw,
        languages: raw.languages || ["en", "fr", "ar"],
        price: raw.price || 0,
        currency: raw.currency || "USD",
        level: raw.level || "beginner",
        category: raw.category || "general",
        thumbnail: raw.thumbnail || "",
        modules: raw.modules.map((module) => ({
          ...module,
          id: module.id || generateId("module"),
          title: module.title || { en: "", fr: "", ar: "" },
          lessons: module.lessons.map((lesson) => ({
            ...lesson,
            id: lesson.id || generateId("lesson"),
            title: lesson.title || { en: "", fr: "", ar: "" },
            slug: lesson.slug || "",
            isFreePreview: lesson.isFreePreview || false,
            content: normalizeContent(lesson.content),
          })),
        })),
      };

      setCourse(normalized);
      setImportOpen(false);
      toast.success("Course imported successfully");

      if (normalized.modules.length > 0) {
        setSelectedModuleId(normalized.modules[0].id);
        if (normalized.modules[0].lessons.length > 0) {
          setSelectedLessonId(normalized.modules[0].lessons[0].id);
        }
      }
    } catch (error) {
      toast.error(`Import failed: ${error.message}`);
    }
  };

  // -----------------------------
  // Breadcrumb helpers
  // -----------------------------
  const moduleName =
    selectedModule?.title?.[currentLang] ||
    selectedModule?.title?.en ||
    "Untitled module";
  const lessonName =
    selectedLesson?.title?.[currentLang] ||
    selectedLesson?.title?.en ||
    "Untitled lesson";

  // -----------------------------
  // Render
  // -----------------------------
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col flex-1 h-full overflow-hidden bg-brand-secbg"
    >
      {/* ── TOP BAR ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3 px-4 py-2.5 border-b border-brand-border bg-brand-bg flex-shrink-0">
        {/* Left: icon + title */}
        <div className="flex items-center gap-2.5 flex-1 ">
          <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-brand-emerald/20 flex-shrink-0">
            <BookOpen className="w-3.5 h-3.5 text-brand-emerald" />
          </div>
          <input
            value={course.title?.[currentLang] || ""}
            onChange={(e) =>
              handleCourseFieldChange("title", currentLang, e.target.value)
            }
            className="min-w-32 bg-transparent text-sm font-medium text-brand-text placeholder:text-brand-muted outline-none"
            placeholder="Course title…"
          />
        </div>

        {/* Right: lang + actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <select
            value={currentLang}
            onChange={(e) => setCurrentLang(e.target.value)}
            className="text-xs px-2 py-1.5 rounded-lg border border-brand-border bg-brand-card text-brand-muted cursor-pointer outline-none hover:text-brand-text transition-colors"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.code.toUpperCase()}
              </option>
            ))}
          </select>

          <button
            onClick={() => setPreviewMode((p) => !p)}
            className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border transition-colors ${
              previewMode
                ? "border-brand-emerald bg-brand-emerald/20 text-brand-softEmerald hover:bg-brand-emerald/30"
                : "border-brand-border bg-brand-card text-brand-muted hover:text-brand-text hover:border-brand-emerald"
            }`}
          >
            {previewMode ? (
              <Edit3 className="w-3 h-3" />
            ) : (
              <Eye className="w-3 h-3" />
            )}
            {previewMode ? "Edit" : "Preview"}
          </button>

          {onCancel && (
            <button
              onClick={onCancel}
              className="text-xs px-3 py-1.5 rounded-lg border border-brand-border text-brand-muted hover:text-brand-text hover:border-brand-gold transition-colors"
            >
              Cancel
            </button>
          )}

          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-brand-border bg-brand-card text-brand-muted hover:text-brand-text hover:border-brand-emerald transition-colors flex-shrink-0"
            title="Import course from JSON"
          >
            <Upload className="w-3 h-3" />
            Import
          </button>

          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-brand-emerald hover:bg-brand-softEmerald text-brand-bg font-semibold transition-colors disabled:opacity-50"
          >
            <Save className="w-3 h-3" />
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>

      {importOpen && (
        <ImportJsonModal
          onClose={() => setImportOpen(false)}
          onImport={handleImportJson}
        />
      )}

      {/* ── META BAR ────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-2 border-b border-brand-border bg-brand-bg/50 flex-shrink-0 overflow-x-auto">
        <MetaField label="Price">
          <input
            type="number"
            value={course.price}
            onChange={(e) => handleMetaChange("price", e.target.value)}
            className="custom-input-text w-16  [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />
        </MetaField>

        <MetaField>
          <select
            value={course.currency}
            onChange={(e) => handleMetaChange("currency", e.target.value)}
            className="custom-select "
          >
            <option>USD</option>
            <option>EUR</option>
            <option>TND</option>
          </select>
        </MetaField>

        <MetaDivider />

        <MetaField label="Level">
          <select
            value={course.level}
            onChange={(e) => handleMetaChange("level", e.target.value)}
            className="custom-select"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </MetaField>

        <MetaDivider />

        <MetaField label="Category">
          <input
            value={course.category}
            onChange={(e) => handleMetaChange("category", e.target.value)}
            className="custom-input-text w-24"
            placeholder="Category…"
          />
        </MetaField>

        <MetaDivider />

        <MetaField label="Thumbnail">
          <input
            value={course.thumbnail}
            onChange={(e) => handleMetaChange("thumbnail", e.target.value)}
            className="custom-input-text w-32"
            placeholder="Image URL…"
          />
        </MetaField>
      </div>

      {/* ── BODY ────────────────────────────────────────────────── */}
      <div className="flex flex-1 h-1/2 relative">
        {/* ── SIDEBAR ─────────────────────────────────────────── */}
        <CourseSidebar
          course={course}
          selectedModuleId={selectedModuleId}
          selectedLessonId={selectedLessonId}
          currentLang={currentLang}
          onSelectModule={handleSelectModule}
          onSelectLesson={setSelectedLessonId}
          onAddModule={handleAddModule}
          onAddLesson={handleAddLesson}
          onDeleteModule={handleDeleteModule}
          onDeleteLesson={handleDeleteLesson}
        />

        {/* ── EDITOR ──────────────────────────────────────────── */}
        <div className="flex flex-col flex-1 min-w-0">
          {selectedLesson ? (
            <>
              {/* Editor header: breadcrumb */}
              <div className="px-4 py-2.5 border-b border-brand-border">
                <div className="flex items-center gap-1.5 text-xs text-brand-muted min-w-0">
                  <span className="truncate">{moduleName}</span>
                  <span className="opacity-40">/</span>
                  <span className="text-brand-text font-medium truncate">
                    {lessonName}
                  </span>
                </div>
              </div>

              {/* Lesson content: editor vs preview */}
              <div className="flex-1 overflow-y-auto">
                {previewMode ? (
                  <CoursePlayerPreview
                    lesson={selectedLesson}
                    lang={currentLang}
                  />
                ) : (
                  <LessonContentEditor
                    lesson={selectedLesson}
                    onChange={handleLessonChange}
                    currentLang={currentLang}
                  />
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center gap-3 text-brand-muted">
              <div className="w-10 h-10 rounded-xl border border-dashed border-brand-border flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <p className="text-sm">Select a lesson to edit</p>
              <p className="text-xs text-brand-muted/60">
                Or add a module and lesson from the sidebar
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ── Small helpers ──────────────────────────────────────────────────────────────

const MetaField = ({ label, children }) => (
  <div className="flex items-center gap-1.5 flex-shrink-0">
    {label && (
      <span className="text-[11px] text-brand-muted whitespace-nowrap">
        {label}
      </span>
    )}
    {children}
  </div>
);

const MetaDivider = () => (
  <div className="w-px h-4 bg-brand-border flex-shrink-0" />
);

export default CourseManagementEditor;
