# Course System Architecture

This folder is the migration home for course-domain logic. UI components should render course state; this layer owns course shape, lesson IDs, language fallback, validation, and progress calculations.

## Current Compatibility Model

The app still supports the existing embedded Firestore course document:

```txt
courses/{courseId}
  title: { en, fr, ar }
  description: { en, fr, ar }
  modules[]
    id
    title: { en, fr, ar }
    lessons[]
      id
      title: { en, fr, ar }
      content[]
```

The compatibility helpers in `src/utils/courseHelpers.js` now delegate core reads to this folder so older pages can migrate gradually.

## Recommended Production Schema

For larger SaaS scale, move from deeply embedded modules and lessons to ordered subcollections:

```txt
courses/{courseId}
  title, description, price, category, level, status, languages
  lessonCount, moduleCount, version, publishedAt, updatedAt

courses/{courseId}/modules/{moduleId}
  title, order, lessonCount

courses/{courseId}/lessons/{lessonId}
  moduleId, title, order, isFreePreview, content, resources

users/{userId}/courseProgress/{courseId}
  completedLessons, percentComplete, lastLessonId, updatedAt
```

Benefits:

- Course list reads stay small and fast.
- Admin lesson edits do not rewrite the entire course document.
- Progress documents become deterministic and easy to secure by user.
- Player screens can read only the course outline plus the active lesson.

## Migration Order

1. Keep rendering from embedded `modules` while normalizing through `courseModel`.
2. Move progress writes to deterministic IDs.
3. Split admin editor state into reducer actions.
4. Add repository methods for outline reads and lesson reads.
5. Move Firestore to subcollections behind the same hook API.
