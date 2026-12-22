import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateChangeEmail = (req, res, next) => {
  const { newEmail, otp } = req.body;

  if (!newEmail || !otp) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.NEW_EMAIL_AND_OTP_REQUIRED,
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

  const trimmedOtp = otp.toString().trim();
  if (!/^\d{6}$/.test(trimmedOtp)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.INVALID_OTP_LENGTH,
    });
  }

  req.body.newEmail = trimmedEmail;
  req.body.otp = trimmedOtp;
  next();
};
