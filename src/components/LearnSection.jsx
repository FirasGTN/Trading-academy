import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import CheckoutModal from "./CheckoutModal";

const modules = [
  {
    id: 1,
    title: "Module 1: Trading Fundamentals",
    price: 49,
    lessons: 12,
    description:
      "Learn the basics of financial markets, trading terminology, and how to start trading confidently.",
    features: ["Market Basics", "Trading Platforms", "Risk Basics"],
  },
  {
    id: 2,
    title: "Module 2: Technical Analysis",
    price: 79,
    lessons: 18,
    description:
      "Master chart patterns, support/resistance, indicators, and candlestick strategies.",
    features: ["Candlestick Patterns", "Indicators", "Trend Analysis"],
  },
  {
    id: 3,
    title: "Module 3: Risk Management",
    price: 99,
    lessons: 15,
    description:
      "Learn proper risk management techniques to protect your capital and improve consistency.",
    features: ["Position Sizing", "Stop Loss Strategy", "Psychology"],
  },
  {
    id: 4,
    title: "Module 4: Advanced Strategies",
    price: 149,
    lessons: 20,
    description:
      "Advanced trading setups, market structure, and institutional trading concepts.",
    features: ["Liquidity Concepts", "Market Structure", "Advanced Setups"],
  },
];

const LearnSection = () => {
  const navigate = useNavigate();
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [selectedModule, setSelectedModule] = useState(null);

  const handleSubscribe = (module) => {
    // Open checkout modal instead of navigating
    setSelectedModule({
      id: String(module.id),
      title: module.title,
      price: module.price,
      description: module.description,
      category: "Trading Module",
    });
    setCheckoutModalOpen(true);
  };

  const handleCloseModal = () => {
    setCheckoutModalOpen(false);
    setSelectedModule(null);
  };

  return (
    <>
      <CheckoutModal
        isOpen={checkoutModalOpen}
        onClose={handleCloseModal}
        courseData={selectedModule}
      />
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Learn Trading Step by Step
            </h2>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              Choose the module that fits your trading journey and unlock
              premium educational content.
            </p>
          </motion.div>

          {/* Modules */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {modules.map((module, index) => (
              <motion.div
                key={module.id}
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl hover:shadow-emerald-500/10 hover:border-emerald-500/30 transition-all flex flex-col"
              >
                <h3 className="text-xl font-semibold mb-3">{module.title}</h3>

                <p className="text-slate-400 text-sm mb-4">
                  {module.description}
                </p>

                <div className="mb-4">
                  <span className="text-4xl font-bold text-brand-emerald">
                    ${module.price}
                  </span>
                </div>

                <div className="mb-6">
                  <p className="text-sm text-slate-500 mb-2">
                    {module.lessons} lessons included
                  </p>
                  <ul className="space-y-2">
                    {module.features.map((feature, idx) => (
                      <li
                        key={idx}
                        className="flex items-center text-sm text-slate-300"
                      >
                        <CheckCircle className="w-4 h-4 text-brand-emerald mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => handleSubscribe(module)}
                className="btn-primary"
                >
                  Subscribe Now
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default LearnSection;
