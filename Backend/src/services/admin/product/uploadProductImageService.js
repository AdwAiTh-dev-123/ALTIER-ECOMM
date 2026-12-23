import { uploadBufferToCloudinary } from "../../../config/cloudinary.js";
import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const uploadProductImageService = async (file) => {
  if (!file) {
    const err = new Error(MESSAGES.COMMON.NO_IMAGE_PROVIDED);
    err.statusCode = HTTP_STATUS.BAD_REQUEST;
    throw err;
  }

  return await uploadBufferToCloudinary(file.buffer, "altier/products");
};

export default uploadProductImageService;
