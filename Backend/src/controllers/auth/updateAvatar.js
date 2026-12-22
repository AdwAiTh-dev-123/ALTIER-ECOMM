import { updateUserAvatarService } from "../../services/auth/index.js";

import { HTTP_STATUS, MESSAGES } from "../../constants/index.js";

export const updateAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(HTTP_STATUS.BAD_REQUEST).json({ success: false, message: MESSAGES.COMMON.NO_IMAGE_PROVIDED });
    }

    const { secureUrl, user } = await updateUserAvatarService({
      userId: req.user._id,
      fileBuffer: req.file.buffer,
    });

    return res.status(HTTP_STATUS.OK).json({
      success: true,
      message: MESSAGES.AUTH.AVATAR_UPDATED,
      avatar: secureUrl,
      user,
    });
  } catch (err) {
    next(err);
  }
};

export default updateAvatar;
