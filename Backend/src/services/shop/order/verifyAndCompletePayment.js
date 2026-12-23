import crypto from "crypto";
import Order from "../../../models/Order.js";
import Cart from "../../../models/Cart.js";
import Variant from "../../../models/Variant.js";
import { markCouponAsUsed } from "../coupon/couponValidationService.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const verifyAndCompletePayment = async ({
  userId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
  orderId,
}) => {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  const hmac = crypto.createHmac("sha256", secret);
  hmac.update(`${razorpayOrderId}|${razorpayPaymentId}`);
  const expectedSignature = hmac.digest("hex");

  if (expectedSignature !== razorpaySignature) {
    const err = new Error(MESSAGES.ORDER.INVALID_PAYMENT_SIGNATURE);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  const isMongoId = /^[0-9a-fA-F]{24}$/.test(orderId);
  const order = await Order.findOne({
    ...(isMongoId ? { $or: [{ orderId }, { _id: orderId }] } : { orderId }),
    user: userId,
  });
  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if (order.paymentStatus === PAYMENT_STATUS.PAID && order.orderStatus === ORDER_STATUS.CONFIRMED) {
    return order;
  }

  // Decrement stock atomically
  for (const item of order.items) {
    const updated = await Variant.findOneAndUpdate(
      { _id: item.variant, stock: { $gte: item.quantity } },
      { $inc: { stock: -item.quantity } },
      { new: true },
    );
    if (!updated) {
      const err = new Error(MESSAGES.ORDER.STOCK_CHANGED_PAYMENT);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      throw err;
    }
  }

  // Mark coupon as redeemed once payment is verified
  if (order.coupon) {
    await markCouponAsUsed({
      couponId: order.coupon,
      userId,
    });
  }

  order.paymentStatus = PAYMENT_STATUS.PAID;
  order.orderStatus = ORDER_STATUS.CONFIRMED;
  order.razorpayDetails.paymentId = razorpayPaymentId;
  order.razorpayDetails.signature = razorpaySignature;
  order.statusHistory.push({
    status: ORDER_STATUS.CONFIRMED,
    timestamp: new Date(),
    comment: `Payment verified successfully (ID: ${razorpayPaymentId})`,
    updatedBy: "System",
  });

  await order.save();
  await Cart.findOneAndUpdate({ user: userId }, { $set: { items: [] } });

  return order;
};

export default verifyAndCompletePayment;
