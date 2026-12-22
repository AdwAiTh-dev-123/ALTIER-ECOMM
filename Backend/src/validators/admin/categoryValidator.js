import mongoose from "mongoose";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateCategoryInput = (req, res, next) => {
  const { name, description } = req.body;

  if (!name || name.trim().length === 0) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CATEGORY.NAME_REQUIRED,
    });
  }

  const trimmedName = name.trim();

  if (trimmedName.length < 2 || trimmedName.length > 50) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CATEGORY.NAME_LENGTH,
    });
  }

  req.body.name = trimmedName;
  if (description) {
    req.body.description = description.trim();
  }

  next();
};

export const validateCategoryIdParam = (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.CATEGORY.INVALID_ID,
    });
  }
  next();
};
