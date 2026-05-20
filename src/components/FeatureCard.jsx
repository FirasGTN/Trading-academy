import { motion } from "framer-motion";
import { fadeInUp } from "../utils/animations";

const FeatureCard = ({ icon: Icon, title, description }) => (
  <motion.div
    variants={fadeInUp}
    className="glass-card h-full rounded-2xl p-6 transition duration-300 hover:border-brand-softEmerald/40"
  >
    <div className="inline-flex rounded-xl border border-brand-border bg-white/5 p-3">
      <Icon className="h-5 w-5 text-brand-emerald" />
    </div>
    <h3 className="mt-4 font-display text-xl font-semibold">{title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-brand-muted">{description}</p>
  </motion.div>
);

export default FeatureCard;
