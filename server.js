
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const DbConnection = require("./config/db");

const productRoutes = require("./routes/product.routes");

const notFound = require("./middleware/notFound.middleware");
const errorMiddleware = require("./middleware/error.middleware");


const app = express();


// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Home Route
app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "Product CRUD REST API is running"
    });

});


// Product Routes
app.use("/api/v1/products", productRoutes);


// Error Handling
app.use(notFound);
app.use(errorMiddleware);


// Start Server
const PORT = process.env.PORT || 5000;


const startServer = async () => {

    try {

        await DbConnection();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {

        console.log("Application startup failed:", error.message);

        process.exit(1);
    }

};


startServer();
