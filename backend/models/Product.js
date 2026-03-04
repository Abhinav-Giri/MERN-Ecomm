import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, index: true },
    description: String,
    price: { type: Number, required: true },
    category: String,
    stock: { type: Number, required: true },
    image: String,
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);