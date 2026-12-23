import User from "../../../models/User.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const toggleUserBlockStatus = async (id) => {
    const user = await User.findById(id);
    if (!user) {
        const err = new Error(MESSAGES.AUTH.USER_NOT_FOUND);
        err.statusCode = HTTP_STATUS.NOT_FOUND;
        throw err;
    }

    user.isBlocked = !user.isBlocked;
    await user.save();
    return user;
};

export default toggleUserBlockStatus;
