import {
  fetchAllOrdersForAdmin,
  fetchAdminOrderById,
  updateOrderStatusWorkflow,
  reviewCustomerReturnRequest,
  reviewCustomerItemReturnRequest,
} from "../../services/admin/index.js";
import { generatePdfInvoice } from "../../utils/invoicePdfGenerator.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const getAllAdminOrders = async (req, res, next) => {
  try {
    const result = await fetchAllOrdersForAdmin(req.query);
    return res.status(HTTP_STATUS.OK).json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
};

export const getAdminOrderById = async (req, res, next) => {
  try {
    const order = await fetchAdminOrderById(req.params.id);
    return res.status(HTTP_STATUS.OK).json({ success: true, order });
  } catch (err) {
    next(err);
  }
};

export const downloadAdminOrderInvoice = async (req, res, next) => {
  try {
    const order = await fetchAdminOrderById(req.params.id);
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

export const updateOrderStatus = async (req, res, next) => {
  try {
    const status = req.body.newStatus || req.body.status;
    const order = await updateOrderStatusWorkflow({
      id: req.params.id,
      status,
      comment: req.body.comment,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: `Order status successfully updated to "${status}".`,
      order,
    });
  } catch (err) {
    next(err);
  }
};

export const reviewReturnRequest = async (req, res, next) => {
  try {
    const decision = req.body.decision || req.body.action;
    const adminNotes = req.body.adminNote || req.body.adminNotes;
    const itemId = req.params.itemId || req.body.itemId;

    let order;
    if (itemId) {
      order = await reviewCustomerItemReturnRequest({
        orderId: req.params.id,
        itemId,
        decision,
        adminNotes,
      });
    } else {
      order = await reviewCustomerReturnRequest({
        id: req.params.id,
        decision,
        adminNotes,
      });
    }

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.ORDER.RETURN_PROCESSED,
      order,
    });
  } catch (err) {
    next(err);
  }
};
