import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import CourseCard from "../components/CourseCard";
import { useAuth } from "../hooks/useAuth";
import { useCourses } from "../hooks/useCourses";
import { useWishlist } from "../hooks/useWishlist";
import { pageTransition } from "../utils/animations";
import { getCourseId, isFreeCourse } from "../utils/courseHelpers";

const difficulties = ["All", "Beginner", "Intermediate", "Advanced"];

const CoursesPage = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const { profile, isAuthenticated } = useAuth();
  const { courses, categories, loading, error } = useCourses({ search, category, difficulty });
  const { wishlist, toggleWishlist } = useWishlist(profile?.uid);

  const emptyMessage = useMemo(() => {
    if (loading) return "Loading courses...";
    if (error) return error;
    return "No courses match this filter yet.";
  }, [error, loading]);

  return (
    <motion.section
      className="mx-auto max-w-7xl px-4  pt-36 pb-8 md:px-8"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      <div className="mb-8">
        <h1 className="section-title">Trading Courses</h1>
        <p className="section-copy mt-3 max-w-2xl">
          Explore practical, strategy-focused programs designed for measurable progress in live markets.
        </p>
      </div>

      <div className="glass-card mb-8 grid gap-4 p-4 md:grid-cols-[1fr_auto_auto]">
        <label className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search courses, categories, difficulty..."
            className="w-full rounded-xl border border-brand-border bg-slate-950/40 py-3 pl-10 pr-3 text-sm text-brand-text outline-none transition focus:border-brand-softEmerald"
          />
        </label>
        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
          className="rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-sm text-brand-text outline-none"
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <select
          value={difficulty}
          onChange={(event) => setDifficulty(event.target.value)}
          className="rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3 text-sm text-brand-text outline-none"
        >
          {difficulties.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>

      {courses.length ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <CourseCard
              key={getCourseId(course)}
              course={course}
              actionLabel={isFreeCourse(course) ? "Start Free" : "Enroll"}
              actionTo={`/course/${getCourseId(course)}`}
              wishlist={wishlist.includes(getCourseId(course))}
              onWishlistToggle={isAuthenticated ? () => toggleWishlist(getCourseId(course)) : undefined}
            />
          ))}
        </div>
      ) : (
        <div className="glass-card rounded-2xl p-8 text-center text-brand-muted">{emptyMessage}</div>
      )}
    </motion.section>
  );
};

export default CoursesPage;
