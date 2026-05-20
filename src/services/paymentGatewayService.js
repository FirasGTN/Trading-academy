// import { createInvoice, getPaymentStatus } from "./nowPaymentsService"; // Deprecated - use backend
import { getPaymentInstructions, D17_CONFIG } from "./d17Service";

export const paymentGatewayService = {
  /**
   * Create a checkout session (invoice or instructions).
   * @param {Object} params
   * @param {string} params.provider - "nowpayments" or "d17"
   * @param {number} params.amount
   * @param {string} params.orderId
   * @param {string} params.courseId
   * @param {string} params.userId
   * @param {string} params.courseTitle
   * @returns {Promise<Object>}
   */
  async createCheckoutSession({
    provider = "d17",
    amount,
    courseId,
    userId,
    courseTitle,
    items = [{ name: courseTitle || courseId, price: amount, quantity: 1 }],
  }) {
    if (provider === "nowpayments") {
      const BACKEND_URL = "https://tcbackend-3wjj.onrender.com"; // Change to prod URL later
      const response = await fetch(`${BACKEND_URL}/api/create-payment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, courseId, amount, userId }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Backend error");
      }

      const data = await response.json();
      return {
        provider: "nowpayments",
        orderId: data.orderId,
        invoiceUrl: data.invoice_url,
        paymentId: data.nowPaymentId || data.orderId, // Backend provides
        status: "created",
      };
    }

    // D17 fallback
    const instructions = getPaymentInstructions({
      amount,
      courseTitle: courseTitle || courseId,
    });
    return {
      provider: "d17",
      instructions,
      status: "awaiting_transfer",
    };
  },

  /**
   * Verify a payment by provider.
   * @param {string} provider
   * @param {string} paymentId
   * @returns {Promise<{verified:boolean, status:string}>}
   */

  async verifyPayment(provider, paymentId) {
    if (provider === "nowpayments") {
      const BACKEND_URL = "https://tcbackend-3wjj.onrender.com"; // Change to prod URL later
      const response = await fetch(
        `${BACKEND_URL}/api/payment/${paymentId}/status`,
        {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        },
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Backend status check failed");
      }

      const data = await response.json();
      return { verified: data.finished, status: data.status };
    }

    if (provider === "d17") {
      // D17 always requires manual admin verification
      return { verified: false, status: "manual_verification_required" };
    }

    return { verified: false, status: "unknown_provider" };
  },

  getD17Config() {
    return D17_CONFIG;
  },
};
