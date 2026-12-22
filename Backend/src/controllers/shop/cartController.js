import {
  getOrCreateCart,
  addItemToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearEntireCart,
} from "../../services/shop/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    return res.status(HTTP_STATUS.OK).json({ success: true, data: cart });
  } catch (err) {
    next(err);
  }
};

const addToCart = async (req, res, next) => {
  try {
    if (req.user.role === "admin") {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: MESSAGES.CART.ADMIN_CANNOT_ADD,
      });
    }

    const { productId, variantId, quantity } = req.body;
    const cart = await addItemToCart({
      userId: req.user._id,
      productId,
      variantId,
      quantity,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.CART.ITEM_ADDED,
      data: cart,
    });
  } catch (err) {
    next(err);
  }
};

const updateCartQuantity = async (req, res, next) => {
  try {
    const { variantId, quantity } = req.body;
    const cart = await updateCartItemQuantity({
      userId: req.user._id,
      variantId,
      quantity,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.CART.QUANTITY_UPDATED,
      data: cart,
    });
  } catch (err) {
    next(err);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const cart = await removeCartItem({
      userId: req.user._id,
      variantId: req.params.variantId,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.CART.ITEM_REMOVED,
      data: cart,
    });
  } catch (err) {
    next(err);
  }
};

const clearCart = async (req, res, next) => {
  try {
    await clearEntireCart(req.user._id);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.CART.CLEARED,
    });
  } catch (err) {
    next(err);
  }
};

export {
  getCart,
  addToCart,
  updateCartQuantity,
  removeFromCart,
  clearCart,
};
