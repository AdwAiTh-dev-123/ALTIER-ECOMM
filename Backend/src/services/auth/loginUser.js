import bcrypt from "bcrypt";
import User from "../../models/User.js";
import generateToken from "../../utils/tokenHelper.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    const err = new Error(MESSAGES.AUTH.INVALID_CREDENTIALS);
    err.statusCode = HTTP_STATUS.UNAUTHORIZED;
    throw err;
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    const err = new Error(MESSAGES.AUTH.INVALID_CREDENTIALS);
    err.statusCode = HTTP_STATUS.UNAUTHORIZED;
    throw err;
  }

  if (user.isBlocked) {
    const err = new Error(MESSAGES.COMMON.ACCOUNT_RESTRICTED);
    err.statusCode = HTTP_STATUS.FORBIDDEN;
    throw err;
  }

  const token = generateToken(user);
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
};

export default loginUser;
