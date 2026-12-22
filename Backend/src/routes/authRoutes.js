import express from "express";
import multer from "multer";
import register from "../controllers/auth/register.js";
import sendOtp from "../controllers/auth/sendOtp.js";
import login from "../controllers/auth/login.js";
import getMe from "../controllers/auth/getMe.js";
import logOut from "../controllers/auth/logout.js";
import googleAuth from "../controllers/auth/googleAuth.js";
import forgotPassword from "../controllers/auth/forgotPassword.js";
import resetPassword from "../controllers/auth/resetPassword.js";
import changePassword from "../controllers/auth/changePassword.js";
import updateAvatar from "../controllers/auth/updateAvatar.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";
import sendChangeEmailOtpController from "../controllers/auth/sendChangeEmailOtp.js";
import changeEmailController from "../controllers/auth/changeEmail.js";
import updateProfile from "../controllers/auth/updateProfile.js";
import { authLimiter, loginLimiter } from "../middlewares/rateLimiter.js";
import {
  validateChangePassword,
  validateForgotPassword,
  validateLogin,
  validateRegister,
  validateResetPassword,
  validateSendChangeEmailOtp,
  validateChangeEmail,
  validateSendOtp,
  validateUpdateProfile,
} from "../validators/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../constants/index.js";
const imageFileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg",
  ];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    const error = new Error(MESSAGES.COMMON.ALLOWED_IMAGE_FORMATS);
    error.statusCode = HTTP_STATUS.BAD_REQUEST;
    cb(error, false);
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: imageFileFilter,
});

const router = express.Router();

router.post("/register", authLimiter, validateRegister, register);
router.post("/send-otp", authLimiter, validateSendOtp, sendOtp);
router.post("/login", loginLimiter, validateLogin, login);
router.get("/me", authMiddleware, getMe);
router.post("/logout", logOut);
router.post("/google", googleAuth);
router.post(
  "/forgot-password",
  authLimiter,
  validateForgotPassword,
  forgotPassword,
);
router.post(
  "/reset-password",
  authLimiter,
  validateResetPassword,
  resetPassword,
);
router.put(
  "/change-password",
  authMiddleware,
  validateChangePassword,
  changePassword,
);
router.patch("/avatar", authMiddleware, upload.single("avatar"), updateAvatar);
router.post(
  "/send-change-email-otp",
  authMiddleware,
  authLimiter,
  validateSendChangeEmailOtp,
  sendChangeEmailOtpController,
);

router.put(
  "/change-email",
  authMiddleware,
  validateChangeEmail,
  changeEmailController,
);

router.patch(
  "/profile",
  authMiddleware,
  validateUpdateProfile,
  updateProfile,
);

export default router;
