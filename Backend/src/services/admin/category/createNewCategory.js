import Category from "../../../models/Category.js";

import { HTTP_STATUS, MESSAGES } from "../../../constants/index.js";
const createSlug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");

export const createNewCategory = async ({ name, description, isListed }) => {
  const trimmed = name.trim();
  const slug = createSlug(trimmed);

  const existing = await Category.findOne({
    $or: [{ name: { $regex: new RegExp(`^${trimmed}$`, "i") } }, { slug }],
  });

  if (existing) {
    const err = new Error(MESSAGES.CATEGORY.ALREADY_EXISTS);
    err.statusCode = HTTP_STATUS.CONFLICT;
    throw err;
  }

  return Category.create({
    name: trimmed,
    description: description?.trim() || "",
    isListed: isListed ?? true,
    slug,
  });
};

export default createNewCategory;
