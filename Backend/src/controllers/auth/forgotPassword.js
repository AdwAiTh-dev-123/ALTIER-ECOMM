import { sendPasswordResetLink } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    await sendPasswordResetLink(email);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.PASSWORD_RESET_LINK_SENT,
    });
  } catch (err) {
    next(err);
  }
};

export default forgotPassword;
