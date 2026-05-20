import {
  createLocalizedField,
  flattenCourseLessons as flattenNormalizedCourseLessons,
  getCourseId as getNormalizedCourseId,
  getLessonId as getNormalizedLessonId,
  getLocalizedText,
  isFreeCourse as isNormalizedFreeCourse,
  normalizeCourse,
} from "../features/courses/courseModel";

/**
 * Course Management Helper Functions
 * Compatibility layer around the normalized course domain.
 */

// Generate unique IDs
export const generateId = (prefix = "id") =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

// Create empty multi-language field
export const createMultiLangField = (defaultValue = "") =>
  createLocalizedField(defaultValue);

// Create empty course structure
export const createEmptyCourse = () => ({
  id: "",
  title: createMultiLangField(),
  description: createMultiLangField(),
  modules: [],
});

// Create empty module
export const createEmptyModule = () => ({
  id: generateId("module"),
  title: createMultiLangField(),
  lessons: [],
});

// Create empty lesson
export const createEmptyLesson = () => ({
  id: generateId("lesson"),
  title: createMultiLangField(),
  content: [],
});

// State update helpers
export const updateCourseField = (course, field, lang, value) => ({
  ...course,
  [field]: {
    ...course[field],
    [lang]: value,
  },
});

export const updateModuleField = (course, moduleIndex, field, lang, value) => ({
  ...course,
  modules: course.modules.map((mod, idx) =>
    idx === moduleIndex
      ? { ...mod, [field]: { ...mod[field], [lang]: value } }
      : mod,
  ),
});

export const updateLessonField = (
  course,
  moduleIndex,
  lessonIndex,
  field,
  lang,
  value,
) => ({
  ...course,
  modules: course.modules.map((mod, modIdx) =>
    modIdx === moduleIndex
      ? {
          ...mod,
          lessons: mod.lessons.map((lesson, lessonIdx) =>
            lessonIdx === lessonIndex
              ? { ...lesson, [field]: { ...lesson[field], [lang]: value } }
              : lesson,
          ),
        }
      : mod,
  ),
});

// Block manipulation helpers
export const addBlock = (lesson, block) => ({
  ...lesson,
  content: [...lesson.content, block],
});

export const removeBlock = (lesson, blockIndex) => ({
  ...lesson,
  content: lesson.content.filter((_, idx) => idx !== blockIndex),
});

export const updateBlock = (lesson, blockIndex, updatedBlock) => ({
  ...lesson,
  content: lesson.content.map((block, idx) =>
    idx === blockIndex ? { ...block, ...updatedBlock } : block,
  ),
});

export const reorderBlocks = (lesson, fromIndex, toIndex) => {
  const newContent = [...lesson.content];
  const [removed] = newContent.splice(fromIndex, 1);
  newContent.splice(toIndex, 0, removed);
  return { ...lesson, content: newContent };
};

export const tableRowToArray = (row) => {
  if (Array.isArray(row)) return row;
  if (!row || typeof row !== "object") return [];

  const cells = row.cells && typeof row.cells === "object" ? row.cells : row;
  return Object.entries(cells)
    .sort(([a], [b]) => {
      const aIndex = Number(String(a).replace(/^c/, ""));
      const bIndex = Number(String(b).replace(/^c/, ""));
      return aIndex - bIndex;
    })
    .map(([, value]) => value);
};

export const tableRowToFirestore = (row) => ({
  cells: tableRowToArray(row).reduce((cells, value, index) => {
    cells[`c${index}`] = value;
    return cells;
  }, {}),
});

export const normalizeTableRows = (rows = []) =>
  Array.isArray(rows) ? rows.map(tableRowToArray) : [];

// Table manipulation helpers
export const addTableRow = (block, lang) => {
  const cols = block.headers?.[lang]?.length || 0;
  const newRow = Array(cols).fill("");
  const rows = normalizeTableRows(block.rows?.[lang]);
  return {
    ...block,
    rows: {
      ...block.rows,
      [lang]: [...rows, newRow],
    },
  };
};

export const removeTableRow = (block, lang, rowIndex) => ({
  ...block,
  rows: {
    ...block.rows,
    [lang]: normalizeTableRows(block.rows?.[lang]).filter(
      (_, idx) => idx !== rowIndex,
    ),
  },
});

export const updateTableCell = (block, lang, rowIndex, colIndex, value) => ({
  ...block,
  rows: {
    ...block.rows,
    [lang]: normalizeTableRows(block.rows?.[lang]).map((row, idx) =>
      idx === rowIndex
        ? row.map((cell, cIdx) => (cIdx === colIndex ? value : cell))
        : row,
    ),
  },
});

export const addTableColumn = (block, lang, headerName = "Column") => ({
  ...block,
  headers: {
    ...block.headers,
    [lang]: [...(block.headers[lang] || []), headerName],
  },
  rows: {
    ...block.rows,
    [lang]: normalizeTableRows(block.rows?.[lang]).map((row) => [
      ...row,
      "",
    ]),
  },
});

// List manipulation helpers
export const addListItem = (block, lang) => ({
  ...block,
  items: {
    ...block.items,
    [lang]: [...(block.items[lang] || []), ""],
  },
});

export const removeListItem = (block, lang, itemIndex) => ({
  ...block,
  items: {
    ...block.items,
    [lang]: block.items[lang].filter((_, idx) => idx !== itemIndex),
  },
});

export const updateListItem = (block, lang, itemIndex, value) => ({
  ...block,
  items: {
    ...block.items,
    [lang]: block.items[lang].map((item, idx) =>
      idx === itemIndex ? value : item,
    ),
  },
});

// Firestore-ready JSON preparation - FIXED to preserve block arrays!
export const prepareForFirestore = (course) => {
  const cleaned = { ...course };

  // Remove empty modules/lessons while preserving block arrays
  cleaned.modules = cleaned.modules
    .filter((mod) => mod.lessons?.length > 0)
    .map((mod) => ({
      ...mod,
      lessons: mod.lessons
        .filter(
          (lesson) =>
            Object.values(lesson.title || {}).some((v) => v?.trim()) ||
            (Array.isArray(lesson.content) && lesson.content.length > 0),
        )
        .map((lesson) => ({
          ...lesson,
          title: lesson.title || createMultiLangField(),
          // FIXED: Preserve content array as-is - no flattening!
          content: Array.isArray(lesson.content)
            ? lesson.content.map((block) => {
                if (block?.type !== "table") return block;

                return {
                  ...block,
                  rows: Object.entries(block.rows || {}).reduce(
                    (rows, [lang, langRows]) => {
                      rows[lang] = normalizeTableRows(langRows).map(
                        tableRowToFirestore,
                      );
                      return rows;
                    },
                    {},
                  ),
                };
              })
            : [],
        })),
    }));

  return cleaned;
};

// Get value with fallback
export const getLocalizedValue = (field, lang = "en") =>
  getLocalizedText(field, lang);

export const isFreeCourse = (course) =>
  isNormalizedFreeCourse(course);

export const getCourseId = (course) => getNormalizedCourseId(course);

export const getLessonId = (module, lesson, lessonIndex) =>
  getNormalizedLessonId(module, lesson, lessonIndex);

export const getModuleLessonId = (course, moduleId, lesson) => {
  const module = (course?.modules || []).find((item) => item.id === moduleId);
  const lessonIndex = (module?.lessons || []).indexOf(lesson);
  return getLessonId(module, lesson, Math.max(lessonIndex, 0));
};

// Flatten course modules to lessons array (for lists, counts, progress)
export const flattenCourseLessons = (course, lang = "en") =>
  flattenNormalizedCourseLessons(course, lang);

export const normalizeCourseShape = (course) => normalizeCourse(course);

// Create course with publishing metadata
export const createCourseWithMetadata = (course = {}) => ({
  ...course,
  status: course.status || "draft",
  version: course.version || 0,
  updatedAt: course.updatedAt || Date.now(),
});

// Publishing actions (immutable)
export const saveDraft = (course) => ({
  ...course,
  status: "draft",
  updatedAt: Date.now(),
});

export const publishCourse = (course) => ({
  ...course,
  status: "published",
  version: (course.version || 0) + 1,
  updatedAt: Date.now(),
});

export const unpublishCourse = (course) => ({
  ...course,
  status: "draft",
  updatedAt: Date.now(),
});
