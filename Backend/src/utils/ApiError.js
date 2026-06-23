// Operational error carrying an HTTP status code. Thrown anywhere in the
// service/controller layers and caught by the central error handler.
export class ApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors; // optional field-level details (e.g. validation)
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
