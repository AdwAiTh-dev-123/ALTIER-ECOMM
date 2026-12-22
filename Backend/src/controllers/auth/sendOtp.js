import { sendRegistrationOtp } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const sendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    await sendRegistrationOtp(email);

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.OTP_SENT,
    });
  } catch (err) {
    next(err);
  }
};

export default sendOtp;
