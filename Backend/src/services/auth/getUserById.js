import User from "../../models/User.js";
import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const getUserById = async (userId) => {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    const err = new Error(MESSAGES.AUTH.USER_NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  const userData = user.toObject();
  userData.hasPassword = Boolean(user.password);
  delete userData.password;

  return userData;
};

export default getUserById;
