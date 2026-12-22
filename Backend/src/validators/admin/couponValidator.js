import mongoose from "mongoose";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateCreateCoupon = (req, res, next) => {
  const {
    code,
    discountType,
    discountValue,
    startDate,
    endDate,
    minPurchaseAmount,
    maxDiscountAmount,
    applicabilityType = "ALL",
    applicableCategories = [],
    applicableProducts = [],
  } = req.body;

  if (!code || typeof code !== "string" || !code.trim()) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.CODE_REQUIRED,
    });
  }

  const cleanCode = code.trim().toUpperCase();
  if (cleanCode.length < 3 || cleanCode.length > 20) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.CODE_LENGTH,
    });
  }

  if (!["PERCENTAGE", "FLAT"].includes(discountType)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.INVALID_DISCOUNT_TYPE,
    });
  }

  const numDiscountValue = Number(discountValue);
  if (isNaN(numDiscountValue) || numDiscountValue <= 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.DISCOUNT_POSITIVE,
    });
  }
  if (
    discountType === "PERCENTAGE" &&
    (numDiscountValue < 1 || numDiscountValue > 100)
  ) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.PERCENTAGE_RANGE,
    });
  }

  if (!startDate || isNaN(Date.parse(startDate))) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.VALID_START_DATE,
    });
  }
  if (!endDate || isNaN(Date.parse(endDate))) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.VALID_END_DATE,
    });
  }

  const start = new Date(startDate);
  const end = new Date(endDate);
  if (end <= start) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.END_AFTER_START,
    });
  }

  if (minPurchaseAmount !== undefined && minPurchaseAmount !== null) {
    const minVal = Number(minPurchaseAmount);
    if (isNaN(minVal) || minVal < 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.COUPON.MIN_PURCHASE_NON_NEGATIVE,
      });
    }
    req.body.minPurchaseAmount = minVal;
  }

  if (
    maxDiscountAmount !== undefined &&
    maxDiscountAmount !== null &&
    maxDiscountAmount !== ""
  ) {
    const maxVal = Number(maxDiscountAmount);
    if (isNaN(maxVal) || maxVal < 0) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.COUPON.MAX_DISCOUNT_NON_NEGATIVE,
      });
    }
    req.body.maxDiscountAmount = maxVal;
  } else {
    req.body.maxDiscountAmount = null;
  }
  // 5. Validate Scope & Restrictions (Optional - defaults to ALL if omitted)
  if (!["ALL", "CATEGORY", "PRODUCT"].includes(applicabilityType)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.INVALID_APPLICABILITY,
    });
  }
  if (Array.isArray(applicableCategories)) {
    for (const catId of applicableCategories) {
      if (!mongoose.Types.ObjectId.isValid(catId)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: `Invalid category ID: ${catId}`,
        });
      }
    }
  }
  if (Array.isArray(applicableProducts)) {
    for (const prodId of applicableProducts) {
      if (!mongoose.Types.ObjectId.isValid(prodId)) {
        return res.status(HTTP_STATUS.BAD_REQUEST).json({
          success: false,
          message: `Invalid product ID: ${prodId}`,
        });
      }
    }
  }

  req.body.code = cleanCode;
  req.body.discountValue = numDiscountValue;
  req.body.startDate = start;
  req.body.endDate = end;
  next();
};
export const validateCouponIdParam = (req, res, next) => {
  const { id } = req.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.COUPON.INVALID_ID,
    });
  }
  next();
};

export const validateUpdateCoupon = validateCreateCoupon;
