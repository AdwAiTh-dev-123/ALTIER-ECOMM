import crypto from "crypto";
import User from "../../models/User.js";
import Otp from "../../models/Otp.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const changeUserEmail = async ({ userId, newEmail, otp }) => {
  const hashSubmitOtp = crypto.createHash("sha256").update(otp).digest("hex");
  const recordOtp = await Otp.findOne({
    email: newEmail,
    otp: hashSubmitOtp,
  });

  if (!recordOtp) {
    const err = new Error(MESSAGES.AUTH.INVALID_OR_EXPIRED_OTP);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  const isExpired =
    Date.now() - new Date(recordOtp.createdAt).getTime() > 5 * 60 * 1000;
  if (isExpired) {
    await Otp.deleteMany({ email: newEmail });
    const err = new Error(MESSAGES.AUTH.OTP_EXPIRED);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  const existingUser = await User.findOne({ email: newEmail });
  if (existingUser && existingUser._id.toString() !== userId.toString()) {
    const err = new Error(MESSAGES.AUTH.EMAIL_EXISTS);
    err.statusCode = HTTP_STATUS.CONFLICT;
    throw err;
  }

  const user = await User.findById(userId);
  if (!user) {
    const err = new Error(MESSAGES.AUTH.USER_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  user.email = newEmail;
  await user.save();

  await Otp.deleteMany({ email: newEmail });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
};

export default changeUserEmail;
