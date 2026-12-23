import Order from "../../../models/Order.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const recordPaymentFailure = async ({
  userId,
  orderId,
  errorDescription,
}) => {
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const query = {
    ...(isMongoId ? { $or: [{ orderId }, { _id: orderId }] } : { orderId }),
    user: userId,
  };

  const order = await Order.findOne(query);
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  // 1. Set paymentStatus to "Failed" (valid enum value in schema)
  order.paymentStatus = PAYMENT_STATUS.FAILED;

  // 2. Add history record without breaking orderStatus enum
  order.statusHistory.push({
    status: order.orderStatus || ORDER_STATUS.PENDING,
    timestamp: new Date(),
    comment: errorDescription || MESSAGES.COMMON.PAYMENT_FAILED_DEFAULT,
    updatedBy: "Customer",
  });

  await order.save();
  return order;
};

export default recordPaymentFailure;
