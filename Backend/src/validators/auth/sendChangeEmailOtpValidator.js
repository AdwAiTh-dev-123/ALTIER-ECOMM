import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateSendChangeEmailOtp = (req, res, next) => {
  const { newEmail } = req.body;

  if (!newEmail) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.NEW_EMAIL_REQUIRED,
    });
  }

  const trimmedEmail = newEmail.toLowerCase().trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!emailRegex.test(trimmedEmail)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.INVALID_EMAIL,
    });
  }

  req.body.newEmail = trimmedEmail;
  next();
};
