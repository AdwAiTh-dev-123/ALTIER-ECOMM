import { resetPasswordWithToken } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    await resetPasswordWithToken({ token, password });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message:
        MESSAGES.AUTH.PASSWORD_RESET_SUCCESS,
    });
  } catch (err) {
    next(err);
  }
};

export default resetPassword;
