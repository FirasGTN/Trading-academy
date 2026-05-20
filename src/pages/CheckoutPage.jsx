import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  CreditCard,
  Wallet,
  Upload,
  CheckCircle,
  ArrowLeft,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useCourseDetails } from "../hooks/useCourseDetails";
import { hasFirebaseConfig } from "../firebase/config";
import { formatCurrency } from "../utils/format";
import { pageTransition } from "../utils/animations";
import {
  flattenCourseLessons,
  getLocalizedValue,
  isFreeCourse,
} from "../utils/courseHelpers";
import { uploadImage } from "../services/cloudinaryService";
import { paymentGatewayService } from "../services/paymentGatewayService";
import { D17_CONFIG as d17 } from "../services/d17Service";
import {
  createOrder,
  enrollFreeCourse,
  listOrdersByUser,
  verifyNowPaymentOrder,
} from "../services/orderService";

const CheckoutPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, profile } = useAuth();
  // Check if course data was passed from LearnSection via navigation state
  const passedState = location.state || {};
  const hasPassedCourseData =
    passedState.courseTitle && passedState.coursePrice !== undefined;

  // Use passed data or fetch from Firestore
  const { course: firestoreCourse, loading: courseLoading } = useCourseDetails(
    hasPassedCourseData ? null : courseId,
  );

  // Build course object: prefer passed data, fall back to Firestore data
  const course = useMemo(
    () =>
      hasPassedCourseData
        ? {
            id: courseId,
            title: passedState.courseTitle,
            price: Number(passedState.coursePrice),
            description: passedState.courseDescription || "",
            thumbnail: "/placeholder-course.jpg",
            category: "Trading Module",
            lessonsCount: 0,
          }
        : firestoreCourse,
    [
      courseId,
      firestoreCourse,
      hasPassedCourseData,
      passedState.courseDescription,
      passedState.coursePrice,
      passedState.courseTitle,
    ],
  );
  const { lessons: courseLessons, totalCount: lessonsCount } =
    flattenCourseLessons(course);
  const firstLessonId = courseLessons[0]?.id || "lesson-1";

  // Handle loading state - skip if using passed course data from LearnSection
  const isLoading = !hasPassedCourseData && courseLoading;

  const [method, setMethod] = useState("nowpayments");
  const [pending, setPending] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [screenshotFile, setScreenshotFile] = useState(null);
  const [screenshotPreview, setScreenshotPreview] = useState(null);
  const [existingOrder, setExistingOrder] = useState(null);

  const enrolled = useMemo(
    () => Boolean(profile?.enrolledCourses?.includes(courseId)),
    [courseId, profile?.enrolledCourses],
  );
  const freeCourse = isFreeCourse(course);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/checkout/${courseId}` } });
    }
  }, [isAuthenticated, navigate, courseId]);

  useEffect(() => {
    const unlockFreeCourse = async () => {
      if (!course || !freeCourse || !profile?.uid) return;

      if (hasFirebaseConfig && !enrolled) {
        try {
          await enrollFreeCourse({ userId: profile.uid, courseId });
        } catch (error) {
          toast.error(error.message || "Could not unlock this free course.");
          return;
        }
      }

      toast.success("Free course unlocked.");
      navigate(`/learn/${courseId}/${firstLessonId}`, {
        replace: true,
      });
    };

    unlockFreeCourse();
  }, [
    course,
    courseId,
    enrolled,
    firstLessonId,
    freeCourse,
    navigate,
    profile?.uid,
  ]);

  const checkExistingOrder = useCallback(async () => {
    if (freeCourse || !profile?.uid || !hasFirebaseConfig) return;
    try {
      const orders = await listOrdersByUser(profile.uid);
      const found = orders.find(
        (o) =>
          o.courseId === courseId &&
          (o.paymentStatus === "pending" || o.paymentStatus === "paid"),
      );
      if (found) {
        setExistingOrder(found);
        setPending(true);
        if (found.paymentMethod) setMethod(found.paymentMethod);
      }
    } catch {
      // ignore
    }
  }, [freeCourse, profile?.uid, courseId]);

  useEffect(() => {
    checkExistingOrder();
  }, [checkExistingOrder]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be under 5MB.");
      return;
    }
    setScreenshotFile(file);
    setScreenshotPreview(URL.createObjectURL(file));
  };

  const handleSubmitD17 = async () => {
    if (!screenshotFile) {
      toast.error("Please upload a payment screenshot.");
      return;
    }
    if (!course) return;
    setSubmitting(true);
    try {
      let screenshotUrl = null;
      if (hasFirebaseConfig) {
        const uploadResult = await uploadImage(screenshotFile);
        screenshotUrl = uploadResult.url;
      }
      const created = await createOrder({
        userId: profile.uid,
        courseId,
        amount: course.price,
        paymentMethod: "d17",
        paymentStatus: "pending",
        screenshotUrl,
      });
      setExistingOrder(created);
      toast.success("Payment proof submitted! Awaiting admin approval.");
      window.location.reload(true);
    } catch (err) {
      toast.error(err.message || "Failed to submit order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateNowPaymentSession = async () => {
    if (!course) return;
    setSubmitting(true);
    try {
      const session = await paymentGatewayService.createCheckoutSession({
        provider: "nowpayments",
        amount: course.price,
        courseId,
        userId: profile.uid,
        courseTitle: getLocalizedValue(course.title),
      });
      if (session.invoiceUrl) {
        window.open(session.invoiceUrl, "_blank");
      }
      setExistingOrder({
        id: session.orderId,
        nowPaymentId: session.paymentId,
        nowPaymentInvoiceUrl: session.invoiceUrl,
        courseId,
        paymentMethod: "nowpayments",
        paymentStatus: "pending",
      });
      toast.success("Invoice opened. Pay with crypto and then check status.");
      window.location.reload(true);
    } catch (err) {
      toast.error(err.message || "Failed to create payment session.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckNowPayment = async () => {
    if (!existingOrder?.id) return;
    setVerifying(true);
    try {
      const result = await verifyNowPaymentOrder(existingOrder.id);
      if (result.verified) {
        toast.success("Payment confirmed! You are now enrolled.");
        setExistingOrder(result.order);
      } else {
        toast("Payment still pending. Please try again in a moment.");
      }
    } catch (err) {
      toast.error(err.message || "Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  // Handle loading - skip when using passed data from LearnSection
  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20 text-brand-muted">
        Loading course details...
      </section>
    );
  }

  // Handle no course found - either from Firestore or passed data
  if (!course) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-20 text-brand-muted">
        Course not found.
      </section>
    );
  }

  return (
    <motion.section
      className="mx-auto max-w-7xl px-4 py-10 md:px-8"
      {...pageTransition}
    >
      <button
        onClick={() => navigate(`/course/${courseId}`)}
        className="mb-6 inline-flex items-center gap-2 text-sm text-brand-muted hover:text-brand-text"
      >
        <ArrowLeft className="h-4 w-4" /> Back to course
      </button>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="glass-card overflow-hidden">
          <img
            src={course.thumbnail}
            alt={getLocalizedValue(course.title)}
            className="h-64 w-full object-cover"
          />
          <div className="p-6">
            <p className="mb-1 text-xs uppercase tracking-wide text-brand-gold">
              {course.category}
            </p>
            <h1 className="font-display text-2xl font-semibold">
              {getLocalizedValue(course.title)}
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              {getLocalizedValue(course.description)}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-display text-3xl font-semibold text-brand-gold">
                {formatCurrency(course.price)}
              </span>
              <span className="text-sm text-brand-muted">
                {lessonsCount || course.lessonsCount || 0} lessons
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {enrolled && (
            <div className="glass-card p-6 text-center">
              <CheckCircle className="mx-auto h-10 w-10 text-brand-emerald" />
              <h2 className="mt-3 font-display text-xl font-semibold">
                Already Enrolled
              </h2>
              <p className="mt-1 text-sm text-brand-muted">
                You have access to this course.
              </p>
              <button
                onClick={() =>
                  navigate(
                    `/learn/${courseId}/${courseLessons[0]?.id || "lesson-1"}`,
                  )
                }
                className="btn-primary mt-4 w-full"
              >
                Start Learning
              </button>
            </div>
          )}

          {pending && !enrolled && (
            <div className="glass-card p-6">
              <h2 className="font-display text-lg font-semibold">
                Order Pending
              </h2>
              <p className="mt-1 text-sm text-brand-muted">
                You have a pending order using{" "}
                <span className="font-medium text-brand-text">
                  {existingOrder.paymentMethod}
                </span>
                .
              </p>

              {existingOrder.paymentMethod === "nowpayments" && (
                <div className="mt-4 space-y-3">
                  {existingOrder.nowPaymentInvoiceUrl && (
                    <a
                      href={existingOrder.nowPaymentInvoiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex w-full items-center justify-center gap-2"
                    >
                      <ExternalLink className="h-4 w-4" /> Open Invoice
                    </a>
                  )}
                  <button
                    onClick={handleCheckNowPayment}
                    disabled={verifying}
                    className="btn-primary w-full disabled:opacity-70"
                  >
                    {verifying ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />{" "}
                        Verifying...
                      </span>
                    ) : (
                      "Check Payment Status"
                    )}
                  </button>
                </div>
              )}

              {existingOrder.paymentMethod === "d17" && (
                <p className="mt-3 text-xs text-brand-muted">
                  Your payment proof is awaiting admin review.
                </p>
              )}
            </div>
          )}

          {!enrolled && !pending && (
            <>
              <div className="glass-card p-6">
                <h2 className="font-display text-xl font-semibold">
                  Choose Payment Method
                </h2>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setMethod("nowpayments")}
                    className={`rounded-xl border p-4 text-left transition ${method === "nowpayments" ? "border-brand-gold bg-brand-gold/10" : "border-brand-border bg-white/5 hover:bg-white/10"}`}
                  >
                    <Wallet className="mb-2 h-6 w-6 text-brand-gold" />
                    <p className="font-medium">Crypto (NOWPayments)</p>
                    <p className="mt-1 text-xs text-brand-muted">
                      Pay with BTC, ETH, USDT, etc.
                    </p>
                  </button>
                  <button
                    onClick={() => setMethod("d17")}
                    className={`rounded-xl border p-4 text-left transition ${method === "d17" ? "border-brand-gold bg-brand-gold/10" : "border-brand-border bg-white/5 hover:bg-white/10"}`}
                  >
                    <CreditCard className="mb-2 h-6 w-6 text-brand-softEmerald" />
                    <p className="font-medium">D17 Transfer</p>
                    <p className="mt-1 text-xs text-brand-muted">
                      Bank / wallet transfer + screenshot
                    </p>
                  </button>
                </div>
              </div>

              {method === "nowpayments" && (
                <div className="glass-card p-6">
                  <h3 className="font-display text-lg font-semibold">
                    Pay with Crypto
                  </h3>
                  <p className="mt-2 text-sm text-brand-muted">
                    You will be redirected to NOWPayments to complete your
                    crypto payment. After paying, return here and click "Check
                    Payment Status" to verify instantly.
                  </p>
                  <button
                    onClick={handleCreateNowPaymentSession}
                    disabled={submitting}
                    className="btn-primary mt-4 w-full disabled:opacity-70"
                  >
                    {submitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> Creating
                        Invoice...
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Wallet className="h-4 w-4" /> Pay with Crypto
                      </span>
                    )}
                  </button>
                </div>
              )}

              {method === "d17" && (
                <div className="glass-card p-6">
                  <h3 className="font-display text-lg font-semibold">
                    D17 Transfer
                  </h3>
                  <div className="mt-3 space-y-2 rounded-xl border border-brand-border bg-white/5 p-4 text-sm text-brand-muted">
                    <p className="font-medium text-brand-text">
                      Transfer Instructions:
                    </p>
                    <ul className="list-inside list-disc space-y-1">
                      <li>
                        Transfer exactly{" "}
                        <span className="font-semibold text-brand-gold">
                          {formatCurrency(course.price)} {d17.currency}
                        </span>{" "}
                        to:
                      </li>
                      <li className="break-all font-mono text-xs text-brand-text">
                        {d17.walletAddress}
                      </li>
                      <li>Network: {d17.network}</li>
                      <li>Reference: Course {courseId}</li>
                    </ul>
                  </div>

                  <div className="mt-5 block">
                    <span className="text-sm text-brand-muted">
                      Upload Payment Screenshot
                    </span>
                    <div className="mt-2 flex items-center gap-3">
                      <label className="cursor-pointer rounded-xl border border-brand-border bg-white/5 px-4 py-2 text-sm hover:bg-white/10">
                        <span className="inline-flex items-center gap-2">
                          <Upload className="h-4 w-4" /> Choose File
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileChange}
                          className="hidden"
                        />
                      </label>
                      {screenshotFile && (
                        <span className="text-xs text-brand-emerald">
                          {screenshotFile.name}
                        </span>
                      )}
                    </div>
                  </div>

                  {screenshotPreview && (
                    <div className="mt-3">
                      <img
                        src={screenshotPreview}
                        alt="Screenshot preview"
                        className="h-40 w-auto rounded-xl border border-brand-border object-cover"
                      />
                    </div>
                  )}

                  <button
                    onClick={handleSubmitD17}
                    disabled={submitting || !screenshotFile}
                    className="btn-primary mt-5 w-full disabled:opacity-70"
                  >
                    {submitting ? (
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />{" "}
                        Submitting...
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-2">
                        <Upload className="h-4 w-4" /> Submit Payment Proof
                      </span>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </motion.section>
  );
};

export default CheckoutPage;
