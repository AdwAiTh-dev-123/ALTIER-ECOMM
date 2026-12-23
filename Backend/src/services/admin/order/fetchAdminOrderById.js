import Order from "../../../models/Order.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const fetchAdminOrderById = async (id) => {
  const isMongoId = /^[0-9a-fA-F]{24}$/.test(id);
  const query = isMongoId ? { $or: [{ _id: id }, { orderId: id }] } : { orderId: id };

  const order = await Order.findOne(query).populate("user", "name email phone");
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }
  return order;
};

export default fetchAdminOrderById;
