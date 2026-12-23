import Address from "../../../models/Address.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";

export const setAsDefaultAddress = async ({ userId, addressId }) => {
  const address = await Address.findOne({ _id: addressId, user: userId });
  if (!address) {
    const err = new Error(MESSAGES.ADDRESS.NOT_FOUND);
    err.statusCode = HTTP_STATUS.NOT_FOUND;
    throw err;
  }

  await Address.updateMany({ user: userId }, { $set: { isDefault: false } });
  address.isDefault = true;
  await address.save();
  return address;
};

export default setAsDefaultAddress;
