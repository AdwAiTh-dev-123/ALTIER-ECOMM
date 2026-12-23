import Cart from "../../../models/Cart.js";
import { getOrCreateCart } from "./getOrCreateCart.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const removeCartItem = async ({ userId, variantId }) => {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    const err = new Error(MESSAGES.CART.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  cart.items = cart.items.filter(
    (item) => item.variant.toString() !== variantId,
  );
  await cart.save();
  return getOrCreateCart(userId);
};

export default removeCartItem;
