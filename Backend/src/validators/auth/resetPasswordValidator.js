import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateResetPassword = (req, res, next) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.RESET_TOKEN_AND_PASSWORD_REQUIRED,
    });
  }

  const isSecure =
    password.length >= 8 &&
    /[A-Z]/.test(password) &&
    /[a-z]/.test(password) &&
    /[0-9]/.test(password) &&
    /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!isSecure) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message:
        MESSAGES.AUTH.WEAK_PASSWORD,
    });
  }

  req.body.token = token.trim();
  next();
};
