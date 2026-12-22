export const ORDER_STATUS = Object.freeze({
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  SHIPPED: "Shipped",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  RETURN_REQUESTED: "Return Requested",
  RETURNED: "Returned",
});

export const ORDER_STATUS_VALUES = Object.freeze(Object.values(ORDER_STATUS));

export const PAYMENT_STATUS = Object.freeze({
  PENDING: "Pending",
  PAID: "Paid",
  FAILED: "Failed",
  REFUNDED: "Refunded",
  PARTIALLY_REFUNDED: "Partially Refunded",
});

export const PAYMENT_STATUS_VALUES = Object.freeze(
  Object.values(PAYMENT_STATUS),
);

export const PAYMENT_METHOD = Object.freeze({
  COD: "COD",
  RAZORPAY: "RAZORPAY",
  WALLET: "WALLET",
});

export const PAYMENT_METHOD_VALUES = Object.freeze(
  Object.values(PAYMENT_METHOD),
);

export const RETURN_REQUEST_STATUS = Object.freeze({
  NONE: "None",
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
});

export const RETURN_REQUEST_STATUS_VALUES = Object.freeze(
  Object.values(RETURN_REQUEST_STATUS),
);

export const ORDER_STATUS_TRANSITIONS = Object.freeze({
  [ORDER_STATUS.PENDING]: [ORDER_STATUS.CONFIRMED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.CONFIRMED]: [ORDER_STATUS.SHIPPED, ORDER_STATUS.CANCELLED],
  [ORDER_STATUS.SHIPPED]: [
    ORDER_STATUS.OUT_FOR_DELIVERY,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.OUT_FOR_DELIVERY]: [
    ORDER_STATUS.DELIVERED,
    ORDER_STATUS.CANCELLED,
  ],
  [ORDER_STATUS.DELIVERED]: [],
  [ORDER_STATUS.CANCELLED]: [],
  [ORDER_STATUS.RETURN_REQUESTED]: [
    ORDER_STATUS.RETURNED,
    ORDER_STATUS.DELIVERED,
  ],
  [ORDER_STATUS.RETURNED]: [],
});
