// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\server\src\middleware\errorHandler.js
exports.errorHandler = (err, req, res, next) => {
  console.error(err);

  const statusCode = err.statusCode || 500;
  let errorResponse = {
    error: {
      message: err.message || 'Internal Server Error',
      code: err.code || 'INTERNAL_ERROR',
      statusCode
    }
  };

  // Handle Mongoose Validation Errors
  if (err.name === 'ValidationError') {
    errorResponse.error.statusCode = 400;
    errorResponse.error.message = 'Validation Error';
    errorResponse.error.details = Object.values(err.errors).map(val => val.message);
  }

  // Handle Mongoose Duplicate Key Error
  if (err.code === 11000) {
    errorResponse.error.statusCode = 400;
    errorResponse.error.message = 'Duplicate field value entered';
  }
  
  // Clean up mongoose specific stack in production
  if (process.env.NODE_ENV === 'development') {
    errorResponse.error.stack = err.stack;
  }

  res.status(errorResponse.error.statusCode).json(errorResponse);
};
