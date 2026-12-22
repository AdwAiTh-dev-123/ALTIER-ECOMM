import {
  fetchAllAdminProducts,
  createProductWithVariantsService,
  updateProductWithVariantsService,
  toggleProductListingStatus,
  deleteProductAndVariants,
} from "../../services/admin/index.js";
import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

const getAllProducts = async (req, res, next) => {
  try {
    const result = await fetchAllAdminProducts(req.query);
    return res.status(HTTP_STATUS.OK).json(result);
  } catch (err) {
    next(err);
  }
};

const createProductWithVariants = async (req, res, next) => {
  try {
    const { name, categoryId, description, variants, gender } = req.body;
    const result = await createProductWithVariantsService({
      name,
      categoryId,
      description,
      variants,
      gender,
    });

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.PRODUCT.CREATED,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

const updateProductWithVariants = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, categoryId, description, variants, gender } = req.body;
    const result = await updateProductWithVariantsService({
      id,
      name,
      description,
      categoryId,
      variants,
      gender,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.PRODUCT.UPDATED,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

const toggleProductListing = async (req, res, next) => {
  try {
    const product = await toggleProductListingStatus(req.params.id);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Product is now ${product.isListed ? "Listed" : "Unlisted"}`,
      data: product,
    });
  } catch (err) {
    next(err);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    await deleteProductAndVariants(req.params.id);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.PRODUCT.DELETED,
    });
  } catch (err) {
    next(err);
  }
};

export {
  getAllProducts,
  createProductWithVariants,
  updateProductWithVariants,
  toggleProductListing,
  deleteProduct,
};
