import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { fadeInUp, staggerContainer } from "../../utils/animations";

const StatsStrip = ({ stats }) => {
  const [marginTop, setMarginTop] = useState("-4rem");

  useEffect(() => {
    const checkMediaQuery = () => {
      const isDesktop = window.matchMedia("(min-width: 768px)").matches;
      setMarginTop(isDesktop ? "-4rem" : "-10rem");
    };

    checkMediaQuery();

    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const handler = (e) => setMarginTop(e.matches ? "-4rem" : "-10rem");

    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  return (
    <motion.section
      initial={{ marginTop: 0 }}
      animate={{ marginTop }}
      transition={{ duration: 0.7, delay: 0.3 }}
      className="mx-auto max-w-6xl px-4 md:px-8"
    >
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
        className="glass-card grid gap-4 p-6 md:grid-cols-3"
      >
        {stats.map((stat) => (
          <motion.div
            key={stat.label}
            variants={fadeInUp}
            className="rounded-xl border border-brand-border bg-white/5 p-4 text-center"
          >
            <p className="font-display text-3xl font-semibold text-brand-softEmerald">
              {stat.value}
            </p>
            <p className="mt-1 text-sm text-brand-muted">{stat.label}</p>
          </motion.div>
        ))}
      </motion.div>
    </motion.section>
  );
};

export default StatsStrip;
