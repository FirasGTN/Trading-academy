import { FileText } from "lucide-react";
import BlockRenderer from "./BlockRenderer";
import { getLocalizedValue } from "../../utils/courseHelpers";

/**
 * CoursePlayerPreview - Student view preview of lesson content
 * @param {Object} props
 * @param {Object} props.lesson - The lesson object with content blocks
 * @param {string} props.lang - Current language code
 */
const CoursePlayerPreview = ({ lesson, lang = "en" }) => {
  if (!lesson) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-brand-muted">
        <FileText className="mb-3 h-12 w-12 opacity-50" />
        <p className="text-lg font-medium">No Lesson Selected</p>
        <p className="text-sm">Select a lesson from the sidebar</p>
      </div>
    );
  }

  const title = getLocalizedValue(lesson.title, lang);
  const localizedContent = getLocalizedValue(lesson.content, lang);
  const contentBlocks = Array.isArray(localizedContent)
    ? localizedContent
    : typeof localizedContent === "string" && localizedContent
      ? [{ id: "paragraph-1", type: "paragraph", text: localizedContent }]
      : Array.isArray(lesson.content)
        ? lesson.content
        : [];

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-brand-border bg-slate-950/50 p-4">
        <h1 className="font-display text-2xl font-semibold">
          {title || "Untitled Lesson"}
        </h1>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {contentBlocks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-brand-muted">
              <FileText className="mb-3 h-10 w-10 opacity-50" />
              <p className="text-lg font-medium">No Content Yet</p>
              <p className="text-sm">This lesson is empty. Check back later.</p>
            </div>
          ) : (
            contentBlocks.map((block, index) => (
              <BlockRenderer
                key={block.id || index}
                block={block}
                lang={lang}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default CoursePlayerPreview;
