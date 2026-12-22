import { authenticateWithGoogle } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const googleAuth = async (req, res, next) => {
  try {
    const { idToken } = req.body;
    if (!idToken) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({
        success: false,
        message: MESSAGES.AUTH.GOOGLE_TOKEN_REQUIRED,
      });
    }

    const { user, token } = await authenticateWithGoogle(idToken);

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.GOOGLE_AUTH_SUCCESS,
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};

export default googleAuth;
