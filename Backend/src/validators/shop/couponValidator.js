import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateApplyCoupon = (req, res, next) => {
  const { couponCode } = req.body;

  if (!couponCode || typeof couponCode !== "string" || !couponCode.trim()) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.ENTER_VALID_CODE,
    });
  }

  const trimmed = couponCode.trim();

  if (trimmed.length < 3 || trimmed.length > 20) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.CODE_LENGTH,
    });
  }

  req.body.couponCode = trimmed.toUpperCase();
  next();
};
