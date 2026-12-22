import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const validateUpdateProfile = (req, res, next) => {
  const { name } = req.body;

  if (!name || typeof name !== "string") {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message: MESSAGES.AUTH.USERNAME_REQUIRED,
    });
  }

  const trimmedName = name.trim();

  if (
    trimmedName.length < 2 ||
    trimmedName.length > 50 ||
    !/^[a-zA-Z\s'-]+$/.test(trimmedName)
  ) {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      message:
        MESSAGES.AUTH.INVALID_USERNAME,
    });
  }

  req.body.name = trimmedName;
  next();
};

export default validateUpdateProfile;
