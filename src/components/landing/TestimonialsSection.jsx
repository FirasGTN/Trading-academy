import { motion } from "framer-motion";
import { Star } from "lucide-react";
import { fadeInUp, staggerContainer } from "../../utils/animations";

const TestimonialsSection = ({ testimonials }) => (
  <section className="mx-auto max-w-7xl px-4 py-20 md:px-8">
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.2 }}
      className="space-y-8"
    >
      <motion.div variants={fadeInUp}>
        <h2 className="section-title">Student Results</h2>
        <p className="section-copy mt-3 max-w-2xl">
          Testimonials from traders who improved strategy clarity, consistency, and confidence.
        </p>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-3">
        {testimonials.map((item) => (
          <motion.div key={item.name} variants={fadeInUp} className="glass-card p-6">
            <div className="mb-4 flex items-center gap-1">
              {Array.from({ length: item.rating }).map((_, index) => (
                <Star key={index} className="h-4 w-4 fill-brand-gold text-brand-gold" />
              ))}
            </div>
            <p className="text-sm leading-relaxed text-brand-muted">{item.review}</p>
            <p className="mt-4 font-medium text-brand-text">{item.name}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  </section>
);

export default TestimonialsSection;
