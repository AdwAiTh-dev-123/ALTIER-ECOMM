// Category services
export { fetchAllCategories } from "./category/fetchAllCategories.js";
export { createNewCategory } from "./category/createNewCategory.js";
export { updateCategoryDetails } from "./category/updateCategoryDetails.js";
export { toggleCategoryListingStatus } from "./category/toggleCategoryListingStatus.js";
export { softDeleteCategory } from "./category/softDeleteCategory.js";

// Order services
export { fetchAllOrdersForAdmin } from "./order/fetchAllOrdersForAdmin.js";
export { fetchAdminOrderById } from "./order/fetchAdminOrderById.js";
export { updateOrderStatusWorkflow } from "./order/updateOrderStatusWorkflow.js";
export { reviewCustomerReturnRequest } from "./order/reviewCustomerReturnRequest.js";
export { reviewCustomerItemReturnRequest } from "./order/reviewCustomerItemReturnRequest.js";

// Product services
export { fetchAllAdminProducts } from "./product/fetchAllAdminProducts.js";
export { createProductWithVariantsService } from "./product/createProductWithVariantsService.js";
export { updateProductWithVariantsService } from "./product/updateProductWithVariantsService.js";
export { toggleProductListingStatus } from "./product/toggleProductListingStatus.js";
export { deleteProductAndVariants } from "./product/deleteProductAndVariants.js";
export { uploadProductImageService } from "./product/uploadProductImageService.js";

// User services
export { fetchAllUsers } from "./user/fetchAllUsers.js";
export { toggleUserBlockStatus } from "./user/toggleUserBlockStatus.js";

// Coupon services
export {
  createNewCoupon,
  updateExistingCoupon,
  fetchAllCoupons,
  toggleCouponActiveStatus,
  softDeleteCoupon,
} from "./coupon/couponAdminService.js";

// Offer services
export {
  createNewOffer,
  fetchAllOffers,
  updateExistingOffer,
  toggleOfferStatus,
  deleteOffer,
} from "./offer/offerAdminService.js";

// Sales report services
export { fetchSalesReportService } from "./report/fetchSalesReportService.js";
