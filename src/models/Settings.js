import mongoose from "mongoose";

// Only ONE settings document exists. Its _id is always "site".
//   site    – website texts & contact details (hero title, phone, address, ...)
//   pricing – weekend / peak season rules, deposit %, season months
const settingsSchema = new mongoose.Schema(
  {
    _id: { type: String, default: "site" },
    site: { type: mongoose.Schema.Types.Mixed, required: true },
    pricing: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { timestamps: true }, // adds createdAt and updatedAt automatically
);

export const Settings = mongoose.model("Settings", settingsSchema);
