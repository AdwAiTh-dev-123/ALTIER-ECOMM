import mongoose from "mongoose";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateAddToCart = (req, res, next) => {
  const { productId, variantId, quantity } = req.body;
  if (!productId || !variantId) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CART.PRODUCT_AND_VARIANT_REQUIRED,
    });
  }

  if (
    !mongoose.Types.ObjectId.isValid(productId) ||
    !mongoose.Types.ObjectId.isValid(variantId)
  ) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CART.INVALID_PRODUCT_OR_VARIANT_ID,
    });
  }

  if (quantity !== undefined) {
    const qty = Number(quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.CART.QUANTITY_RANGE,
      });
    }
    req.body.quantity = qty;
  }
  next();
};

export const validateUpdateCartQuantity = (req, res, next) => {
  const { variantId, quantity } = req.body;
  if (!variantId || quantity === undefined) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CART.VARIANT_AND_QUANTITY_REQUIRED,
    });
  }
  if (!mongoose.Types.ObjectId.isValid(variantId)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CART.INVALID_VARIANT_ID,
    });
  }
  const qty = Number(quantity);
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CART.QUANTITY_RANGE,
    });
  }

  req.body.quantity = qty;
  next();
};
