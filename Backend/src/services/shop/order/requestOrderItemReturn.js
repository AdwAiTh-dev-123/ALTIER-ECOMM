import Order from "../../../models/Order.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  RETURN_REQUEST_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const requestOrderItemReturn = async ({
  orderId,
  itemId,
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

  const item = order.items.id(itemId);
  if (!item) {
    const err = new Error(MESSAGES.ORDER.ITEM_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if (item.status === ORDER_STATUS.CANCELLED || item.status === ORDER_STATUS.RETURNED) {
    const err = new Error(`Item cannot be returned (current status: ${item.status}).`);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  if (item.returnRequest && item.returnRequest.status === RETURN_REQUEST_STATUS.PENDING) {
    const err = new Error(MESSAGES.ORDER.RETURN_ALREADY_PENDING);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  item.status = ORDER_STATUS.RETURN_REQUESTED;
  item.returnRequest = {
    reason,
    comment: comment || null,
    status: RETURN_REQUEST_STATUS.PENDING,
    requestedAt: new Date(),
    adminNote: null,
  };

  order.statusHistory.push({
    status: order.orderStatus,
    timestamp: new Date(),
    comment: `Return requested for item "${item.title}" (${item.color}/${item.size}). Reason: ${reason}`,
    updatedBy: "Customer",
  });

  await order.save();
  return order;
};

export default requestOrderItemReturn;