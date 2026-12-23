import Order from "../../../models/Order.js";
import {
  getPagination,
  formatPaginatedResponse,
} from "../../../utils/paginationHelper.js";

import { ORDER_STATUS, PAYMENT_STATUS } from "../../../constants/index.js";

export const fetchUserOrdersList = async ({ userId, query }) => {
  const { page, limit, skip } = getPagination(query, 10);
  const filter = { user: userId };
  const { status, search } = query;

  // 1. Status Filter (case-insensitive for ALL / all)
  if (status && status.toUpperCase() !== "ALL") {
    if (status.toUpperCase() === "ACTIVE") {
      filter.orderStatus = {
        $in: [ORDER_STATUS.PENDING, ORDER_STATUS.CONFIRMED, ORDER_STATUS.SHIPPED, ORDER_STATUS.OUT_FOR_DELIVERY],
      };
      filter.paymentStatus = { $ne: PAYMENT_STATUS.FAILED };
    } else if (status.toUpperCase() === "FAILED") {
      filter.paymentStatus = PAYMENT_STATUS.FAILED;
    } else {
      filter.orderStatus = status;
    }
  }

  // 2. Search by orderId or item title
  if (search && search.trim()) {
    const searchRegex = new RegExp(search.trim(), "i");
    filter.$or = [{ orderId: searchRegex }, { "items.title": searchRegex }];
  }

  const total = await Order.countDocuments(filter);
  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return formatPaginatedResponse(orders, total, page, limit, {
    orders,
    pagination: {
      totalOrders: total,
      currentPage: page,
      totalPages: Math.ceil(total / limit) || 1,
      limit,
    },
  });
};

export default fetchUserOrdersList;
