import { updateUserProfile } from "../../services/auth/updateUserProfile.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    const user = await updateUserProfile({
      userId: req.user._id,
      name,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.PROFILE_UPDATED,
      user,
    });
  } catch (err) {
    next(err);
  }
};

export default updateProfile;
