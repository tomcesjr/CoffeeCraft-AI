
const express = require("express");
const mongoose = require("mongoose");
const Coffee = require("../models/Coffee");

const router = express.Router();

// Require login for all favorites routes
router.use((req, res, next) => {
    if (!req.session?.userId) {
        return res.status(401).json({
            message: "Please log in first."
        });
    }
    next();
});

// Get the current user's favorites
router.get("/", async (req, res) => {
    try {
        const favorites = await Coffee.find({
            userId: req.session.userId
        }).sort({ createdAt: -1 });

        res.json({ success: true, favorites });
    } catch (error) {
        console.error("Load favorites:", error.message);
        res.status(500).json({
            message: "Unable to load favorites."
        });
    }
});

// Save a coffee
router.post("/", async (req, res) => {
    try {
        const { name, description, ingredients, reason, preferences } =
            req.body || {};

        const validText = (text, max) =>
            typeof text === "string" &&
            text.trim().length > 0 &&
            text.length <= max;

        const validIngredients =
            Array.isArray(ingredients) &&
            ingredients.length > 0 &&
            ingredients.length <= 20 &&
            ingredients.every(i => validText(i, 200));

        const allowed = {
            temperature: ["Hot", "Medium", "Iced"],
            sweetness: ["None", "Low", "Medium", "High"],
            strength: ["Mild", "Medium", "Strong"],
            milk: ["Whole", "Half & Half", "Oat", "Almond", "None"]
        };


        const validPreferences =
            preferences &&
            Object.entries(allowed).every(
                ([key, values]) => values.includes(preferences[key])
            );

        if (
            !validText(name, 120) ||
            !validText(description, 1000) ||
            !validText(reason, 1500) ||
            !validIngredients ||
            !validPreferences
        ) {
            return res.status(400).json({
                message: "Invalid coffee data."
            });
        }

        const favorite = await Coffee.create({
            userId: req.session.userId,
            name: name.trim(),
            description: description.trim(),
            ingredients: ingredients.map(i => i.trim()),
            reason: reason.trim(),
            preferences
        });

        res.status(201).json({
            success: true,
            message: "Coffee saved to favorites!",
            favorite
        });
    } catch (error) {
        console.error("Save favorite:", error.message);
        res.status(500).json({
            message: "Unable to save favorite."
        });
    }
});

// Delete a favorite owned by the current user
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid favorite ID."
            });
        }

        const deleted = await Coffee.findOneAndDelete({
            _id: req.params.id,
            userId: req.session.userId
        });

        if (!deleted) {
            return res.status(404).json({
                message: "Favorite not found."
            });
        }

        res.json({
            success: true,
            message: "Favorite removed."
        });
    } catch (error) {
        console.error("Delete favorite:", error.message);
        res.status(500).json({
            message: "Unable to delete favorite."
        });
    }
});

module.exports = router;