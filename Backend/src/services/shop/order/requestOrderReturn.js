import Order from "../../../models/Order.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  RETURN_REQUEST_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const requestOrderReturn = async ({
  orderId,
  userId,
  reason,
  comment,
}) => {
  const order = await Order.findOne({ orderId, user: userId });
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if (order.orderStatus !== ORDER_STATUS.DELIVERED) {
    const err = new Error(MESSAGES.ORDER.RETURN_ONLY_DELIVERED);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  order.orderStatus = ORDER_STATUS.RETURN_REQUESTED;

  order.returnRequest = {
    isRequested: true,
    reason,
    comment: comment || "",
    status: RETURN_REQUEST_STATUS.PENDING,
    requestedAt: new Date(),
  };

  order.statusHistory.push({
    status: ORDER_STATUS.RETURN_REQUESTED,
    timestamp: new Date(),
    comment: `Return requested by customer. Reason: ${reason}`,
    updatedBy: "Customer",
  });

  await order.save();
  return order;
};

export default requestOrderReturn;
