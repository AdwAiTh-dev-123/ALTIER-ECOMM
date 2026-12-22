import {
  processCodOrder,
  initiateRazorpayOrder,
  verifyAndCompletePayment,
  recordPaymentFailure,
  fetchOrderDetails,
  fetchUserOrdersList,
  cancelUserOrder,
  requestOrderReturn,
  cancelOrderItem,
  requestOrderItemReturn,
} from "../../services/shop/index.js";
import { generatePdfInvoice } from "../../utils/invoicePdfGenerator.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const createCodOrder = async (req, res, next) => {
  try {
    const order = await processCodOrder({
      userId: req.user._id,
      addressId: req.body.addressId,
      couponCode: req.body.couponCode,
    });
    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.ORDER.PLACED,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const createRazorpayOrder = async (req, res, next) => {
  try {
    const { addressId, retryOrderId, couponCode } = req.body;
    const result = await initiateRazorpayOrder({
      userId: req.user._id,
      addressId,
      retryOrderId,
      couponCode,
    });
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      ...result,
    });
  } catch (err) {
    next(err);
  }
};

export const verifyRazorpayPayment = async (req, res, next) => {
  try {
    const razorpayOrderId =
      req.body.razorpayOrderId || req.body.razorpay_order_id;
    const razorpayPaymentId =
      req.body.razorpayPaymentId || req.body.razorpay_payment_id;
    const razorpaySignature =
      req.body.razorpaySignature || req.body.razorpay_signature;
    const orderId = req.body.orderId;
    const order = await verifyAndCompletePayment({
      userId: req.user._id,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      orderId,
    });
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.PAYMENT_VERIFIED,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const handleRazorpayFailure = async (req, res, next) => {
  try {
    const { orderId, errorDescription } = req.body;
    const order = await recordPaymentFailure({
      userId: req.user._id,
      orderId,
      errorDescription,
    });
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.PAYMENT_FAILURE_RECORDED,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await fetchOrderDetails({
      orderId: req.params.id,
      user: req.user,
    });
    return res.status(HTTP_STATUS.OK).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const downloadOrderInvoice = async (req, res, next) => {
  try {
    const order = await fetchOrderDetails({
      orderId: req.params.id,
      user: req.user,
    });

    await order.populate("user", "name email phone");

    const pdfBuffer = await generatePdfInvoice(order);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=invoice-${order.orderId}.pdf`,
    );
    return res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
};

export const getUserOrders = async (req, res, next) => {
  try {
    const data = await fetchUserOrdersList({
      userId: req.user._id,
      query: req.query,
    });
    return res.status(HTTP_STATUS.OK).json({ success: true, ...data });
  } catch (err) {
    next(err);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await cancelUserOrder({
      orderId: req.params.id,
      userId: req.user._id,
      reason: req.body.reason,
    });
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.CANCELLED,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const requestReturn = async (req, res, next) => {
  try {
    const order = await requestOrderReturn({
      orderId: req.params.id,
      userId: req.user._id,
      reason: req.body.reason,
      comment: req.body.comment,
    });
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.RETURN_REQUESTED,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const cancelItemInOrder = async (req, res, next) => {
  try {
    const order = await cancelOrderItem({
      orderId: req.params.orderId,
      itemId: req.params.itemId,
      userId: req.user._id,
      reason: req.body.reason,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.ITEM_CANCELLED,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const requestItemReturnInOrder = async (req, res, next) => {
  try {
    const order = await requestOrderItemReturn({
      orderId: req.params.orderId,
      itemId: req.params.itemId,
      userId: req.user._id,
      reason: req.body.reason,
      comment: req.body.comment,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.ITEM_RETURN_REQUESTED,
      order,
    });
  } catch (err) {
    next(err);
  }
};
