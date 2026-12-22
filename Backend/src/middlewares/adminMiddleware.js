import { HTTP_STATUS, MESSAGES } from "../constants/index.js";

export const adminMiddleware = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.COMMON.AUTH_REQUIRED,
      });
    }

    if (req.user.role !== "admin") {
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        message: MESSAGES.COMMON.ADMIN_PRIVILEGES_REQUIRED,
      });
    }

    next();
  } catch (err) {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      message: MESSAGES.COMMON.AUTH_FAILED,
    });
  }
};
