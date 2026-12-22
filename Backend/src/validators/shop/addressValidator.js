import mongoose from "mongoose";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateAddressInput = (req, res, next) => {
  const {
    fullName,
    phone,
    streetAddress,
    city,
    state,
    postalCode,
    addressType,
  } = req.body;

  if (!fullName || !phone || !streetAddress || !city || !state || !postalCode) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message:
        MESSAGES.ADDRESS.FIELDS_REQUIRED,
    });
  }

  const phoneStr = String(phone).replace(/[\s-]/g, "").trim();
  if (!/^[6-9]\d{9}$/.test(phoneStr)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ADDRESS.INVALID_PHONE,
    });
  }

  const postalCodeStr = String(postalCode).trim()
  if (!/^\d{6}$/.test(postalCodeStr)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ADDRESS.INVALID_POSTAL_CODE,
    });
  }

  if (addressType) {
    const formattedType = addressType.charAt(0).toUpperCase() + addressType.slice(1).toLowerCase();
    if (!["Home", "Work", "Other"].includes(formattedType)) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.ADDRESS.INVALID_TYPE,
      });
    }
    req.body.addressType = formattedType;
  }

  req.body.phone = phoneStr;
  req.body.postalCode = Number(postalCodeStr);
  req.body.fullName = String(fullName).trim()
  next();
};

export const validateAddressIdParam = (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.ADDRESS.INVALID_ID_PARAM,
    });
  }
  next();
};
