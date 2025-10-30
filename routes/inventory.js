const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Inventory = require("../models/Inventory");

// ✅ Get all inventory items for a restaurant
router.get("/restaurant/:restaurantId", async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const items = await Inventory.find({ restaurantId }).sort({ _id: -1 });
    res.status(200).json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Add new item
router.post("/add", async (req, res) => {
  try {
    const { name, category, unit, quantity, pricePerUnit, restaurantId } = req.body;
    if (!name || !unit || !quantity || !pricePerUnit || !restaurantId) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const newItem = new Inventory({
      name,
      category,
      unit,
      quantity,
      pricePerUnit,
      restaurantId,
    });

    await newItem.save();
    res.status(201).json(newItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// ✅ Delete item
router.delete("/delete/:id", async (req, res) => {
  try {
    await Inventory.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Item deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ✅ Total expense (for one restaurant)
router.get("/restaurant/:restaurantId/total-expense", async (req, res) => {
  try {
    const { restaurantId } = req.params;

    // 🧠 Correct ObjectId conversion
    const restaurantObjectId = new mongoose.Types.ObjectId(restaurantId);

    const totalExpense = await Inventory.aggregate([
      { $match: { restaurantId: restaurantObjectId } },
      { $group: { _id: null, totalExpense: { $sum: { $multiply: ["$quantity", "$pricePerUnit"] } } } },
    ]);

    res.status(200).json({ totalExpense: totalExpense[0]?.totalExpense || 0 });
  } catch (error) {
    console.error("Error in /total-expense route:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
