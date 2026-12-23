import { getUserById } from "../../services/auth/index.js";
import { HTTP_STATUS } from "../../constants/index.js";

const getMe = async (req, res, next) => {
  try {
    const userData = await getUserById(req.user._id);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data: userData,
    });
  } catch (err) {
    next(err);
  }
};

export default getMe;
