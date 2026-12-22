import {
  fetchUserWishlist,
  toggleProductWishlist,
  moveWishlistItemToCart,
  clearEntireWishlist,
} from "../../services/shop/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const getWishlist = async (req, res, next) => {
  try {
    const products = await fetchUserWishlist(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json({ success: true, count: products.length, data: products });
  } catch (err) {
    next(err);
  }
};

export const toggleWishlist = async (req, res, next) => {
  try {
    const { isAdded, count } = await toggleProductWishlist({
      userId: req.user._id,
      productId: req.body.productId,
      variantId: req.body.variantId,
    });
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: isAdded ? MESSAGES.WISHLIST.ADDED : MESSAGES.WISHLIST.REMOVED,
      isWishlisted: isAdded,
      count,
    });
  } catch (err) {
    next(err);
  }
};

export const moveToBag = async (req, res, next) => {
  try {
    const cart = await moveWishlistItemToCart({
      userId: req.user._id,
      productId: req.body.productId,
      variantId: req.body.variantId,
    });
    return res
      .status(HTTP_STATUS.OK)
      .json({ success: true, message: MESSAGES.WISHLIST.MOVED_TO_BAG, data: cart });
  } catch (err) {
    next(err);
  }
};

export const clearWishlist = async (req, res, next) => {
  try {
    await clearEntireWishlist(req.user._id);
    return res
      .status(HTTP_STATUS.OK)
      .json({ success: true, message: MESSAGES.WISHLIST.CLEARED });
  } catch (err) {
    next(err);
  }
};
