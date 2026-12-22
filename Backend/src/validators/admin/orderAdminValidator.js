import { HTTP_STATUS, ORDER_STATUS_VALUES, MESSAGES } from "../../constants/index.js";
import mongoose from "mongoose";

const isValidOrderId = (id) => {
  if (!id || typeof id !== "string") {
    return false;
  }
  const trimmed = id.trim();
  return mongoose.Types.ObjectId.isValid(trimmed) || trimmed.length >= 3;
};

export const validateOrderStatusUpdate = (req, res, next) => {
  const { id } = req.params;
  const status = req.body.status || req.body.newStatus;

  if (!isValidOrderId(id)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ORDER.INVALID_ID,
    });
  }

  if (!status || !ORDER_STATUS_VALUES.includes(status)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Invalid order status. Allowed values: ${ORDER_STATUS_VALUES.join(", ")}`,
    });
  }

  req.body.status = status;
  next();
};

export const validateReturnReview = (req, res, next) => {
  const { id, itemId } = req.params;
  const targetItemId = itemId || req.body.itemId;
  const decision = req.body.decision || req.body.action;

  if (!isValidOrderId(id)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ORDER.INVALID_ID,
    });
  }

  if (targetItemId && typeof targetItemId !== "string") {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ORDER.INVALID_ITEM_ID,
    });
  }

  const isApproved = decision && /^(approved|approve)$/i.test(decision.trim());
  const isRejected = decision && /^(rejected|reject)$/i.test(decision.trim());

  if (!decision || (!isApproved && !isRejected)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ORDER.INVALID_RETURN_DECISION,
    });
  }

  next();
};
