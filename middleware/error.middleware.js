const errorMiddleware = (err, req, res, next) => {

    console.error(err);

    let statusCode = 500;
    let message = "Internal Server Error";


    if (err.name === "ValidationError") {

        statusCode = 400;

        message = Object.values(err.errors)
            .map(item => item.message)
            .join(", ");
    }


    if (err.code === 11000) {
        statusCode = 409;
        message = "Duplicate value already exists";
    }


    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid ID";
    }


    res.status(statusCode).json({
        success: false,
        message
    });

};

module.exports = errorMiddleware;