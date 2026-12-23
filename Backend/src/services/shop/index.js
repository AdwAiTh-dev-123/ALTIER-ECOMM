// Order services
export { processCodOrder } from "./order/processCodOrder.js";
export { processWalletOrder } from "./order/processWalletOrder.js";
export { initiateRazorpayOrder } from "./order/initiateRazorpayOrder.js";
export { verifyAndCompletePayment } from "./order/verifyAndCompletePayment.js";
export { recordPaymentFailure } from "./order/recordPaymentFailure.js";
export { fetchOrderDetails } from "./order/fetchOrderDetails.js";
export { fetchUserOrdersList } from "./order/fetchUserOrdersList.js";
export { cancelUserOrder } from "./order/cancelUserOrder.js";
export { cancelOrderItem } from "./order/cancelOrderItem.js";
export { requestOrderReturn } from "./order/requestOrderReturn.js";
export { requestOrderItemReturn } from "./order/requestOrderItemReturn.js";

// Cart services
export { getOrCreateCart } from "./cart/getOrCreateCart.js";
export { addItemToCart } from "./cart/addItemToCart.js";
export { updateCartItemQuantity } from "./cart/updateCartItemQuantity.js";
export { removeCartItem } from "./cart/removeCartItem.js";
export { clearEntireCart } from "./cart/clearEntireCart.js";

// Address services
export { getAddressesForUser } from "./address/getAddressesForUser.js";
export { createAddress } from "./address/createAddress.js";
export { updateAddressById } from "./address/updateAddressById.js";
export { deleteAddressById } from "./address/deleteAddressById.js";
export { setAsDefaultAddress } from "./address/setAsDefaultAddress.js";

// Wishlist services
export {
  fetchUserWishlist,
  toggleProductWishlist,
  moveWishlistItemToCart,
  clearEntireWishlist,
} from "./wishlist/wishlistService.js";

// Catalog services
export {
  fetchStorefrontCategoryList,
  fetchStorefrontProductsCatalog,
  fetchStorefrontProductById,
} from "./catalog/shopCatalogService.js";

// Wallet services
export {
  getOrCreateWallet,
  initiateAddMoney,
  verifyAndCreditWallet,
  creditWalletRefund,
} from "./wallet/walletService.js";

// Coupon services
export {
  validateAndCalculateCoupon,
  markCouponAsUsed,
} from "./coupon/couponValidationService.js";
