import mongoose from "mongoose";

// An activity shown on the website, e.g. "Reef snorkelling".
const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, maxlength: 80 },
    text: { type: String, default: "", maxlength: 400 },
    tag: { type: String, default: "", maxlength: 60 }, // e.g. "Half day · ৳1,200"
    photo: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Experience = mongoose.model("Experience", experienceSchema);
