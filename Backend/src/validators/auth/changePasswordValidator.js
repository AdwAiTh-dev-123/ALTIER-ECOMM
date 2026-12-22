import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateChangePassword = (req, res, next) => {
  const { currentPassword, newPassword, confirmPassword } = req.body;

  if (!newPassword || !confirmPassword) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.NEW_PASSWORD_REQUIRED,
    });
  }

  if (newPassword !== confirmPassword) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.NEW_PASSWORD_MISMATCH,
    });
  }

  const isSecure =
    newPassword.length >= 8 &&
    /[A-Z]/.test(newPassword) &&
    /[a-z]/.test(newPassword) &&
    /[0-9]/.test(newPassword) &&
    /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);

  if (!isSecure) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message:
        MESSAGES.AUTH.WEAK_PASSWORD,
    });
  }

  next()
};
