
const mongoose = require("mongoose");
const Product = require("../models/product.model");


// Allowed fields
const allowedFields = [
    "name",
    "description",
    "shortDescription",
    "brand",
    "category",
    "price",
    "discountPrice",
    "currency",
    "variants",
    "tags",
    "status"
];


// 1. CREATE PRODUCT
exports.createProduct = async (req, res, next) => {
    try {

        const productData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                productData[field] = req.body[field];
            }
        });

        if (
            productData.discountPrice != null &&
            productData.discountPrice > productData.price
        ) {
            return res.status(400).json({
                success: false,
                message: "Discount price cannot exceed original price"
            });
        }

        const product = await Product.create(productData);

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product
        });

    } catch (error) {
        next(error);
    }
};


// 2. GET ALL PRODUCTS
exports.getAllProducts = async (req, res, next) => {
    try {

        const {
            search,
            category,
            brand,
            minPrice,
            maxPrice,
            status,
            sort = "createdAt",
            order = "desc",
            page = 1,
            limit = 10
        } = req.query;


        const query = {
            isDeleted: false
        };


        // Search
        if (search && search.trim()) {
            query.$text = {
                $search: search.trim()
            };
        }


        // Category Filter
        if (category) {
            query.category = category;
        }


        // Brand Filter
        if (brand) {
            query.brand = brand;
        }


        // Status Filter
        if (status) {
            query.status = status;
        }


        // Price Filter
        if (minPrice !== undefined || maxPrice !== undefined) {

            query.price = {};

            if (minPrice !== undefined) {
                query.price.$gte = Number(minPrice);
            }

            if (maxPrice !== undefined) {
                query.price.$lte = Number(maxPrice);
            }
        }


        // Validate Price
        if (
            (minPrice !== undefined &&
                (!Number.isFinite(Number(minPrice)) || Number(minPrice) < 0)) ||

            (maxPrice !== undefined &&
                (!Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) ||

            (minPrice !== undefined && maxPrice !== undefined &&
                Number(minPrice) > Number(maxPrice))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid price range"
            });
        }


        // Pagination
        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(currentPage) ||
            !Number.isInteger(pageLimit) ||
            currentPage < 1 ||
            pageLimit < 1 ||
            pageLimit > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid page or limit"
            });
        }


        // Sorting
        const allowedSort = [
            "price",
            "name",
            "createdAt",
            "updatedAt"
        ];

        if (!allowedSort.includes(sort)) {
            return res.status(400).json({
                success: false,
                message: "Invalid sort field"
            });
        }

        const sortOrder =
            order === "asc" ? 1 :
            order === "desc" ? -1 : null;

        if (sortOrder === null) {
            return res.status(400).json({
                success: false,
                message: "Order must be asc or desc"
            });
        }


        // Total Products
        const total = await Product.countDocuments(query);


        // Get Products
        const products = await Product.find(query)
            .sort({ [sort]: sortOrder })
            .skip((currentPage - 1) * pageLimit)
            .limit(pageLimit);


        res.status(200).json({
            success: true,
            total,
            currentPage,
            totalPages: Math.ceil(total / pageLimit),
            data: products
        });

    } catch (error) {
        next(error);
    }
};


// 3. GET SINGLE PRODUCT
exports.getProductById = async (req, res, next) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Product ID"
            });
        }

        const product = await Product.findOne({
            _id: id,
            isDeleted: false
        });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.status(200).json({
            success: true,
            data: product
        });

    } catch (error) {
        next(error);
    }
};


// 4. UPDATE PRODUCT
exports.updateProduct = async (req, res, next) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Product ID"
            });
        }


        const updateData = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });


        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided"
            });
        }


        const existingProduct = await Product.findOne({
            _id: id,
            isDeleted: false
        });

        if (!existingProduct) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }


        const finalPrice =
            updateData.price ?? existingProduct.price;

        const finalDiscountPrice =
            updateData.discountPrice ?? existingProduct.discountPrice;

        if (
            finalDiscountPrice != null &&
            finalDiscountPrice > finalPrice
        ) {
            return res.status(400).json({
                success: false,
                message: "Discount price cannot exceed original price"
            });
        }


        const product = await Product.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );


        res.status(200).json({
            success: true,
            message: "Product updated successfully",
            data: product
        });

    } catch (error) {
        next(error);
    }
};


// 5. SOFT DELETE PRODUCT
exports.deleteProduct = async (req, res, next) => {
    try {

        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid Product ID"
            });
        }


        const product = await Product.findOneAndUpdate(
            {
                _id: id,
                isDeleted: false
            },
            {
                $set: {
                    isDeleted: true
                }
            },
            {
                new: true
            }
        );


        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }


        res.status(200).json({
            success: true,
            message: "Product soft deleted successfully"
        });

    } catch (error) {
        next(error);
    }
};
