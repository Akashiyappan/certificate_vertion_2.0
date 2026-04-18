const { UniqueConstraintError, ValidationError } = require('sequelize');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.path}:`, err.message);

  if (err instanceof UniqueConstraintError) {
    const fields = err.errors.map((e) => e.path).join(', ');
    return res.status(409).json({
      success: false,
      message: `Duplicate value for: ${fields}`,
    });
  }

  if (err instanceof ValidationError) {
    return res.status(422).json({
      success: false,
      message: err.message,
      errors: err.errors.map((e) => e.message),
    });
  }

  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: err.message });
  }

  const statusCode = err.statusCode || 500;
  const message = statusCode === 500 && process.env.NODE_ENV === 'production'
    ? 'Internal server error'
    : err.message;

  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
