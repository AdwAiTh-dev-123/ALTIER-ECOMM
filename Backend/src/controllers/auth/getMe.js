import User from "../../models/User.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("+password");
    if (!user) {
      return res.status(HTTP_STATUS.NOT_FOUND).json({ success: false, message: MESSAGES.AUTH.USER_NOT_FOUND });
    }
    const userData = user.toObject();
    userData.hasPassword = Boolean(user.password);
    delete userData.password;

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: userData,
    });
  } catch (err) {
    next(err);
  }
};

export default getMe;
