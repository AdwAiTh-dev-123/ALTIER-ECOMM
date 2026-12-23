import { uploadProductImageService } from "../../services/admin/index.js";
import { HTTP_STATUS } from "../../constants/index.js";

export const uploadProductImage = async (req, res, next) => {
  try {
    const secureUrl = await uploadProductImageService(req.file);
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      url: secureUrl,
    });
  } catch (err) {
    next(err);
  }
};
