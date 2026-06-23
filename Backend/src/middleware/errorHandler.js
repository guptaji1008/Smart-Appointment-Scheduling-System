import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

// Central error handler — the single place that shapes every error response.
// eslint-disable-next-line no-unused-vars
export const errorHandler = (err, _req, res, _next) => {
  let statusCode = 500;
  let message = 'Something went wrong';
  let errors = null;

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  } else if (err?.code === 11000) {
    statusCode = 409;
    message = 'Duplicate resource';
  } else if (err?.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
  }

  if (statusCode === 500) console.error(err);

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(env.NODE_ENV === 'development' && statusCode === 500 ? { stack: err.stack } : {}),
  });
};
