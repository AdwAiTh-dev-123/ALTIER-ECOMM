import mongoose from "mongoose";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateCodOrder = (req, res, next) => {
  const { addressId } = req.body;

  if (!addressId) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ADDRESS.ID_REQUIRED,
    });
  }

  if (!mongoose.Types.ObjectId.isValid(addressId)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ADDRESS.INVALID_ID,
    });
  }

  next();
};

export const validateRazorpayVerify = (req, res, next) => {
  const razorpayOrderId =
    req.body.razorpayOrderId || req.body.razorpay_order_id;
  const razorpayPaymentId =
    req.body.razorpayPaymentId || req.body.razorpay_payment_id;
  const razorpaySignature =
    req.body.razorpaySignature || req.body.razorpay_signature;
  const orderId = req.body.orderId;

  if (
    !razorpayOrderId ||
    !razorpayPaymentId ||
    !razorpaySignature ||
    !orderId
  ) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message:
        MESSAGES.ORDER.MISSING_RAZORPAY_PARAMS,
    });
  }
  next();
};

export const validateReturnRequest = (req, res, next) => {
  const { reason, comment } = req.body;
  if (!reason || reason.trim().length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ORDER.RETURN_REASON_REQUIRED,
    });
  }
  if (comment && comment.length > 500) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ORDER.COMMENT_TOO_LONG,
    });
  }
  next();
};
