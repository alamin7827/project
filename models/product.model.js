
const mongoose = require("mongoose");


// Variant Schema
const variantSchema = new mongoose.Schema({

    size: {
        type: String,
        trim: true
    },

    color: {
        type: String,
        trim: true
    },

    stock: {
        type: Number,
        default: 0,
        min: 0
    },

    price: {
        type: Number,
        min: 0
    }

}, { _id: false });


// Product Schema
const productSchema = new mongoose.Schema({

    name: {
        type: String,
        required: [true, "Product name is required"],
        trim: true
    },

    description: {
        type: String,
        required: [true, "Description is required"]
    },

    shortDescription: {
        type: String,
        maxlength: 250
    },

    brand: {
        type: String,
        trim: true
    },

    category: {
        type: String,
        trim: true
    },

    price: {
        type: Number,
        required: [true, "Price is required"],
        min: 0
    },

    discountPrice: {
        type: Number,
        min: 0
    },

    currency: {
        type: String,
        default: "INR"
    },

    variants: {
        type: [variantSchema],
        default: []
    },

    tags: {
        type: [String],
        default: []
    },

    status: {
        type: String,
        enum: ["draft", "active", "archived"],
        default: "draft"
    },

    isDeleted: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});


// Text Search Index
productSchema.index({
    name: "text",
    description: "text",
    brand: "text",
    category: "text"
});


// Create Model
const Product = mongoose.model("Product", productSchema);

module.exports = Product;
