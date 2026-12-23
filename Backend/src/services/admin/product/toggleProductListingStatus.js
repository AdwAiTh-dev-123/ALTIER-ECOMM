import Product from "../../../models/Product.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const toggleProductListingStatus = async (id) => {
  const product = await Product.findById(id);
  if (!product) {
    const err = new Error(MESSAGES.PRODUCT.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  product.isListed = !product.isListed;
  await product.save();
  return product;
};

export default toggleProductListingStatus;
