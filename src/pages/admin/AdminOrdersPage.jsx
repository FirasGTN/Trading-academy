import { Check, X, ExternalLink, ImageIcon } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { hasFirebaseConfig } from "../../firebase/config";
import {
  approveEnrollmentOrder,
  listAllOrders,
  rejectEnrollmentOrder,
  verifyNowPaymentOrder,
} from "../../services/orderService";

const AdminOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingOrderId, setProcessingOrderId] = useState(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    if (!hasFirebaseConfig) {
      setOrders([
        {
          id: "demo-order-1",
          userId: "demo-user",
          courseId: "forex-mastery",
          amount: 299,
          paymentMethod: "d17",
          paymentStatus: "pending",
          screenshotUrl: null,
        },
      ]);
      setLoading(false);
      return;
    }
    const records = await listAllOrders();
    setOrders(records);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleApprove = async (orderId) => {
    setProcessingOrderId(orderId);
    try {
      if (!hasFirebaseConfig) {
        setOrders((prev) =>
          prev.map((item) =>
            item.id === orderId ? { ...item, paymentStatus: "paid" } : item,
          ),
        );
        toast.success("Order approved (demo)");
        return;
      }
      await approveEnrollmentOrder(orderId);
      toast.success("Order approved and enrollment granted.");
      await loadOrders();
    } catch (error) {
      toast.error(error.message || "Could not approve order.");
    } finally {
      setProcessingOrderId(null);
    }
  };

  const handleReject = async (orderId) => {
    setProcessingOrderId(orderId);
    try {
      if (!hasFirebaseConfig) {
        setOrders((prev) =>
          prev.map((item) =>
            item.id === orderId ? { ...item, paymentStatus: "failed" } : item,
          ),
        );
        toast.success("Order rejected (demo)");
        return;
      }
      await rejectEnrollmentOrder(orderId);
      toast.success("Order rejected.");
      await loadOrders();
    } catch (error) {
      toast.error(error.message || "Could not reject order.");
    } finally {
      setProcessingOrderId(null);
    }
  };

  const handleVerifyNowPayment = async (orderId) => {
    setProcessingOrderId(orderId);
    try {
      const result = await verifyNowPaymentOrder(orderId);
      if (result.verified) {
        toast.success("Payment verified automatically. Enrollment granted.");
      } else {
        toast("Payment not confirmed yet.");
      }
      await loadOrders();
    } catch (error) {
      toast.error(error.message || "Verification failed.");
    } finally {
      setProcessingOrderId(null);
    }
  };

  return (
    // <div className="max-h-svh overflow-auto">
    <section className="bg-brand-secbg overflow-x-auto h-full">
      <table className="min-w-full text-left text-sm ">
        <thead className="border-b border-brand-border text-brand-muted">
          <tr>
            <th className="px-5 py-4">Order ID</th>
            <th className="px-5 py-4">User ID</th>
            <th className="px-5 py-4">Course ID</th>
            <th className="px-5 py-4">Amount</th>
            <th className="px-5 py-4">Method</th>
            <th className="px-5 py-4">Status</th>
            <th className="px-5 py-4">Proof</th>
            <th className="px-5 py-4">Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td className="px-5 py-6 text-brand-muted" colSpan={8}>
                Loading purchases...
              </td>
            </tr>
          ) : orders.length ? (
            orders.map((order) => (
              <tr key={order.id} className="border-b border-brand-border/60">
                <td className="px-5 py-4">{order.id}</td>
                <td className="px-5 py-4">{order.userId}</td>
                <td className="px-5 py-4">{order.courseId}</td>
                <td className="px-5 py-4">{order.amount ?? "—"}</td>
                <td className="px-5 py-4">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs ${order.paymentMethod === "nowpayments" ? "bg-brand-gold/20 text-brand-gold" : "bg-brand-softEmerald/20 text-brand-softEmerald"}`}
                  >
                    {order.paymentMethod || "d17"}
                  </span>
                </td>
                <td className="px-5 py-4 capitalize">{order.paymentStatus}</td>
                <td className="px-5 py-4">
                  {order.paymentMethod === "d17" && order.screenshotUrl ? (
                    <a
                      href={order.screenshotUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-brand-gold hover:underline"
                    >
                      <ImageIcon className="h-3.5 w-3.5" />
                      View Screenshot
                    </a>
                  ) : order.paymentMethod === "nowpayments" &&
                    order.nowPaymentInvoiceUrl ? (
                    <a
                      href={order.nowPaymentInvoiceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-brand-gold hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      Invoice
                    </a>
                  ) : (
                    <span className="text-xs text-brand-muted">—</span>
                  )}
                </td>
                <td className="px-5 py-4">
                  {order.paymentStatus === "pending" ? (
                    <div className="flex flex-wrap gap-2">
                      {order.paymentMethod === "nowpayments" && (
                        <button
                          type="button"
                          onClick={() => handleVerifyNowPayment(order.id)}
                          disabled={processingOrderId === order.id}
                          className="rounded-lg border border-brand-border bg-brand-gold/20 px-3 py-1 text-xs text-brand-gold disabled:opacity-60"
                        >
                          Verify & Approve
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleApprove(order.id)}
                        disabled={processingOrderId === order.id}
                        className="rounded-lg border border-brand-border bg-emerald-500/20 px-3 py-1 text-xs text-emerald-200 disabled:opacity-60"
                      >
                        <span className="inline-flex items-center gap-1">
                          <Check className="h-3.5 w-3.5" />
                          Approve
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(order.id)}
                        disabled={processingOrderId === order.id}
                        className="rounded-lg border border-brand-border bg-rose-500/20 px-3 py-1 text-xs text-rose-200 disabled:opacity-60"
                      >
                        <span className="inline-flex items-center gap-1">
                          <X className="h-3.5 w-3.5" />
                          Reject
                        </span>
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-brand-muted">No action</span>
                  )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td className="px-5 py-6 text-brand-muted" colSpan={8}>
                No orders recorded yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
    // </div>
  );
};

export default AdminOrdersPage;
