import {
  getAddressesForUser,
  createAddress,
  updateAddressById,
  deleteAddressById,
  setAsDefaultAddress,
} from "../../services/shop/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const getUserAddresses = async (req, res, next) => {
  try {
    if (req.user?.role === "admin") {
      return res.status(HTTP_STATUS.OK).json({
        success: true,
        addresses: [],
        message: MESSAGES.ADDRESS.ADMIN_NO_ADDRESSES,
      });
    }

    const addresses = await getAddressesForUser(req.user._id);
    return res.status(HTTP_STATUS.OK).json({ success: true, addresses });
  } catch (err) {
    next(err);
  }
};

export const addAddress = async (req, res, next) => {
  try {
    if (req.user?.role === "admin") {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: MESSAGES.ADDRESS.ADMIN_CANNOT_CREATE,
      });
    }

    const address = await createAddress({
      userId: req.user._id,
      addressData: req.body,
    });

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.ADDRESS.SAVED,
      address,
    });
  } catch (err) {
    next(err);
  }
};

export const updateAddress = async (req, res, next) => {
  try {
    if (req.user?.role === "admin") {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: MESSAGES.ADDRESS.ADMIN_CANNOT_MANAGE,
      });
    }

    const updated = await updateAddressById({
      userId: req.user._id,
      addressId: req.params.id,
      updateData: req.body,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ADDRESS.UPDATED,
      address: updated,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteAddress = async (req, res, next) => {
  try {
    await deleteAddressById({
      userId: req.user._id,
      addressId: req.params.id,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ADDRESS.DELETED,
    });
  } catch (err) {
    next(err);
  }
};

export const setDefaultAddress = async (req, res, next) => {
  try {
    const address = await setAsDefaultAddress({
      userId: req.user._id,
      addressId: req.params.id,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ADDRESS.DEFAULT_UPDATED,
      address,
    });
  } catch (err) {
    next(err);
  }
};
