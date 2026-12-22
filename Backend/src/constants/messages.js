export const MESSAGES = Object.freeze({
  COMMON: Object.freeze({
    SERVER_ERROR:
      "An unexpected internal server error occurred. Please try again later.",
    INTERNAL_ERROR: "Internal Server Error",
    RESOURCE_NOT_FOUND: "Resource not found",
    ACCOUNT_RESTRICTED: "Account access has been restricted by administrator",
    ADMIN_PRIVILEGES_REQUIRED: "Forbidden: Admin privileges required",
    ALLOWED_IMAGE_FORMATS:
      "Only .jpg, .jpeg, .png, and .webp images are allowed.",
    AUTH_FAILED: "Authentication failed",
    AUTH_REQUIRED: "Authentication required",
    AUTH_REQUIRED_TOKEN: "Authentication required. Token is missing or invalid",
    NO_IMAGE_PROVIDED: "No image file provided",
    SESSION_EXPIRED: "Session expired or invalid token",
    TOO_MANY_AUTH_ATTEMPTS:
      "Too many authentication attempts. Please try again after 15 minutes.",
    TOO_MANY_REQUESTS:
      "Too many requests from this IP, please try again after 15 minutes.",
    UNSUPPORTED_IMAGE_FORMAT:
      "Unsupported file format. Please upload JPG, PNG, or WebP images.",
    PAYMENT_FAILED_DEFAULT: "Payment failed or dismissed by user",
    PAYMENT_GATEWAY_REJECTED: "Payment gateway rejected the top-up order.",
  }),

  AUTH: Object.freeze({
    LOGIN_SUCCESS: "Login Successful",
    REGISTER_SUCCESS: "User Registered Successfully",
    LOGOUT_SUCCESS: "Logged out successfully",
    GOOGLE_AUTH_SUCCESS: "Successfully authenticated with Google",
    GOOGLE_TOKEN_REQUIRED: "Google authentication token is required",
    GOOGLE_SIGN_IN_ACCOUNT:
      "This account uses Google Sign-In. Please sign in with Google.",
    INVALID_CREDENTIALS: "Invalid email or password",
    ACCOUNT_SUSPENDED: "Your account has been suspended by an administrator",
    EMAIL_EXISTS: "An account with this email already exists",
    EMAIL_EXISTS_SIGN_IN:
      "An account with this email already exists. Please sign in instead",
    EMAIL_REQUIRED: "Email address is required",
    EMAIL_AND_PASSWORD_REQUIRED: "Email and Password are required",
    NEW_EMAIL_REQUIRED: "New email address is required",
    NEW_EMAIL_AND_OTP_REQUIRED:
      "Both new email address and verification code are required",
    SAME_EMAIL: "New email cannot be the same as your current email",
    EMAIL_UPDATED: "Email address updated successfully",
    INVALID_EMAIL: "Please provide a valid email address",
    USER_NOT_FOUND: "User not found",
    NO_ACCOUNT_WITH_EMAIL: "No account found with this email address",
    CURRENT_PASSWORD_REQUIRED: "Please enter your current password",
    INCORRECT_CURRENT_PASSWORD: "Current password is incorrect",
    NEW_PASSWORD_REQUIRED:
      "New password and confirmation password are required",
    NEW_PASSWORD_MISMATCH: "New password and confirmation password do not match",
    WEAK_PASSWORD:
      "New password must be at least 8 characters long and contain uppercase, lowercase, numbers, and special characters.",
    PASSWORD_UPDATED: "Password updated successfully",
    PASSWORD_RESET_LINK_SENT:
      "Password reset link has been dispatched to your email address.",
    PASSWORD_RESET_INVALID:
      "Password reset link is invalid or has expired. Please request a new one.",
    PASSWORD_RESET_SUCCESS:
      "Password reset successful! Please sign in with your new password",
    RESET_TOKEN_AND_PASSWORD_REQUIRED: "Reset token and password are required",
    REGISTER_FIELDS_REQUIRED:
      "Name, email, password, and verification code are required",
    INVALID_FULL_NAME:
      "Please enter a valid full name (2-50 alphabetic characters).",
    USERNAME_REQUIRED: "Username / full name is required.",
    INVALID_USERNAME:
      "Please enter a valid name (2-50 characters, letters, spaces, hyphens, and apostrophes only).",
    OTP_SENT: "Verification code sent to email",
    CHANGE_EMAIL_OTP_SENT: "Verification code sent to your new email address",
    INVALID_OTP_LENGTH: "Verification code must be exactly 6 digits",
    INVALID_OR_EXPIRED_OTP: "Invalid or expired verification code",
    INVALID_OR_EXPIRED_TOKEN: "Invalid or expired verification token",
    OTP_EXPIRED: "Verification code has expired. Please request a new one",
    PROFILE_UPDATED: "Username updated successfully!",
    AVATAR_UPDATED: "Profile photo updated successfully",
  }),

  PRODUCT: Object.freeze({
    CREATED: "Product created successfully",
    UPDATED: "Product updated successfully",
    DELETED: "Product and associated variants deleted successfully",
    NOT_FOUND: "Product not found",
    UNAVAILABLE: "This product is no longer available",
    OUT_OF_STOCK: "This item is out of stock",
    NAME_REQUIRED: "Product name is required",
    INVALID_CATEGORY: "A valid category ID is required.",
    VARIANT_REQUIRED: "A product must have at least one variant.",
  }),

  CATEGORY: Object.freeze({
    CREATED: "Category created successfully",
    UPDATED: "Category updated successfully",
    NOT_FOUND: "Category not found",
    ALREADY_EXISTS: "A category with this name already exists",
    ANOTHER_EXISTS: "Another category with this name already exists",
    INVALID_ID: "Invalid category ID.",
    NAME_REQUIRED: "Category name is required",
    NAME_LENGTH: "Category name must be between 2 and 50 characters.",
    UNAVAILABLE: "The category for this product is currently unavailable",
  }),

  CART: Object.freeze({
    NOT_FOUND: "Cart not found",
    EMPTY: "Your shopping bag is empty.",
    CLEARED: "Cart cleared successfully",
    ADMIN_CANNOT_ADD: "Administrators cannot add items to cart",
    ITEM_ADDED: "Item added to bag successfully",
    ITEM_REMOVED: "Item removed from bag",
    ITEM_NOT_FOUND: "Item not found in your cart",
    ITEM_UNAVAILABLE: "Item variant is no longer available",
    ITEMS_NO_LONGER_AVAILABLE:
      "One or more items in your cart are no longer available.",
    QUANTITY_UPDATED: "Quantity updated successfully",
    QUANTITY_RANGE: "Quantity must be an integer between 1 and 10.",
    PRODUCT_AND_VARIANT_REQUIRED: "Product ID and Variant ID are required.",
    VARIANT_AND_QUANTITY_REQUIRED:
      "Variant ID and target quantity are required.",
    INVALID_PRODUCT_OR_VARIANT_ID: "Invalid product or variant id.",
    INVALID_VARIANT_ID: "Invalid variant ID.",
    WISHLIST_CLEARED: "Wishlist cleared successfully",
  }),

  ORDER: Object.freeze({
    NOT_FOUND: "Order not found",
    RETRY_NOT_FOUND: "Original order record not found for retry.",
    ITEM_NOT_FOUND: "Item not found in this order.",
    INVALID_ID: "Invalid order ID",
    INVALID_ITEM_ID: "Invalid item ID",
    INVALID_RETURN_DECISION: 'Decision must be either "Approved" or "Rejected".',
    INVALID_PAYMENT_SIGNATURE:
      "Invalid payment signature. Verification failed.",
    MISSING_RAZORPAY_PARAMS:
      "Missing Razorpay verification parameters (order ID, payment ID, or signature).",
    PLACED: "Order placed successfully!",
    PLACED_WALLET: "Order placed successfully using wallet!",
    PAYMENT_VERIFIED: "Payment verified successfully!",
    PAYMENT_FAILURE_RECORDED: "Payment failure recorded",
    ALREADY_PAID: "This order is already paid.",
    CANCELLED: "Order cancelled successfully",
    ITEM_CANCELLED: "Item cancelled successfully",
    ALREADY_CANCELLED: "This item has already been cancelled.",
    RETURN_REQUESTED: "Return request submitted successfully",
    ITEM_RETURN_REQUESTED: "Return request for item submitted successfully",
    RETURN_PROCESSED: "Return request processed successfully.",
    RETURN_REASON_REQUIRED: "A return reason is required.",
    RETURN_ALREADY_PENDING:
      "A return request is already pending for this item.",
    RETURN_ONLY_DELIVERED:
      "Only delivered orders are eligible for return requests.",
    NO_PENDING_RETURN: "No pending return request found for this item.",
    COMMENT_TOO_LONG: "Comment must not exceed 500 characters.",
    INVENTORY_CHANGED:
      "Inventory changed during checkout. Please review your bag.",
    STOCK_CHANGED_PAYMENT:
      "Stock changed before payment completion. Please contact support.",
    STOCK_CHANGED_REFUNDED:
      "Stock changed during payment. Your wallet has been refunded.",
  }),

  ADDRESS: Object.freeze({
    NOT_FOUND: "Address not found",
    DELIVERY_NOT_FOUND: "Delivery address not found.",
    ID_REQUIRED: "Shipping address ID is required to place an order.",
    INVALID_ID: "Invalid shipping address ID.",
    INVALID_ID_PARAM: "Invalid address ID parameter.",
    FIELDS_REQUIRED:
      "Full name, phone, street address, city, state, and postal code are all required.",
    INVALID_PHONE: "Please enter a valid 10-digit mobile number.",
    INVALID_POSTAL_CODE: "Postal code must be a valid 6-digit PIN code.",
    INVALID_TYPE: "Address type must be Home, Work, or Other.",
    ADMIN_NO_ADDRESSES: "Admin accounts do not have delivery addresses",
    ADMIN_CANNOT_CREATE: "Admin accounts cannot create delivery addresses",
    ADMIN_CANNOT_MANAGE: "Admin accounts cannot manage delivery addresses",
    SAVED: "Address saved successfully",
    UPDATED: "Address updated successfully",
    DELETED: "Address deleted successfully",
    DEFAULT_UPDATED: "Default address updated successfully",
  }),

  COUPON: Object.freeze({
    NOT_FOUND: "Coupon not found.",
    CODE_REQUIRED: "Coupon code is required.",
    ENTER_VALID_CODE: "Please enter a valid coupon code",
    CODE_LENGTH: "Coupon code must be between 3 and 20 characters.",
    INVALID_DISCOUNT_TYPE:
      "Discount type must be either 'PERCENTAGE' or 'FLAT'.",
    DISCOUNT_POSITIVE: "Discount value must be a positive number greater than 0.",
    PERCENTAGE_RANGE: "Percentage discount must be between 1% and 100%.",
    VALID_START_DATE: "A valid start date is required.",
    VALID_END_DATE: "A valid end date is required.",
    END_AFTER_START: "End date must be after the start date.",
    MIN_PURCHASE_NON_NEGATIVE: "Minimum purchase amount must be 0 or higher.",
    MAX_DISCOUNT_NON_NEGATIVE: "Max discount amount must be 0 or higher.",
    INVALID_APPLICABILITY:
      "Applicability type must be 'ALL', 'CATEGORY', or 'PRODUCT'.",
    INVALID_ID: "Invalid coupon ID format.",
  }),

  OFFER: Object.freeze({
    NOT_FOUND: "Offer not found.",
    DELETED: "Offer deleted successfully.",
    END_AFTER_START: "Offer end date must be after start date.",
    PRODUCT_REQUIRED: "Please select a product for this product offer.",
    CATEGORY_REQUIRED: "Please select a category for this category offer.",
  }),

  WALLET: Object.freeze({
    MIN_AMOUNT: "Amount must be at least 1",
    DEBIT_FAILED: "Failed to debit wallet. Please ensure balance is sufficient.",
  }),

  WISHLIST: Object.freeze({
    ADDED: "Added to wishlist",
    REMOVED: "Removed from wishlist",
    MOVED_TO_BAG: "Item moved to your bag",
    CLEARED: "Wishlist cleared successfully",
    OUT_OF_STOCK: "Selected item is currently out of stock",
  }),
});
