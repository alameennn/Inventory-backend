import mongoose from "mongoose";

const historySchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
  oldQuantity: Number,
  newQuantity: Number,
  date: { type: Date, default: Date.now },
  user: String,
});

export default mongoose.model("History", historySchema);
