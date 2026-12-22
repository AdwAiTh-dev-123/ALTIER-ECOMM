import jwt from "jsonwebtoken";
import User from "../models/User.js";

import { HTTP_STATUS, MESSAGES } from "../constants/index.js";

export const authMiddleware = async (req, res, next) => {
  try {
    let token;

    if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    } else if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.COMMON.AUTH_REQUIRED_TOKEN,
      });
    }

    const jwtVerify = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(jwtVerify.id);

    if (!user) {
      return res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: MESSAGES.COMMON.AUTH_REQUIRED_TOKEN,
      });
    }

    if (user.isBlocked) {
      res.clearCookie("token", { httpOnly: true });
      return res.status(HTTP_STATUS.FORBIDDEN).json({
        success: false,
        isBlocked: true,
        message: MESSAGES.COMMON.ACCOUNT_RESTRICTED,
      });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      message: MESSAGES.COMMON.SESSION_EXPIRED,
    });
  }
};
