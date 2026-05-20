import React, { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const faqData = [
  {
    question: "What is Sponsory?",
    answer:
      "Sponsory is a creative branding agency helping startups and new brands build strong identities and digital presence fast and affordably.",
  },
  {
    question: "How long does branding take?",
    answer:
      "Most projects are delivered within 7–14 days depending on revisions.",
  },
  {
    question: "What files do I receive?",
    answer:
      "You receive a full logo package: PNG, SVG, PDF, brand colors, fonts, and optional social media assets.",
  },
  {
    question: "Do you offer revisions?",
    answer:
      "Yes. Every plan includes revisions. The number depends on your package.",
  },
  {
    question: "Do you work with international clients?",
    answer: "Yes, Sponsory works with clients worldwide.",
  },
  {
    question: "What will I earn?",
    answer:
      "Maximize your profits while saving time and effort with our platform.",
  },
  {
    question: "How fast can I get started?",
    answer:
      "Sign up and start seeing results within minutes—no delays, no setup headaches.",
  },
  {
    question: "Do I need any technical skills?",
    answer:
      "Absolutely not! Our platform is designed for everyone, even if you're not tech-savvy.",
  },
  {
    question: "Can I scale my business?",
    answer:
      "Yes! Grow from a single project to hundreds without worrying about limits.",
  },
  {
    question: "How secure is my data?",
    answer:
      "Your data is encrypted and stored safely with top-notch security standards.",
  },
  {
    question: "What support can I expect?",
    answer:
      "Get premium support with fast response times and expert guidance whenever you need it.",
  },
  {
    question: "Can I cancel anytime?",
    answer:
      "Yes! You have full control. Pause or cancel without hidden fees or penalties.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Experience the platform risk-free and explore all features before committing.",
  },
  {
    question: "How do I track my progress?",
    answer:
      "Use our dashboard to monitor performance, revenue, and growth in real time.",
  },
  {
    question: "What makes this platform different?",
    answer:
      "We combine innovation, simplicity, and efficiency to help you grow faster than ever.",
  },
];

const  FaqAccordion = ({ id = "faq" }) => {
  const [openIndex, setOpenIndex] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const sectionRef = useRef(null);

  const handleToggle = () => {
    if (isExpanded) {
      sectionRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
    setIsExpanded((prev) => !prev);
  };

  return (
    <motion.section
      ref={sectionRef}
      className="relative mx-auto max-w-7xl px-4 py-20 md:px-8"
      id={id}
      aria-labelledby={`${id}-heading`}
      role="region"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      viewport={{ once: false, amount: isExpanded ? 0 : 0 }}
    >
      <h2
        id={`${id}-heading`}
        className="text-4xl font-bold text-center text-material-on-surface mb-16"
      >
        Frequently Asked Questions
      </h2>

      {/* FAQ list wrapper */}
      <div className="relative ">
        <motion.div
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="overflow-hidden relative"
        >
          <div className="space-y-6 pb-16 z-0">
            {(isExpanded ? faqData : faqData.slice(0, 4)).map((item, index) => {
              const isOpen = index === openIndex;
              const panelId = `${id}-panel-${index}`;
              const buttonId = `${id}-button-${index}`;

              return (
                <div
                  key={index}
                  className={`rounded-2xl bg-material-primary/10 p-5 backdrop-blur-2xl transition ${index === 3 && !isExpanded ? "blur-md" : ""}`}
                >
                  <button
                    type="button"
                    id={buttonId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    className="flex items-center justify-between w-full text-left"
                  >
                    <h5 className="text-xl font-medium text-material-on-surface">
                      {item.question}
                    </h5>

                    <motion.span
                      animate={{ rotate: isOpen ? 45 : 0 }}
                      transition={{ duration: 0.25 }}
                      className="shrink-0 ml-4"
                    >
                      <svg
                        className="w-6 h-6 text-material-on-surface"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M6 12h12M12 6v12"
                        />
                      </svg>
                    </motion.span>
                  </button>

                  <AnimatePresence>
                    {isOpen && (
                      <motion.div
                        id={panelId}
                        role="region"
                        aria-labelledby={buttonId}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.35 }}
                        className="overflow-hidden"
                      >
                        <p className="text-material-on-surface/80 mt-4 text-base leading-6">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* ── Gradient blur fade ── */}
          {/* <AnimatePresence>
            {!isExpanded && openIndex !== 3 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none "
              >
                <motion.div
                  initial={{ "--mask-stop": "50%" }}
                  animate={{ "--mask-stop": "0%" }}
                  exit={{ "--mask-stop": "100%" }}
                  transition={{ duration: 0.7, ease: "easeInOut" }}
                  className="absolute inset-0 backdrop-blur-md"
                  style={{
                    WebkitMaskImage:
                      "linear-gradient(to bottom, transparent var(--mask-stop), black 50%)",
                    maskImage:
                      "linear-gradient(to bottom, transparent var(--mask-stop), black 50%)",
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence> */}
        </motion.div>

        {/* Toggle button */}
        <div
          className={`flex justify-center py-3 bg-background sticky bottom-0 left-0 right-0 -mt-16 `}
        >
          <motion.button
            onClick={handleToggle}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-2 px-8 py-3 rounded-full font-semibold text-sm
                         bg-brand-emerald text-white shadow-lg
                         hover:brightness-110 transition-all duration-200"
          >
            <motion.span
              animate={{ rotate: isExpanded ? 180 : 0 }}
              transition={{ duration: 0.35 }}
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </motion.span>
            {isExpanded ? "Show less" : "Show all questions"}
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}

export default FaqAccordion;
