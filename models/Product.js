import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    unit: String,
    category: String,
    brand: String,
    stock: Number,
    status: {
      type: String,
      enum: ["In Stock", "Out of Stock"],
      default: "In Stock",
    },
    image: String,
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
