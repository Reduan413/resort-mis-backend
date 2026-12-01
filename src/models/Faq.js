import mongoose from "mongoose";

// A question & answer shown on the website.
const faqSchema = new mongoose.Schema(
  {
    q: { type: String, required: true, maxlength: 200 }, // question
    a: { type: String, required: true, maxlength: 1000 }, // answer
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Faq = mongoose.model("Faq", faqSchema);
