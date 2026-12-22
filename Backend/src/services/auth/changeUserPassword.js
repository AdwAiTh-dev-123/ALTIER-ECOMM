import bcrypt from "bcrypt";
import User from "../../models/User.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const changeUserPassword = async ({
  userId,
  currentPassword,
  newPassword,
}) => {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    const err = new Error(MESSAGES.AUTH.USER_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if (user.password && !user.googleId) {
    if (!currentPassword) {
      const err = new Error(MESSAGES.AUTH.CURRENT_PASSWORD_REQUIRED);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      throw err;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      const err = new Error(MESSAGES.AUTH.INCORRECT_CURRENT_PASSWORD);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      throw err;
    }
  } else if (user.password && user.googleId && currentPassword) {
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      const err = new Error(MESSAGES.AUTH.INCORRECT_CURRENT_PASSWORD);
      err.statusCode = HTTP_STATUS.BAD_REQUEST;
      throw err;
    }
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  return true;
};

export default changeUserPassword;
