/* DEPRECATED - All NowPayments calls now routed through secure backend API.
   Frontend no longer needs direct API access or API key.

const API_KEY = process.env.REACT_APP_NOWPAYMENTS_API_KEY;
const BASE_URL = "https://api.nowpayments.io/v1";

const headers = () => ({
  "Content-Type": "application/json",
  "x-api-key": API_KEY,
});

const ensureConfig = () => {
  if (!API_KEY) {
    throw new Error(
      "NOWPayments API key is missing. Add REACT_APP_NOWPAYMENTS_API_KEY to your .env file.",
    );
  }
}; */

/**
 * Create a NOWPayments invoice for a course purchase.
 * @param {Object} params
 * @param {number} params.amount - Price in fiat (e.g. USD)
 * @param {string} params.currency - Fiat currency code (default "usd")
 * @param {string} params.orderId - Internal order document id
 * @param {string} params.courseId - Course id
 * @param {string} params.userId - User id
 * @returns {Promise<{invoiceUrl:string, paymentId:string}>}
 */
export const createInvoice = async ({
  amount,
  currency = "usd",
  orderId,
  courseId,
  userId,
}) => {
  ensureConfig();

  const payload = {
    price_amount: amount,
    price_currency: currency.toLowerCase(),
    order_id: orderId,
    order_description: `Course purchase: ${courseId} | User: ${userId}`,
    success_url: `${window.location.origin}/dashboard`,
    cancel_url: `${window.location.origin}/course/${courseId}`,
  };

  const response = await fetch(`${BASE_URL}/invoice`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to create NOWPayments invoice.");
  }

  const data = await response.json();
  return {
    invoiceUrl: data.invoice_url,
    paymentId: String(data.id || data.payment_id || ""),
  };
};

/**
 * Get payment status by payment id.
 * @param {string} paymentId
 * @returns {Promise<{status:string, finished:boolean}>}
 */
export const getPaymentStatus = async (paymentId) => {
  ensureConfig();

  const response = await fetch(`${BASE_URL}/payment/${paymentId}`, {
    method: "GET",
    headers: headers(),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.message || "Failed to fetch payment status.");
  }

  const data = await response.json();
  const status = data.payment_status || data.status || "unknown";
  const finished =
    status === "finished" || status === "confirmed" || status === "sending";
  return { status, finished };
};

/**
 * Minimal health-check / API key validation.
 */
export const validateApiKey = async () => {
  try {
    const response = await fetch(`${BASE_URL}/status`, {
      method: "GET",
      headers: headers(),
    });
    return response.ok;
  } catch {
    return false;
  }
};
