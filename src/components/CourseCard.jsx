import { motion } from "framer-motion";
import { Bookmark, BookmarkCheck, Clock3, Layers3, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { formatCurrency } from "../utils/format";
import { getLocalizedValue } from "../utils/courseHelpers";

const difficultyClasses = {
  Beginner: "text-emerald-300 bg-emerald-500/10 border-emerald-400/30",
  Intermediate: "text-amber-300 bg-amber-500/10 border-amber-400/30",
  Advanced: "text-rose-300 bg-rose-500/10 border-rose-400/30",
};

const CourseCard = ({
  course,
  actionLabel = "Enroll",
  actionTo,
  onAction,
  wishlist = false,
  onWishlistToggle,
}) => {
  // ✅ NEW: compute modules & lessons
  const modulesCount = course.modules?.length || 0;

  const lessonsCount =
    course.modules?.reduce((total, module) => {
      return total + (module.lessons?.length || 0);
    }, 0) || 0;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.24 }}
      className="glass-card overflow-hidden"
    >
      <img
        src={course.thumbnail}
        alt={getLocalizedValue(course.title)}
        className="h-48 w-full object-cover transition duration-500 hover:scale-105"
      />

      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            {/* ✅ localized title */}
            <h3 className="font-display text-xl font-semibold">
              {getLocalizedValue(course.title)}
            </h3>

            {/* ✅ localized description */}
            <p className="mt-2 line-clamp-2 text-sm text-brand-muted">
              {getLocalizedValue(course.description)}
            </p>
          </div>

          {onWishlistToggle && (
            <button
              onClick={onWishlistToggle}
              type="button"
              className="rounded-lg border border-brand-border p-2 transition hover:bg-white/10"
              aria-label="Toggle wishlist"
            >
              {wishlist ? (
                <BookmarkCheck className="h-4 w-4 text-brand-gold" />
              ) : (
                <Bookmark className="h-4 w-4 text-brand-muted" />
              )}
            </button>
          )}
        </div>

        {/* tags */}
        <div className="flex flex-wrap gap-2">
          <span
            className={`rounded-full border px-3 py-1 text-xs font-medium ${
              difficultyClasses[course.difficulty || course.level] ||
              "text-brand-muted bg-white/5 border-brand-border"
            }`}
          >
            {course.difficulty || course.level}
          </span>

          <span className="rounded-full border border-brand-border bg-white/5 px-3 py-1 text-xs text-brand-muted">
            {course.category}
          </span>
        </div>

        {/* stats */}
        <div className="flex items-center gap-4 text-xs text-brand-muted">
          <span className="inline-flex items-center gap-1">
            <Layers3 className="h-4 w-4" />
            {modulesCount} Modules
          </span>

          <span className="inline-flex items-center gap-1">
            <Layers3 className="h-4 w-4" />
            {lessonsCount} Lessons
          </span>

          <span className="inline-flex items-center gap-1">
            <Clock3 className="h-4 w-4" />
            Self paced
          </span>

          <span className="inline-flex items-center gap-1">
            <Star className="h-4 w-4 text-brand-gold" />
            {course.rating || "4.8"}
          </span>
        </div>

        {/* price + action */}
        <div className="flex items-center justify-between">
          <p className="font-display text-2xl font-semibold text-brand-gold">
            {formatCurrency(course.price)}
          </p>

          {actionTo ? (
            <Link to={actionTo} className="btn-primary px-4 py-2 text-sm">
              {actionLabel}
            </Link>
          ) : (
            <button
              type="button"
              className="btn-primary px-4 py-2 text-sm"
              onClick={onAction}
            >
              {actionLabel}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default CourseCard;
