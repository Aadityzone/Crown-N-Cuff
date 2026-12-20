const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

const errorHandler = (err, req, res, next) => {
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  const isProd = process.env.NODE_ENV === 'production';
  res.status(statusCode);
  res.json({
    message: isProd && statusCode >= 500 ? 'Internal server error' : err.message,
    stack: isProd ? null : err.stack
  });
};

module.exports = { notFound, errorHandler };
