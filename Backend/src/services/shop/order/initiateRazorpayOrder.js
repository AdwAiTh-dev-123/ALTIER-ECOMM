import { razorpayInstance } from "../../../config/razorpay.js";
import Order from "../../../models/Order.js";
import Cart from "../../../models/Cart.js";
import Variant from "../../../models/Variant.js";
import Address from "../../../models/Address.js";
import { validateAndCalculateCoupon } from "../coupon/couponValidationService.js";

import {
  HTTP_STATUS,
  ORDER_STATUS,
  PAYMENT_STATUS,
  PAYMENT_METHOD,
  MESSAGES,
} from "../../../constants/index.js";
const generateOrderId = () => {
  const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${dateStr}-${randomSuffix}`;
};

export const initiateRazorpayOrder = async ({
  userId,
  addressId,
  retryOrderId,
  couponCode = null,
}) => {
  let address;
  let orderItems = [];
  let subtotal = 0;
  let existingOrder = null;
  let couponResult = { hasCoupon: false, coupon: null, discountAmount: 0 };
  let couponDiscount = 0;
  let shippingFee = 0;
  let totalAmount = 0;

  if (retryOrderId) {
    existingOrder = await Order.findOne({
      orderId: retryOrderId,
      user: userId,
    });
    if (!existingOrder) {
      const err = new Error(MESSAGES.ORDER.RETRY_NOT_FOUND);
      err.statusCode = HTTP_STATUS.NOT_FOUND;
      throw err;
    }
    if (existingOrder.paymentStatus === PAYMENT_STATUS.PAID) {
      const err = new Error(MESSAGES.ORDER.ALREADY_PAID);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      throw err;
    }

    orderItems = existingOrder.items;
    subtotal = existingOrder.pricing.subtotal;
    couponDiscount = existingOrder.pricing.couponDiscount || 0;
    shippingFee = existingOrder.pricing.shippingFee;
    totalAmount = existingOrder.pricing.totalAmount;

    for (const item of orderItems) {
      const variant = await Variant.findById(item.variant);
      if (
        !variant ||
        variant.isDeleted ||
        !variant.isListed ||
        variant.stock < item.quantity
      ) {
        const err = new Error(`Cannot retry: "${item.title}" is no longer in stock.`);
        err.statusCode = HTTP_STATUS.BAD_REQUEST;
        throw err;
      }
    }
  } else {
    address = await Address.findOne({ _id: addressId, user: userId });
    if (!address) {
      const err = new Error(MESSAGES.ADDRESS.DELIVERY_NOT_FOUND);
      err.statusCode = HTTP_STATUS.NOT_FOUND;
      throw err;
    }

    const cart = await Cart.findOne({ user: userId })
      .populate({
        path: "items.product",
        select: "name category isListed isDeleted",
      })
      .populate("items.variant");

    if (!cart || cart.items.length === 0) {
      const err = new Error(MESSAGES.CART.EMPTY);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      throw err;
    }

    for (const item of cart.items) {
      const { product, variant, quantity } = item;
      if (
        !variant ||
        !product ||
        variant.isDeleted ||
        !variant.isListed ||
        product.isDeleted ||
        !product.isListed
      ) {
        const err = new Error(MESSAGES.CART.ITEMS_NO_LONGER_AVAILABLE);
        err.statusCode = HTTP_STATUS.BAD_REQUEST;
        throw err;
      }

      if (variant.stock < quantity) {
        const err = new Error(`Insufficient stock for "${product.name}". Only ${variant.stock} left.`);
        err.statusCode = HTTP_STATUS.BAD_REQUEST;
        throw err;
      }

      const itemTotal = item.price * quantity;
      subtotal += itemTotal;
      orderItems.push({
        product: product._id,
        variant: variant._id,
        title: product.name,
        color: variant.color,
        size: variant.size,
        image: variant.images?.[0] || "",
        price: item.price,
        quantity,
        itemTotal,
      });
    }

    // 2. Validate Coupon and Calculate Discount
    couponResult = await validateAndCalculateCoupon({
      couponCode,
      userId,
      cart,
    });

    couponDiscount = couponResult.hasCoupon ? couponResult.discountAmount : 0;
    shippingFee =
      subtotal - couponDiscount >= 1500 || subtotal >= 1500 ? 0 : 99;
    totalAmount = Math.max(0, subtotal - couponDiscount) + shippingFee;
  }

  const rzpOrder = await razorpayInstance.orders.create({
    amount: Math.round(totalAmount * 100),
    currency: "INR",
    receipt: existingOrder ? existingOrder.orderId : generateOrderId(),
  });

  let finalOrder;
  if (existingOrder) {
    existingOrder.razorpayDetails.orderId = rzpOrder.id;
    existingOrder.paymentStatus = PAYMENT_STATUS.PENDING;
    existingOrder.statusHistory.push({
      status: ORDER_STATUS.PENDING,
      timestamp: new Date(),
      comment: `Payment retry initiated (Razorpay Order: ${rzpOrder.id})`,
      updatedBy: "Customer",
    });
    finalOrder = await existingOrder.save();
  } else {
    finalOrder = await Order.create({
      orderId: rzpOrder.receipt,
      user: userId,
      items: orderItems,
      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        streetAddress: address.streetAddress,
        apartment: address.apartment || "",
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country || "India",
      },
      pricing: {
        subtotal,
        shippingFee,
        couponDiscount,
        couponCode: couponResult.hasCoupon ? couponResult.coupon.code : null,
        totalAmount,
      },
      coupon: couponResult.hasCoupon ? couponResult.coupon._id : null,
      paymentMethod: PAYMENT_METHOD.RAZORPAY,
      paymentStatus: PAYMENT_STATUS.PENDING,
      orderStatus: ORDER_STATUS.PENDING,
      razorpayDetails: { orderId: rzpOrder.id },
      statusHistory: [
        {
          status: ORDER_STATUS.PENDING,
          timestamp: new Date(),
          comment: "Razorpay payment initiated",
          updatedBy: "Customer",
        },
      ],
    });
  }

  return {
    keyId: process.env.RAZORPAY_KEY_ID,
    razorpayOrderId: rzpOrder.id,
    amount: rzpOrder.amount,
    currency: rzpOrder.currency,
    orderId: finalOrder.orderId,
  };
};

export default initiateRazorpayOrder;
