import { motion } from "framer-motion";
import {
  BookOpen,
  CircleDollarSign,
  GraduationCap,
  LockOpen,
} from "lucide-react";
import CourseCard from "../components/CourseCard";
import FeatureCard from "../components/FeatureCard";
import HeroSection from "../components/HeroSection";
import FaqAccordion from "../components/landing/FaqAccordion";
import StatsStrip from "../components/landing/StatsStrip";
import TestimonialsSection from "../components/landing/TestimonialsSection";
import {
  faqItems,
  featureItems,
  landingStats,
  testimonials,
} from "../data/mockData";
import { useCourses } from "../hooks/useCourses";
import {
  fadeInUp,
  pageTransition,
  staggerContainer,
} from "../utils/animations";
import { getCourseId, isFreeCourse } from "../utils/courseHelpers";
import LearnSection from "../components/LearnSection";
const featureIcons = [GraduationCap, BookOpen, CircleDollarSign, LockOpen];

const LandingPage = () => {
  const { allCourses } = useCourses();

  // 🌍 language (you should replace with your real i18n state)
  // 🧠 safe fallback + structure compatibility
  const safeCourses = Array.isArray(allCourses) ? allCourses : [];
  const featuredCourses = safeCourses.slice(0, 3);
  return (
    <motion.div
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      <HeroSection />
      <StatsStrip stats={landingStats} />

      {/* FEATURES */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8 ">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="space-y-8"
        >
          <motion.div variants={fadeInUp}>
            <h2 className="section-title">Why Traders Choose Us</h2>
            <p className="section-copy mt-3 max-w-2xl">
              A conversion-optimized learning experience built for serious skill
              development and long-term consistency.
            </p>
          </motion.div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {featureItems.map((feature, index) => {
              const Icon = featureIcons[index];

              return (
                <FeatureCard
                  key={feature.title}
                  icon={Icon}
                  title={feature.title}
                  description={feature.description}
                />
              );
            })}
          </div>
        </motion.div>
      </section>

      {/* COURSES */}
      <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="space-y-8"
        >
          <motion.div variants={fadeInUp}>
            <h2 className="section-title">Featured Courses</h2>
            <p className="section-copy mt-3 max-w-2xl">
              Start with our highest-rated programs covering Forex, Crypto, and
              institutional price action.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featuredCourses.map((course) => (
              <CourseCard
                key={getCourseId(course)}
                course={course}
                actionLabel={isFreeCourse(course) ? "Start Free" : "View Course"}
                actionTo={`/course/${getCourseId(course)}`}
              />
            ))}
          </div>
        </motion.div>
      </section>

      <LearnSection />
      <TestimonialsSection testimonials={testimonials} />
      <FaqAccordion items={faqItems} />
    </motion.div>
  );
};

export default LandingPage;
