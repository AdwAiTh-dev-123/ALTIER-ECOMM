import Order from "../../../models/Order.js";
import Variant from "../../../models/Variant.js";
import { creditWalletRefund } from "../../shop/wallet/walletService.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  RETURN_REQUEST_STATUS,
  MESSAGES,
} from "../../../constants/index.js";

export const reviewCustomerReturnRequest = async ({
  id,
  decision,
  adminNotes,
}) => {
  const order = await Order.findOne({
    $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { orderId: id }],
  });

  if (!order) {
    const err = new Error(MESSAGES.ORDER.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  const isApproved = decision.toUpperCase().startsWith("APPROV");

  if (isApproved) {
    order.orderStatus = ORDER_STATUS.RETURNED;
    order.returnRequest = {
      ...order.returnRequest,
      status: RETURN_REQUEST_STATUS.APPROVED,
      reviewedAt: new Date(),
      adminNote: adminNotes || "Return approved by Admin",
    };
    for (const item of order.items) {
      await Variant.findByIdAndUpdate(item.variant, {
        $inc: { stock: item.quantity },
      });
    }
    if (order.paymentStatus === PAYMENT_STATUS.PAID) {
      order.paymentStatus = PAYMENT_STATUS.REFUNDED;

      await creditWalletRefund({
        userId: order.user,
        amount: order.pricing.totalAmount,
        orderId: order.orderId,
        reason: `Refund for returned order #${order.orderId}`,
      });
    }
  } else {
    order.orderStatus = ORDER_STATUS.DELIVERED;
    order.returnRequest = {
      ...order.returnRequest,
      status: RETURN_REQUEST_STATUS.REJECTED,
      reviewedAt: new Date(),
      adminNote: adminNotes || "Return rejected by Admin",
    };
  }

  order.statusHistory.push({
    status: order.orderStatus,
    timestamp: new Date(),
    comment: `Return ${isApproved ? "approved" : "rejected"} by Admin. Note: ${adminNotes || "N/A"}`,
    updatedBy: "Admin",
  });

  await order.save();
  return order;
};

export default reviewCustomerReturnRequest;
