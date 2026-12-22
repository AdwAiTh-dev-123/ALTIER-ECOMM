import { sendChangeEmailOtp } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const sendChangeEmailOtpController = async (req, res, next) => {
  try {
    const { newEmail } = req.body;
    await sendChangeEmailOtp({
      userId: req.user._id,
      newEmail,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.CHANGE_EMAIL_OTP_SENT,
    });
  } catch (err) {
    next(err);
  }
};

export default sendChangeEmailOtpController;
