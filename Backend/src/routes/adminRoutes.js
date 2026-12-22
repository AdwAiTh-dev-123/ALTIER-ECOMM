import express from "express";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import { adminMiddleware } from "../middlewares/adminMiddleware.js";
import multer from "multer";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";
import {
  getAllUsers,
  toggleUserBlock,
} from "../controllers/admin/userAdminController.js";
import {
  createCategory,
  getAllCategories,
  toggleCategoryListing,
  deleteCategory,
  updateCategory,
} from "../controllers/admin/categoryAdminController.js";
import {
  createProductWithVariants,
  getAllProducts,
  toggleProductListing,
  updateProductWithVariants,
  deleteProduct,
} from "../controllers/admin/productAdminController.js";
import {
  getAllAdminOrders,
  getAdminOrderById,
  downloadAdminOrderInvoice,
  updateOrderStatus,
  reviewReturnRequest,
} from "../controllers/admin/orderAdminController.js";
import {
  validateCategoryInput,
  validateCategoryIdParam,
  validateProductWithVariants,
  validateOrderStatusUpdate,
  validateReturnReview,
  validateCreateCoupon,
  validateCouponIdParam,
} from "../validators/admin/index.js";
import {
  getAdminSalesReport,
  downloadAdminSalesReport,
} from "../controllers/admin/salesReportAdminController.js";
import {
  createCoupon,
  getAllCoupons,
  updateCoupon,
  toggleCouponStatus,
  deleteCoupon,
} from "../controllers/admin/couponAdminController.js";
import {
  createOffer,
  getAllOffers,
  updateOffer,
  toggleOffer,
  removeOffer,
} from "../controllers/admin/offerAdminController.js";

import { HTTP_STATUS, MESSAGES } from "../constants/index.js";
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/jpg",
    ];
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      const error = new Error(MESSAGES.COMMON.UNSUPPORTED_IMAGE_FORMAT);
      error.statusCode = HTTP_STATUS.BAD_REQUEST;
      cb(error, false);
    }
  },
});

const router = express.Router();

router.use(authMiddleware, adminMiddleware);

router.get("/users", getAllUsers);
router.patch("/users/:id", toggleUserBlock);

router.get("/category", getAllCategories);
router.post("/category", validateCategoryInput, createCategory);
router.put(
  "/category/:id",
  validateCategoryIdParam,
  validateCategoryInput,
  updateCategory,
);
router.patch("/category/:id", validateCategoryIdParam, toggleCategoryListing);
router.delete("/category/:id", validateCategoryIdParam, deleteCategory);

router.get("/products", getAllProducts);
router.post(
  "/products",
  validateProductWithVariants,
  createProductWithVariants,
);
router.put(
  "/products/:id",
  validateProductWithVariants,
  updateProductWithVariants,
);
router.patch("/products/:id", toggleProductListing);
router.delete("/products/:id", deleteProduct);

router.post("/upload-image", upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.COMMON.NO_IMAGE_PROVIDED,
      });
    }

    const secureUrl = await uploadBufferToCloudinary(
      req.file.buffer,
      "altier/products",
    );
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      url: secureUrl,
    });
  } catch (err) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: err.message,
    });
  }
});

//order management
router.get("/orders", getAllAdminOrders);
router.get("/orders/:id", getAdminOrderById);
router.get("/orders/:id/invoice", downloadAdminOrderInvoice);
router.patch(
  "/orders/:id/status",
  validateOrderStatusUpdate,
  updateOrderStatus,
);
router.patch(
  "/orders/:id/return-review",
  validateReturnReview,
  reviewReturnRequest,
);
router.patch(
  "/orders/:id/items/:itemId/return-review",
  validateReturnReview,
  reviewReturnRequest,
);

//Sales report routes
router.get("/sales-report", getAdminSalesReport);
router.get("/sales-report/download", downloadAdminSalesReport);

//Coupon
router.get("/coupons", getAllCoupons);
router.post("/coupons", validateCreateCoupon, createCoupon);
router.put(
  "/coupons/:id",
  validateCouponIdParam,
  validateCreateCoupon,
  updateCoupon,
);
router.patch("/coupons/:id/toggle", validateCouponIdParam, toggleCouponStatus);
router.delete("/coupons/:id", validateCouponIdParam, deleteCoupon);

// Offer routes:
router.get("/offers", getAllOffers);
router.post("/offers", createOffer);
router.put("/offers/:id", updateOffer);
router.patch("/offers/:id/toggle", toggleOffer);
router.delete("/offers/:id", removeOffer);

export default router;
