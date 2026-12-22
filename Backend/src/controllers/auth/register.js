import { registerUser } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const register = async (req, res, next) => {
  try {
    const { name, email, password, otp } = req.body;

    const { user, token } = await registerUser({
      name,
      email,
      password,
      otp,
    });

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
    });

    return res.status(HTTP_STATUS.CREATED).json({
      success: true,
      message: MESSAGES.AUTH.REGISTER_SUCCESS,
      token,
      user,
    });
  } catch (err) {
    next(err);
  }
};

export default register;
