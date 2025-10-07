import Product from "../models/Product.js";
import History from "../models/History.js";
import csv from "csv-parser";
import fs from "fs";
import { Parser } from "json2csv";

// GET /api/products
// GET /api/products
export const getProducts = async (req, res) => {
  try {
    const { name, category } = req.query;
    const query = {};

    // Search by product name (case-insensitive)
    if (name && name.trim() !== "") {
      query.name = { $regex: name.trim(), $options: "i" };
    }

    // Filter by category (optional)
    if (category && category.trim() !== "") {
      query.category = { $regex: category.trim(), $options: "i" };
    }

    const products = await Product.find(query).sort({ createdAt: -1 });
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: "Error fetching products", error });
  }
};


// PUT /api/products/:id
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existingProduct = await Product.findById(id);
    if (!existingProduct)
      return res.status(404).json({ message: "Product not found" });

    const oldStock = existingProduct.stock;

    const updatedProduct = await Product.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    // Log stock changes
    if (req.body.stock !== undefined && req.body.stock !== oldStock) {
      await History.create({
        productId: id,
        oldQuantity: oldStock,
        newQuantity: req.body.stock,
        user: "Admin",
      });
    }

    res.status(200).json(updatedProduct);
  } catch (error) {
    res.status(500).json({ message: "Error updating product", error });
  }
};

// POST /api/products/import
export const importProducts = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const results = [];
    fs.createReadStream(req.file.path)
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", async () => {
        let added = 0;
        let skipped = 0;

        for (const row of results) {
          if (!row.name) continue;

          const exists = await Product.findOne({ name: row.name.trim() });
          if (exists) {
            skipped++;
          } else {
            await Product.create({
              name: row.name.trim(),
              unit: row.unit?.trim() || "",
              category: row.category?.trim() || "",
              brand: row.brand?.trim() || "",
              stock: Number(row.stock) || 0,
              status: row.status?.trim() || "In Stock",
              image: row.image?.trim() || "",
            });
            added++;
          }
        }

        fs.unlinkSync(req.file.path); // delete file after processing
        return res.status(200).json({ added, skipped });
      })
      .on("error", (err) => {
        res.status(500).json({ message: "CSV parsing error", error: err.message });
      });
  } catch (error) {
    res.status(500).json({ message: "Error importing CSV", error: error.message });
  }
};

// GET /api/products/export
export const exportProducts = async (req, res) => {
  try {
    const products = await Product.find();
    const fields = ["name", "unit", "category", "brand", "stock", "status", "image"];
    const parser = new Parser({ fields });
    const csv = parser.parse(products);

    res.header("Content-Type", "text/csv");
    res.attachment("products.csv");
    return res.send(csv);
  } catch (error) {
    res.status(500).json({ message: "Error exporting CSV", error });
  }
};

// GET /api/products/:id/history
export const getProductHistory = async (req, res) => {
  try {
    const { id } = req.params;
    const history = await History.find({ productId: id }).sort({ date: -1 });
    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: "Error fetching history", error });
  }
};

// POST /api/products
export const createProduct = async (req, res) => {
  try {
    const { name, unit, category, brand, stock, status, image } = req.body;

    // Validation
    if (!name) {
      return res.status(400).json({ message: "Product name is required" });
    }

    const exists = await Product.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: "Product already exists" });
    }

    const product = await Product.create({
      name,
      unit,
      category,
      brand,
      stock,
      status: status || "In Stock",
      image,
    });

    res.status(201).json(product);
  } catch (error) {
    res.status(500).json({ message: "Error creating product", error });
  }
};

// DELETE /api/products/:id
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Product.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting product", error });
  }
};
