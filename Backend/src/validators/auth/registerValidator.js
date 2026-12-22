import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateRegister = (req, res, next) => {
  const { name, email, password, otp } = req.body;

  if (!name || !email || !password || !otp) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.REGISTER_FIELDS_REQUIRED,
    });
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.toLowerCase().trim();

  if (
    trimmedName.length < 2 ||
    trimmedName.length > 50 ||
    !/^[a-zA-Z\s'-]+$/.test(trimmedName)
  ) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.INVALID_FULL_NAME,
    });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(trimmedEmail)) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.INVALID_EMAIL,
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

  req.body.name = trimmedName;
  req.body.email = trimmedEmail;
  req.body.otp = otp.trim();

  next();
};
