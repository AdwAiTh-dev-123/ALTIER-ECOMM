import Order from "../../../models/Order.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const fetchOrderDetails = async ({ orderId, user }) => {
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const query = isMongoId
    ? { $or: [{ orderId }, { _id: orderId }] }
    : { orderId };

  if (user.role !== "admin") {
    query.user = user._id;
  }

  const order = await Order.findOne(query);
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }
  return order;
};

export default fetchOrderDetails;
