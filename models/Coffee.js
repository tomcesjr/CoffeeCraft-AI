
const mongoose = require("mongoose");

const coffeeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        index: true
    },

    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 120
    },

    description: {
        type: String,
        required: true,
        maxlength: 1000
    },

    ingredients: [{
        type: String,
        maxlength: 200
    }],

    reason: {
        type: String,
        required: true,
        maxlength: 1500
    },

    preferences: {
        temperature: String,
        sweetness: String,
        strength: String,
        milk: String
    }
}, {
    timestamps: true
});

module.exports = mongoose.model("Coffee", coffeeSchema);