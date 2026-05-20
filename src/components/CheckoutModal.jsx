import { useCallback, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  CreditCard,
  Wallet,
  Upload,
  CheckCircle,
  Loader2,
  ExternalLink,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { hasFirebaseConfig } from "../firebase/config";
import { formatCurrency } from "../utils/format";
import { uploadImage } from "../services/cloudinaryService";
import { paymentGatewayService } from "../services/paymentGatewayService";
import { D17_CONFIG as d17 } from "../services/d17Service";
import {
  createOrder,
  listOrdersByUser,
  verifyNowPaymentOrder,
} from "../services/orderService";
import { getCourseId, getLocalizedValue } from "../utils/courseHelpers";

/**
 * CheckoutModal - A modal version of checkout for use in LearnSection
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether modal is open
 * @param {Function} props.onClose - Function to close modal
 * @param {Object} props.courseData - Course data object with id, title, price, description
 */
const CheckoutModal = ({ isOpen, onClose, courseData }) => {
  const { isAuthenticated, profile } = useAuth();

  // Course data from props or state
  const course = courseData || {
    id: "unknown",
    title: "Unknown Course",
    price: 0,
    description: "",
    category: "Course",
  };

  const courseId = getCourseId(course);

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

  // Check for existing orders
  const checkExistingOrder = useCallback(async () => {
    if (!profile?.uid || !hasFirebaseConfig) return;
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
  }, [profile?.uid, courseId]);

  useEffect(() => {
    if (isOpen && profile?.uid) {
      checkExistingOrder();
    }
  }, [isOpen, profile?.uid, checkExistingOrder]);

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
    if (!course || !profile?.uid) return;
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
      // Reset and close after success
      setTimeout(() => {
        onClose();
        window.location.reload(true);
      }, 1500);
    } catch (err) {
      toast.error(err.message || "Failed to submit order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateNowPaymentSession = async () => {
    if (!course || !profile?.uid) return;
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
        setTimeout(() => {
          onClose();
          window.location.reload(true);
        }, 1500);
      } else {
        toast("Payment still pending. Please try again in a moment.");
      }
    } catch (err) {
      toast.error(err.message || "Verification failed.");
    } finally {
      setVerifying(false);
    }
  };

  if (!isOpen) return null;

  // Not authenticated message
  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <div className="bg-slate-900 rounded-2xl shadow-xl w-full max-w-md p-6 relative border border-slate-700">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold text-white mb-2">
              Sign In Required
            </h2>
            <p className="text-slate-400 mb-4">
              Please sign in to purchase this module.
            </p>
            <a
              href="/login"
              className="inline-block bg-brand-emerald hover:bg-brand-softEmerald text-slate-950 font-semibold py-3 px-6 rounded-xl transition"
            >
              Sign In
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 rounded-2xl shadow-xl w-full max-w-lg p-6 relative m-4 border border-slate-700 max-h-[80svh] overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-white">Checkout</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Course Info */}
        <div className="bg-slate-800 rounded-xl p-4 mb-6">
          <p className="text-xs uppercase tracking-wide text-brand-gold mb-1">
            {course.category}
          </p>
          <h3 className="text-lg font-semibold text-white mb-1">
            {getLocalizedValue(course.title)}
          </h3>
          <p className="text-sm text-slate-400 mb-2">
            {getLocalizedValue(course.description)}
          </p>
          <span className="text-2xl font-bold text-brand-gold">
            {formatCurrency(course.price)}
          </span>
        </div>

        {/* Already Enrolled */}
        {enrolled && (
          <div className="bg-slate-800 rounded-xl p-6 text-center mb-6">
            <CheckCircle className="mx-auto h-10 w-10 text-brand-emerald mb-2" />
            <h3 className="text-lg font-semibold text-white mb-1">
              Already Enrolled
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              You have access to this course.
            </p>
            <button
              onClick={onClose}
              className="bg-brand-emerald hover:bg-brand-softEmerald text-slate-950 font-semibold py-3 px-6 rounded-xl transition w-full"
            >
              Start Learning
            </button>
          </div>
        )}

        {/* Pending Order */}
        {pending && !enrolled && (
          <div className="bg-slate-800 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-semibold text-white mb-2">
              Order Pending
            </h3>
            <p className="text-sm text-slate-400 mb-4">
              You have a pending order using{" "}
              <span className="font-medium text-white">
                {existingOrder.paymentMethod}
              </span>
              .
            </p>

            {existingOrder.paymentMethod === "nowpayments" && (
              <div className="space-y-3">
                {existingOrder.nowPaymentInvoiceUrl && (
                  <a
                    href={existingOrder.nowPaymentInvoiceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 bg-brand-gold/20 border border-brand-gold text-brand-gold py-3 px-4 rounded-xl transition"
                  >
                    <ExternalLink className="h-4 w-4" /> Open Invoice
                  </a>
                )}
                <button
                  onClick={handleCheckNowPayment}
                  disabled={verifying}
                  className="bg-brand-emerald hover:bg-brand-softEmerald text-slate-950 font-semibold py-3 px-4 rounded-xl transition w-full disabled:opacity-70"
                >
                  {verifying ? (
                    <span className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                    </span>
                  ) : (
                    "Check Payment Status"
                  )}
                </button>
              </div>
            )}

            {existingOrder.paymentMethod === "d17" && (
              <p className="text-xs text-slate-400">
                Your payment proof is awaiting admin review.
              </p>
            )}
          </div>
        )}

        {/* Payment Method Selection */}
        {!enrolled && !pending && (
          <>
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-white mb-3">
                Choose Payment Method
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setMethod("nowpayments")}
                  className={`rounded-xl border p-4 text-left transition ${
                    method === "nowpayments"
                      ? "border-brand-gold bg-brand-gold/10"
                      : "border-slate-700 bg-slate-800 hover:bg-slate-700"
                  }`}
                >
                  <Wallet className="mb-2 h-6 w-6 text-brand-gold" />
                  <p className="font-medium text-white">Crypto (NOWPayments)</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Pay with BTC, ETH, USDT, etc.
                  </p>
                </button>
                <button
                  onClick={() => setMethod("d17")}
                  className={`rounded-xl border p-4 text-left transition ${
                    method === "d17"
                      ? "border-brand-emerald bg-brand-emerald/10"
                      : "border-slate-700 bg-slate-800 hover:bg-slate-700"
                  }`}
                >
                  <CreditCard className="mb-2 h-6 w-6 text-brand-emerald" />
                  <p className="font-medium text-white">D17 Transfer</p>
                  <p className="mt-1 text-xs text-slate-400">
                    Bank / wallet + screenshot
                  </p>
                </button>
              </div>
            </div>

            {/* NOWPayments Option */}
            {method === "nowpayments" && (
              <div className="bg-slate-800 rounded-xl p-4 mb-4">
                <h4 className="font-semibold text-white mb-2">
                  Pay with Crypto
                </h4>
                <p className="text-sm text-slate-400 mb-4">
                  You will be redirected to NOWPayments to complete your crypto
                  payment. After paying, return and click "Check Payment Status"
                  to verify instantly.
                </p>
                <button
                  onClick={handleCreateNowPaymentSession}
                  disabled={submitting}
                  className="bg-brand-gold hover:bg-yellow-400 text-slate-900 font-semibold py-3 px-4 rounded-xl transition w-full disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Creating
                      Invoice...
                    </>
                  ) : (
                    <>
                      <Wallet className="h-4 w-4" /> Pay with Crypto
                    </>
                  )}
                </button>
              </div>
            )}

            {/* D17 Option */}
            {method === "d17" && (
              <div className="bg-slate-800 rounded-xl p-4 mb-4">
                <h4 className="font-semibold text-white mb-2">D17 Transfer</h4>
                <div className="space-y-2 text-sm text-slate-400 mb-4">
                  <p>
                    Transfer exactly{" "}
                    <span className="font-semibold text-brand-gold">
                      {formatCurrency(course.price)} {d17.currency}
                    </span>{" "}
                    to:
                  </p>
                  <p className="break-all font-mono text-xs text-white">
                    {d17.walletAddress}
                  </p>
                  <p>Network: {d17.network}</p>
                </div>

                <div className="mb-4">
                  <span className="text-sm text-slate-400">
                    Upload Payment Screenshot
                  </span>
                  <div className="mt-2 flex items-center gap-3">
                    <label className="cursor-pointer rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm hover:bg-slate-700 text-white">
                      <span className="flex items-center gap-2">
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
                  <div className="mb-4">
                    <img
                      src={screenshotPreview}
                      alt="Screenshot preview"
                      className="h-32 w-auto rounded-xl border border-slate-700 object-cover"
                    />
                  </div>
                )}

                <button
                  onClick={handleSubmitD17}
                  disabled={submitting || !screenshotFile}
                  className="bg-brand-emerald hover:bg-brand-softEmerald text-slate-950 font-semibold py-3 px-4 rounded-xl transition w-full disabled:opacity-70 flex items-center justify-center gap-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" /> Submit Payment Proof
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CheckoutModal;
