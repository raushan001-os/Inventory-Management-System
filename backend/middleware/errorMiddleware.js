/**
 * Middleware for unmatched API routes (404).
 */
const notFound = (req, res, next) => {
  const error = new Error(`Route not found: ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Centralized Express error handler that formats Mongoose and application errors.
 */
const errorHandler = (err, req, res, _next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let errors = null;

  // Mongoose invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    const fieldErrors = {};
    Object.values(err.errors).forEach((item) => {
      fieldErrors[item.path] = item.message;
    });
    errors = fieldErrors;
    message = Object.values(fieldErrors)[0] || 'Validation failed';
  }

  // MongoDB duplicate key error (e.g. duplicate productId)
  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    const duplicateVal = err.keyValue ? err.keyValue[duplicateField] : '';
    message = `${duplicateField === 'productId' ? 'Product ID' : duplicateField} "${duplicateVal}" already exists`;
    errors = { [duplicateField]: message };
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
  });
};

module.exports = { notFound, errorHandler };
