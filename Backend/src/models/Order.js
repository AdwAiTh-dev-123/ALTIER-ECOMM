import {
  ORDER_STATUS,
  ORDER_STATUS_VALUES,
  PAYMENT_STATUS,
  PAYMENT_STATUS_VALUES,
  PAYMENT_METHOD_VALUES,
  RETURN_REQUEST_STATUS,
  RETURN_REQUEST_STATUS_VALUES,
} from "../constants/index.js";
import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Variant",
      required: true,
    },
    title: { type: String, required: true },
    color: { type: String, required: true },
    size: { type: String, required: true },
    image: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 1 },
    itemTotal: { type: Number, required: true, min: 0 },

    status: {
      type: String,
      enum: ORDER_STATUS_VALUES,
      default: ORDER_STATUS.CONFIRMED,
    },
    cancellation: {
      reason: {
        type: String,
        default: null,
      },
      cancelledAt: {
        type: Date,
        default: null,
      },
    },
    returnRequest: {
      reason: { type: String, default: null },
      comment: { type: String, default: null },
      status: {
        type: String,
        enum: RETURN_REQUEST_STATUS_VALUES,
        default: RETURN_REQUEST_STATUS.NONE,
      },
      requestedAt: {
        type: Date,
        default: null,
      },
      reviewedAt: {
        type: Date,
        default: null,
      },
      adminNote: {
        type: String,
        default: null,
      },
    },
  },
  { _id: true },
);

const OrderSchema = new mongoose.Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: [OrderItemSchema],
    shippingAddress: {
      fullName: { type: String, required: true },
      phone: { type: String, required: true },
      streetAddress: { type: String, required: true },
      apartment: { type: String, default: "" },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: Number, required: true },
      country: { type: String, default: "India" },
    },
    pricing: {
      subtotal: { type: Number, required: true, min: 0 },
      shippingFee: { type: Number, required: true, default: 0 },
      couponDiscount: { type: Number, default: 0, min: 0 },
      couponCode: { type: String, default: null },
      totalAmount: { type: Number, required: true, min: 0 },
    },
    coupon: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Coupon",
      default: null,
    },
    paymentMethod: {
      type: String,
      enum: PAYMENT_METHOD_VALUES,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: PAYMENT_STATUS_VALUES,
      default: PAYMENT_STATUS.PENDING,
      index: true,
    },
    razorpayDetails: {
      orderId: { type: String, default: null },
      paymentId: { type: String, default: null },
      signature: { type: String, default: null },
    },
    orderStatus: {
      type: String,
      enum: ORDER_STATUS_VALUES,
      default: ORDER_STATUS.PENDING,
      index: true,
    },

    cancellation: {
      reason: { type: String, default: null },
      cancelledAt: { type: Date, default: null },
    },
    returnRequest: {
      reason: { type: String, default: null },
      status: {
        type: String,
        enum: RETURN_REQUEST_STATUS_VALUES,
        default: RETURN_REQUEST_STATUS.NONE,
      },
      requestedAt: { type: Date, default: null },
      reviewedAt: { type: Date, default: null },
      adminNote: { type: String, default: null },
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        timestamp: { type: Date, default: Date.now },
        comment: { type: String, default: "" },
        updatedBy: { type: String, default: "System" },
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("Order", OrderSchema);
