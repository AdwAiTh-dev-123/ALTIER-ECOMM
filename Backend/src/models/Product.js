import mongoose from "mongoose";
import { PRODUCT_GENDER, PRODUCT_GENDER_VALUES } from "../constants/index.js";

const ProductSchema = mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    gender: {
      type: String,
      enum: PRODUCT_GENDER_VALUES,
      default: PRODUCT_GENDER.MEN,
      required: true,
      index: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    isListed: {
      type: Boolean,
      default: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Product", ProductSchema);
