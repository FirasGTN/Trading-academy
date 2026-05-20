import { motion } from "framer-motion";
import { CheckCircle2, PlayCircle, Star } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProgressBar from "../components/ProgressBar";
import { hasFirebaseConfig } from "../firebase/config";
import { useAuth } from "../hooks/useAuth";
import { useCourseDetails } from "../hooks/useCourseDetails";
import { addReview, listReviewsByCourse } from "../services/reviewService";
import { enrollFreeCourse, listOrdersByUser } from "../services/orderService";
import { useCourseAccess } from "../hooks/useCourseAccess";
import { formatCurrency } from "../utils/format";

import { pageTransition } from "../utils/animations";
import {
  getLocalizedValue,
  flattenCourseLessons,
  isFreeCourse,
} from "../utils/courseHelpers";

const CourseDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { course, loading, error } = useCourseDetails(id);
  const { isAuthenticated, profile } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [reviewText, setReviewText] = useState("");
  const [rating, setRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [enrollmentState, setEnrollmentState] = useState(null);
  const [checkingEnrollment, setCheckingEnrollment] = useState(false);

  const { canAccess } = useCourseAccess(course);

  const enrolled = canAccess;

  const { lessons: allLessons, totalCount } = flattenCourseLessons(course);

  const firstLesson = allLessons?.[0]?.id;
  const freeCourse = isFreeCourse(course);

  useEffect(() => {
    if (
      !hasFirebaseConfig ||
      !id ||
      freeCourse ||
      !isAuthenticated ||
      !profile?.uid
    ) {
      setEnrollmentState(null);
      return;
    }

    const loadEnrollmentState = async () => {
      setCheckingEnrollment(true);
      try {
        const orders = await listOrdersByUser(profile.uid);
        const courseOrders = orders.filter((order) => order.courseId === id);

        if (courseOrders.some((o) => o.paymentStatus === "pending")) {
          setEnrollmentState("pending");
          return;
        }
        if (courseOrders.some((o) => o.paymentStatus === "paid")) {
          setEnrollmentState("paid");
          return;
        }
        if (courseOrders.some((o) => o.paymentStatus === "failed")) {
          setEnrollmentState("failed");
          return;
        }

        setEnrollmentState(null);
      } catch {
        setEnrollmentState(null);
      } finally {
        setCheckingEnrollment(false);
      }
    };

    loadEnrollmentState();
  }, [freeCourse, id, isAuthenticated, profile?.uid]);

  const handleEnroll = async () => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/course/${id}` } });
      return;
    }

    if (enrolled || freeCourse) {
      if (freeCourse && hasFirebaseConfig && profile?.uid && !enrolled) {
        try {
          await enrollFreeCourse({ userId: profile.uid, courseId: id });
        } catch (error) {
          toast.error(error.message || "Could not unlock this free course.");
          return;
        }
      }

      navigate(`/learn/${id}/${firstLesson || "lesson-1"}`);
      return;
    }

    if (!hasFirebaseConfig) {
      toast.success("Demo mode: enrollment simulated successfully.");
      return;
    }

    if (enrollmentState === "pending") {
      toast("Enrollment request already pending.");
      return;
    }

    navigate(`/checkout/${id}`);
  };

  const loadReviews = useCallback(async () => {
    if (!hasFirebaseConfig) return;
    const data = await listReviewsByCourse(id);
    setReviews(data);
  }, [id]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmitting(true);
    try {
      if (!hasFirebaseConfig) {
        toast.success("Demo mode: review captured locally.");
        setReviewText("");
        return;
      }

      await addReview({
        userId: profile.uid,
        courseId: id,
        rating,
        review: reviewText,
        studentName: profile?.name || "Student",
      });

      toast.success("Review submitted");
      setReviewText("");
      await loadReviews();
    } catch (err) {
      toast.error(err.message || "Review submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20 text-brand-muted">
        Loading course...
      </section>
    );
  }

  if (!course) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="glass-card p-8 text-brand-muted">
          {error || "Course not found."}
        </div>
      </section>
    );
  }

  return (
    <motion.section
      className="mx-auto max-w-7xl space-y-10 px-4 py-10 md:px-8"
      initial={pageTransition.initial}
      animate={pageTransition.animate}
      exit={pageTransition.exit}
      transition={pageTransition.transition}
    >
      {/* HERO */}
      <div className="grid gap-8 md:grid-cols-[1.3fr_1fr]">
        <div className="glass-card overflow-hidden">
          <img
            src={course.thumbnail}
            alt={getLocalizedValue(course.title)}
            className="h-80 w-full object-cover md:h-[470px]"
          />
        </div>

        <div className="glass-card p-6">
          <p className="mb-2 text-xs uppercase tracking-wide text-brand-gold">
            {course.category}
          </p>

          <h1 className="font-display text-3xl font-semibold">
            {getLocalizedValue(course.title)}
          </h1>

          <p className="mt-3 text-brand-muted">
            {getLocalizedValue(course.description)}
          </p>

          <div className="mt-4 flex items-center gap-5 text-sm text-brand-muted">
            <span>{totalCount} lessons</span>
            <span className="inline-flex items-center gap-1">
              <Star className="h-4 w-4 text-brand-gold" />
              {course.rating || "4.8"}
            </span>
          </div>

          <p className="mt-5 font-display text-4xl font-semibold text-brand-gold">
            {formatCurrency(course.price)}
          </p>

          <div className="mt-6 space-y-3">
            {!canAccess ? (
              <button
                onClick={handleEnroll}
                disabled={
                  !freeCourse &&
                  (checkingEnrollment || enrollmentState === "pending")
                }
                className="btn-primary w-full disabled:opacity-70"
              >
                {enrollmentState === "pending"
                  ? "Pending Approval"
                  : freeCourse
                    ? "Start Free Course"
                    : "Enroll Now"}
              </button>
            ) : (
              <Link
                className="btn-primary w-full"
                to={`/learn/${id}/${firstLesson}`}
              >
                Continue Learning
              </Link>
            )}

            {canAccess && <ProgressBar value={55} />}
          </div>
        </div>
      </div>

      {/* REVIEWS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h3 className="font-display text-2xl font-semibold">
            Student Reviews
          </h3>

          <div className="mt-4 space-y-4">
            {reviews.length ? (
              reviews.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-brand-border bg-white/5 p-4"
                >
                  <p className="font-medium">{item.studentName}</p>
                  <p className="mt-1 text-sm text-brand-muted">{item.review}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-brand-muted">No reviews yet.</p>
            )}
          </div>
        </div>

        {isAuthenticated && canAccess && (
          <form onSubmit={handleSubmitReview} className="glass-card p-6">
            <h3 className="font-display text-2xl font-semibold">Add Review</h3>

            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="mt-4 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3"
            >
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n}>{n} Stars</option>
              ))}
            </select>

            <textarea
              rows={5}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              className="mt-4 w-full rounded-xl border border-brand-border bg-slate-950/40 px-3 py-3"
            />

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-5 w-full"
            >
              Submit Review
            </button>
          </form>
        )}
      </div>
    </motion.section>
  );
};

export default CourseDetailsPage;
