import { FileText, Globe } from "lucide-react";
import { motion } from "framer-motion";
import { useState, useMemo } from "react";
import BlockRenderer from "./BlockRenderer";
import { getLocalizedValue } from "../../utils/courseHelpers";

const LessonViewer = ({ lesson, lang = "en", onLanguageChange }) => {
  const [currentLang, setCurrentLang] = useState(lang);

  const handleLanguageChange = (newLang) => {
    setCurrentLang(newLang);
    onLanguageChange?.(newLang);
  };

  // ✅ localized title
  const title = useMemo(
    () => getLocalizedValue(lesson?.title, currentLang),
    [lesson, currentLang],
  );
  // ✅ normalize content (IMPORTANT)
  const normalizedContent = useMemo(() => {
    if (!lesson?.content) return [];
    
    const localized = getLocalizedValue(lesson.content, currentLang);
    // 👉 CASE 1: already blocks
    if (Array.isArray(localized)) return localized;

    // 👉 CASE 2: string → convert to block
    if (typeof localized === "string") {
      return [
        {
          id: "paragraph-1",
          type: "paragraph",
          text: { [currentLang]: localized, en: localized },
        },
      ];
    }

    return [];
  }, [lesson, currentLang]);

  if (!lesson) {
    return (
      <div className="flex h-full flex-col items-center justify-center text-brand-muted">
        <FileText className="mb-3 h-12 w-12 opacity-50" />
        <p className="text-lg font-medium">No Lesson Selected</p>
        <p className="text-sm">Select a lesson from the sidebar</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`flex h-full flex-col ${
        currentLang === "ar" ? "direction-rtl text-right" : ""
      }`}
    >
      {/* HEADER */}
      <div className="border-b border-brand-border bg-slate-950/50 p-4">
        <div
          className={`flex items-center justify-between ${
            currentLang === "ar" ? "flex-row-reverse" : ""
          }`}
        >
          <h1 className="font-display text-2xl font-semibold">
            {title || "Untitled Lesson"}
          </h1>

          {/* 🌍 LANGUAGE SWITCH */}
          <div className="flex items-center gap-2 rounded-lg border border-brand-border p-1">
            <Globe className="ml-2 h-4 w-4 text-brand-muted" />

            {["en", "fr", "ar"].map((lng) => (
              <button
                key={lng}
                type="button"
                onClick={() => handleLanguageChange(lng)}
                className={`rounded px-2 py-1 text-xs font-medium transition ${
                  currentLang === lng
                    ? "bg-brand-emerald/20 text-brand-softEmerald"
                    : "text-brand-muted hover:text-white"
                }`}
              >
                {lng.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="flex-1 overflow-y-auto p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          {normalizedContent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-brand-muted">
              <FileText className="mb-3 h-10 w-10 opacity-50" />
              <p className="text-lg font-medium">No Content Yet</p>
              <p className="text-sm">This lesson is empty.</p>
            </div>
          ) : (
            normalizedContent.map((block, index) => (
              <BlockRenderer
                key={block.id || index}
                block={block}
                lang={currentLang}
              />
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default LessonViewer;
