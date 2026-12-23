import Cart from "../../../models/Cart.js";
import Variant from "../../../models/Variant.js";
import { getOrCreateCart } from "./getOrCreateCart.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const updateCartItemQuantity = async ({
  userId,
  variantId,
  quantity,
}) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    const err = new Error(MESSAGES.CART.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.variant.toString() === variantId,
  );

  if (itemIndex === -1) {
    const err = new Error(MESSAGES.CART.ITEM_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  const variant = await Variant.findById(variantId);
  if (!variant || variant.stock < quantity) {
    const err = new Error(`Only ${variant?.stock || 0} units available`);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  cart.items[itemIndex].quantity = quantity;
  await cart.save();
  return getOrCreateCart(userId);
};

export default updateCartItemQuantity;
