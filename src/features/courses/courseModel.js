import { COURSE_LANGUAGES, DEFAULT_LANGUAGE } from "./constants";

export const generateCourseId = (prefix = "id") =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

export const createLocalizedField = (defaultValue = "") =>
  COURSE_LANGUAGES.reduce((field, language) => {
    field[language.code] = defaultValue;
    return field;
  }, {});

export const getLocalizedText = (
  value,
  language = DEFAULT_LANGUAGE,
  fallbackLanguage = DEFAULT_LANGUAGE,
) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value;
  if (typeof value !== "object") return "";

  return value[language] || value[fallbackLanguage] || value.en || "";
};

export const getCourseId = (course) => course?.id || course?.courseId || "";

export const getModuleId = (module, moduleIndex = 0) =>
  module?.id || `module-${moduleIndex + 1}`;

export const getLessonId = (module, lesson, lessonIndex = 0) =>
  lesson?.id || `${getModuleId(module)}-lesson-${lessonIndex + 1}`;

export const normalizeLesson = (lesson = {}, module, lessonIndex = 0) => ({
  ...lesson,
  id: getLessonId(module, lesson, lessonIndex),
  title:
    lesson.title && typeof lesson.title === "object"
      ? lesson.title
      : createLocalizedField(lesson.title || ""),
  content: normalizeLessonContent(lesson.content),
});

export const normalizeModule = (module = {}, moduleIndex = 0) => {
  const normalizedModule = {
    ...module,
    id: getModuleId(module, moduleIndex),
    title:
      module.title && typeof module.title === "object"
        ? module.title
        : createLocalizedField(module.title || ""),
  };

  return {
    ...normalizedModule,
    lessons: Array.isArray(module.lessons)
      ? module.lessons.map((lesson, lessonIndex) =>
          normalizeLesson(lesson, normalizedModule, lessonIndex),
        )
      : [],
  };
};

export const normalizeLessonContent = (content) => {
  if (Array.isArray(content)) return content;
  if (typeof content === "string") {
    return content.trim()
      ? [{ id: "paragraph-1", type: "paragraph", text: createLocalizedField(content) }]
      : [];
  }
  if (content && typeof content === "object") {
    return [{ id: "paragraph-1", type: "paragraph", text: content }];
  }
  return [];
};

export const normalizeCourse = (course = {}) => {
  const source = course || {};

  return {
  ...source,
  id: getCourseId(source),
  title:
    source.title && typeof source.title === "object"
      ? source.title
      : createLocalizedField(source.title || ""),
  description:
    source.description && typeof source.description === "object"
      ? source.description
      : createLocalizedField(source.description || ""),
  price: Number(source.price || 0),
  languages: Array.isArray(source.languages)
    ? source.languages
    : COURSE_LANGUAGES.map((language) => language.code),
  modules: Array.isArray(source.modules)
    ? source.modules.map(normalizeModule)
    : [],
  };
};

export const flattenCourseLessons = (course, language = DEFAULT_LANGUAGE) => {
  const normalizedCourse = normalizeCourse(course);
  const lessons = normalizedCourse.modules.flatMap((module, moduleIndex) =>
    module.lessons.map((lesson, lessonIndex) => ({
      ...lesson,
      id: getLessonId(module, lesson, lessonIndex),
      lessonIndex,
      moduleIndex,
      moduleId: module.id,
      moduleTitle: getLocalizedText(module.title, language),
    })),
  );

  return {
    lessons,
    totalCount: lessons.length,
    hasModules: normalizedCourse.modules.length > 0,
  };
};

export const isFreeCourse = (course) =>
  Boolean(course) && Number(course.price || 0) <= 0;
