import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";
const logOut = async (req, res) => {
  const isProduction = process.env.NODE_ENV === "production";

  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  });

  res.status(HTTP_STATUS.OK).json({
    success: true,
    message: MESSAGES.AUTH.LOGOUT_SUCCESS,
  });
};

export default logOut;
