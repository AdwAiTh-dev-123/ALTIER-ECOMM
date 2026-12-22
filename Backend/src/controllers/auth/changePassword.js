import { changeUserPassword } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    await changeUserPassword({
      userId: req.user._id,
      currentPassword,
      newPassword,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.PASSWORD_UPDATED,
    });
  } catch (err) {
    next(err);
  }
};

export default changePassword;
