// Wraps an async route handler so rejected promises flow to the error
// middleware instead of needing try/catch in every controller.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
