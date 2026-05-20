export const COURSE_LANGUAGES = [
  { code: "en", label: "English", dir: "ltr" },
  { code: "fr", label: "Francais", dir: "ltr" },
  { code: "ar", label: "Arabic", dir: "rtl" },
];

export const DEFAULT_LANGUAGE = "en";

export const COURSE_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  ARCHIVED: "archived",
};

export const COURSE_LEVELS = ["beginner", "intermediate", "advanced"];

export const EMPTY_PROGRESS = {
  id: null,
  completedLessons: [],
  percentComplete: 0,
};
