import Address from "../../../models/Address.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const updateAddressById = async ({ userId, addressId, updateData }) => {
  const existing = await Address.findOne({ _id: addressId, user: userId });
  if (!existing) {
    const err = new Error(MESSAGES.ADDRESS.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  if (updateData.isDefault) {
    await Address.updateMany(
      { user: userId, _id: { $ne: addressId } },
      { $set: { isDefault: false } },
    );
  }

  return Address.findByIdAndUpdate(
    addressId,
    { $set: updateData },
    { new: true, runValidators: true },
  );
};

export default updateAddressById;
