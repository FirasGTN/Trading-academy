import { getLocalizedText, normalizeCourse } from "./courseModel";

export const validateCourseForSave = (course) => {
  const normalized = normalizeCourse(course);
  const errors = [];

  if (!getLocalizedText(normalized.title, "en").trim()) {
    errors.push("English title is required.");
  }

  if (!normalized.modules.length) {
    errors.push("Add at least one module.");
  }

  normalized.modules.forEach((module, moduleIndex) => {
    if (!getLocalizedText(module.title, "en").trim()) {
      errors.push(`Module ${moduleIndex + 1} needs an English title.`);
    }

    if (!module.lessons.length) {
      errors.push(`Module ${moduleIndex + 1} needs at least one lesson.`);
    }

    module.lessons.forEach((lesson, lessonIndex) => {
      const hasTitle = getLocalizedText(lesson.title, "en").trim();
      const hasContent = Array.isArray(lesson.content) && lesson.content.length > 0;
      if (!hasTitle && !hasContent) {
        errors.push(`Lesson ${lessonIndex + 1} in module ${moduleIndex + 1} needs a title or content.`);
      }
    });
  });

  return {
    valid: errors.length === 0,
    errors,
    course: normalized,
  };
};

export const assertCourseCanBeSaved = (course) => {
  const result = validateCourseForSave(course);
  if (!result.valid) {
    throw new Error(result.errors[0]);
  }
  return result.course;
};
