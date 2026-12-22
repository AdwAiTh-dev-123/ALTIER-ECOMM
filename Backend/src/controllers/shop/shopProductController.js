import {
  fetchStorefrontCategoryList,
  fetchStorefrontProductsCatalog,
  fetchStorefrontProductById,
} from "../../services/shop/index.js";

import { HTTP_STATUS } from "../../constants/index.js";

export const getStorefrontCategories = async (req, res, next) => {
  try {
    const categories = await fetchStorefrontCategoryList();
    return res.status(HTTP_STATUS.OK).json({ success: true, count: categories.length, data: categories });
  } catch (err) {
    next(err);
  }
};

export const getStorefrontProducts = async (req, res, next) => {
  try {
    const result = await fetchStorefrontProductsCatalog(req.query);
    return res.status(HTTP_STATUS.OK).json(result);
  } catch (err) {
    next(err);
  }
};

export const getStorefrontProductById = async (req, res, next) => {
  try {
    const product = await fetchStorefrontProductById(req.params.id);
    return res.status(HTTP_STATUS.OK).json({ success: true, data: product });
  } catch (err) {
    next(err);
  }
};
