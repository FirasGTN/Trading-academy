import {
  motion,
  useMotionValue,
  useTransform,
  useScroll,
  useSpring,
} from "framer-motion";
import { useEffect } from "react";
import video from "../backgroundV1.mp4";
import { Link } from "react-router-dom";

const HeroSection = () => {
  // Raw mouse position
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(50);

  // Smooth mouse movement
  const smoothX = useSpring(mouseX, {
    stiffness: 50,
    damping: 20,
  });

  const smoothY = useSpring(mouseY, {
    stiffness: 50,
    damping: 20,
  });

  const { scrollY } = useScroll();

  // Scale on scroll
  const scale = useTransform(scrollY, [0, 500], [1, 1.15]);

  // Mouse controls object-position
  const objectPosX = useTransform(smoothX, [0, 100], [30, 70]);

  // Scroll + mouse control Y position
  const scrollObjectY = useTransform(scrollY, [0, 500], [50, 40]);

  const objectPosY = useTransform(
    [smoothY, scrollObjectY],
    ([mouse, scroll]) => scroll + (mouse - 50) * 1,
  );

  const objectPosition = useTransform(
    [objectPosX, objectPosY],
    ([x, y]) => `${x}% ${y}%`,
  );

  useEffect(() => {
    const handleMouseMove = (e) => {
      const xPercent = (e.clientX / window.innerWidth) * 100;
      const yPercent = (e.clientY / window.innerHeight) * 100;

      mouseX.set(xPercent);
      mouseY.set(yPercent);
    };

    window.addEventListener("mousemove", handleMouseMove);

    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <section className="relative overflow-hidden ">
      <motion.video
        // initial={{ objectPosition: "0% 0%" }}
        animate={{ "--pos": "35% 50%" }}
        transition={{ duration: 1.7 , delay : 1.7}}
        autoPlay
        muted
        playsInline
        style={{
          objectPosition,
          scale,
        }}
        className="absolute vi h-full w-full  object-cover opacity-80 pointer-events-none will-change-transform "
      >
        <source src={video} type="video/mp4" />
      </motion.video>

      <div className="h-svh inset-0 bg-gradient-to-t from-black to-black/50  flex  justify-center items-center backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, delay: 0.8 }}
          className="max-w-4xl space-y-8 px-4"
        >
       

          <h1 className="max-w-lg md:max-w-xl mx-auto text-4xl md:text-6xl font-semibold leading-tight uppercase text-center">
            Your Journey to Market Mastery Starts Here
            <br />
            {/* <span className="text-blue-500">Starts Here</span> */}
          </h1>

          <p className="text-gray-400 text-lg text-center max-w-lg mx-auto leading-relaxed">
            From technical analysis to risk management, gain the
            institutional-grade skills needed to navigate Forex, Crypto, and
            Stocks with confidence.
          </p>

          <div className="flex flex-col sm:flex-row sm:justify-center gap-4">
            <Link className="btn-primary text-white" to={"/learn"}>
              Start Learning Now
            </Link>
            <Link className="btn-secondary" to={"/courses"}>View Courses</Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
