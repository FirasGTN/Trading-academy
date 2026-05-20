import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
  writeBatch,
  orderBy,
} from "firebase/firestore";
import { COLLECTIONS } from "../firebase/collections";
import { db } from "../firebase/config";
import { createDocument } from "./firestoreService";
import { assertFirebaseReady } from "./firebaseGuard";
import { paymentGatewayService } from "./paymentGatewayService";

export const createOrder = async ({
  userId,
  courseId,
  amount,
  paymentMethod = "d17",
  paymentStatus = "pending",
  screenshotUrl = null,
  nowPaymentId = null,
  nowPaymentInvoiceUrl = null,
}) => {
  assertFirebaseReady();
  return createDocument(COLLECTIONS.ORDERS, {
    userId,
    courseId,
    amount,
    paymentMethod,
    paymentStatus,
    screenshotUrl,
    nowPaymentId,
    nowPaymentInvoiceUrl,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const createEnrollmentRequest = async ({ userId, courseId }) => {
  assertFirebaseReady();
  const existingOrders = await listOrdersByUser(userId);
  const existingForCourse = existingOrders.find(
    (item) =>
      item.courseId === courseId &&
      (item.paymentStatus === "pending" || item.paymentStatus === "paid"),
  );

  if (existingForCourse) {
    return {
      created: false,
      order: existingForCourse,
    };
  }

  const created = await createOrder({
    userId,
    courseId,
    paymentMethod: "d17",
    paymentStatus: "pending",
  });

  return {
    created: true,
    order: created,
  };
};

export const enrollFreeCourse = async ({ userId, courseId }) => {
  assertFirebaseReady();
  const userRef = doc(db, COLLECTIONS.USERS, userId);
  await updateDoc(userRef, {
    enrolledCourses: arrayUnion(courseId),
    updatedAt: serverTimestamp(),
  });

  return {
    userId,
    courseId,
    paymentStatus: "free",
  };
};

export const listOrdersByUser = async (userId) => {
  assertFirebaseReady();
  const q = query(
    collection(db, COLLECTIONS.ORDERS),
    where("userId", "==", userId),
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
};

export const listAllOrders = async () => {
  assertFirebaseReady();

  const ordersQuery = query(
    collection(db, COLLECTIONS.ORDERS),
    orderBy("createdAt", "desc"), // newest first
  );

  const snapshot = await getDocs(ordersQuery);

  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
};
export const approveEnrollmentOrder = async (orderId) => {
  assertFirebaseReady();
  const orderRef = doc(db, COLLECTIONS.ORDERS, orderId);
  const orderSnapshot = await getDoc(orderRef);

  if (!orderSnapshot.exists()) {
    throw new Error("Order not found.");
  }

  const order = { id: orderSnapshot.id, ...orderSnapshot.data() };
  if (order.paymentStatus === "paid") {
    return order;
  }

  const userRef = doc(db, COLLECTIONS.USERS, order.userId);
  const batch = writeBatch(db);

  batch.update(orderRef, {
    paymentStatus: "paid",
    updatedAt: serverTimestamp(),
  });

  batch.update(userRef, {
    enrolledCourses: arrayUnion(order.courseId),
    updatedAt: serverTimestamp(),
  });

  await batch.commit();
  return {
    ...order,
    paymentStatus: "paid",
  };
};

export const rejectEnrollmentOrder = async (orderId) => {
  assertFirebaseReady();
  const orderRef = doc(db, COLLECTIONS.ORDERS, orderId);
  await updateDoc(orderRef, {
    paymentStatus: "failed",
    updatedAt: serverTimestamp(),
  });
};

/**
 * Verify a NOWPayments order by checking the payment status with the API.
 * If payment is finished/confirmed, auto-approve the order (enroll the user).
 * @param {string} orderId
 * @returns {Promise<{verified:boolean, order:object}>}
 */
export const verifyNowPaymentOrder = async (orderId) => {
  assertFirebaseReady();
  const orderRef = doc(db, COLLECTIONS.ORDERS, orderId);
  const orderSnapshot = await getDoc(orderRef);

  if (!orderSnapshot.exists()) {
    throw new Error("Order not found.");
  }

  const order = { id: orderSnapshot.id, ...orderSnapshot.data() };

  if (order.paymentStatus === "paid") {
    return { verified: true, order };
  }

  if (!order.nowPaymentId) {
    throw new Error("This order does not have a NOWPayments ID.");
  }

  const { verified, status } = await paymentGatewayService.verifyPayment(
    "nowpayments",
    orderId,
  );
  if (verified) {
    const approved = await approveEnrollmentOrder(orderId);
    return { verified: true, order: approved };
  }

  return { verified: false, order };
};
