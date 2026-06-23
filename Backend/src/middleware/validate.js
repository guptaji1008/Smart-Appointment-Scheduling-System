import { ApiError } from '../utils/ApiError.js';

// Validates req against a zod schema with optional body/query/params keys.
// Coerced values are written back so downstream code sees normalized input.
export const validate = (schema) => (req, _res, next) => {
  const result = schema.safeParse({
    body: req.body,
    query: req.query,
    params: req.params,
  });

  if (!result.success) {
    const errors = result.error.issues.map((i) => ({
      field: i.path.slice(1).join('.'),
      message: i.message,
    }));
    return next(new ApiError(400, 'Validation failed', errors));
  }

  if (result.data.body) req.body = result.data.body;
  if (result.data.query) Object.assign(req.query, result.data.query);
  if (result.data.params) Object.assign(req.params, result.data.params);
  next();
};
