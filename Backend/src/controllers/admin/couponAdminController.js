import {
  createNewCoupon,
  updateExistingCoupon,
  fetchAllCoupons,
  toggleCouponActiveStatus,
  softDeleteCoupon,
} from "../../services/admin/index.js";

import { HTTP_STATUS } from "../../constants/index.js";

export const createCoupon = async (req, res, next) => {
  try {
    const coupon = await createNewCoupon(req.body);
    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: `Coupon "${coupon.code}" created successfully!`,
      data: coupon,
    });
  } catch (err) {
    next(err);
  }
};

export const updateCoupon = async (req, res, next) => {
  try {
    const coupon = await updateExistingCoupon(req.params.id, req.body);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Coupon "${coupon.code}" updated successfully!`,
      data: coupon,
    });
  } catch (err) {
    next(err);
  }
};

export const getAllCoupons = async (req, res, next) => {
  try {
    const result = await fetchAllCoupons(req.query);
    return res.status(HTTP_STATUS.OK).json(result);
  } catch (err) {
    next(err);
  }
};

export const toggleCouponStatus = async (req, res, next) => {
  try {
    const coupon = await toggleCouponActiveStatus(req.params.id);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Coupon "${coupon.code}" is now ${coupon.isActive ? "Active" : "Inactive"}.`,
      data: coupon,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteCoupon = async (req, res, next) => {
  try {
    const coupon = await softDeleteCoupon(req.params.id);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Coupon "${coupon.code}" deleted successfully.`,
      data: coupon,
    });
  } catch (err) {
    next(err);
  }
};
