import Product from "../../../models/Product.js";
import Variant from "../../../models/Variant.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const deleteProductAndVariants = async (id) => {
    const product = await Product.findById(id);
    if (!product) {
        const err = new Error(MESSAGES.PRODUCT.NOT_FOUND);
        err.statusCode = HTTP_STATUS.NOT_FOUND;
        throw err;
    }

    product.isDeleted = true;
    product.isListed = false;
    await product.save();

    await Variant.updateMany({ product: id }, { $set: { isDeleted: true, isListed: false } });
    return true;
};

export default deleteProductAndVariants;
