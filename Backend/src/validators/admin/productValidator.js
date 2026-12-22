import mongoose from "mongoose";
import {
  HTTP_STATUS,
  MESSAGES,
  PRODUCT_GENDER_VALUES,
  PRODUCT_SIZES,
} from "../../constants/index.js";

export const validateProductWithVariants = (req, res, next) => {
  const { name, gender, variants } = req.body;

  if (!name || name.trim().length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.PRODUCT.NAME_REQUIRED,
    });
  }

  const categoryId = req.body.categoryId || req.body.category;
  if (!categoryId || !mongoose.Types.ObjectId.isValid(categoryId)) {
    return res
      .status(HTTP_STATUS.BAD_REQUEST)
      .json({ success: false, message: MESSAGES.PRODUCT.INVALID_CATEGORY });
  }
  req.body.categoryId = categoryId;
  req.body.category = categoryId;

  if (!gender || !PRODUCT_GENDER_VALUES.includes(gender)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: `Please select a valid gender. Allowed: ${PRODUCT_GENDER_VALUES.join(", ")}`,
    });
  }

  req.body.gender = gender;

  if (!Array.isArray(variants) || variants.length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.PRODUCT.VARIANT_REQUIRED,
    });
  }
  const seenVariants = new Set();

  for (let i = 0; i < variants.length; i++) {
    const v = variants[i];
    if (!v.color || !v.size || v.price === undefined || v.stock === undefined) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: `Variant #${i + 1} must include color, size, price, and stock.`,
      });
    }

    if (!PRODUCT_SIZES.includes(v.size)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: `Variant #${i + 1} size "${v.size}" is invalid. Allowed: ${PRODUCT_SIZES.join(", ")}`,
      });
    }

    if (Number(v.price) < 10) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: `Variant #${i + 1} price must be at least ₹10.`,
      });
    }
    if (Number(v.stock) < 0 || !Number.isInteger(Number(v.stock))) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: `Variant #${i + 1} stock must be a non-negative integer.`,
      });
    }

    const comboKey = `${v.color.trim().toLowerCase()}_${v.size.trim().toUpperCase()}`;
    if (seenVariants.has(comboKey)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: `Duplicate variant detected: Color "${v.color}" with Size "${v.size}" is added more than once. Each variant must have a unique color and size combination.`,
      });
    }
    seenVariants.add(comboKey);
  }
  req.body.name = name.trim();
  next();
};
