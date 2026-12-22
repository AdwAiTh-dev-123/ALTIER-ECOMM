import { changeUserEmail } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const changeEmailController = async (req, res, next) => {
  try {
    const { newEmail, otp } = req.body;
    const updatedUser = await changeUserEmail({
      userId: req.user._id,
      newEmail,
      otp,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.EMAIL_UPDATED,
      user: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

export default changeEmailController;
