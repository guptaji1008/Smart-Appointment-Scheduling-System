import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { env } from '../config/env.js';

function signToken(userId) {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
}

export const authService = {
  async register({ name, email, password }) {
    const exists = await User.findOne({ email });
    if (exists) throw new ApiError(409, 'An account with this email already exists');

    const user = await User.create({ name, email, password });
    const token = signToken(user._id);
    return { user, token };
  },

  async login({ email, password }) {
    // password has select:false, so request it explicitly.
    const user = await User.findOne({ email }).select('+password');
    if (!user) throw new ApiError(401, 'Invalid email or password');

    const ok = await user.comparePassword(password);
    if (!ok) throw new ApiError(401, 'Invalid email or password');

    const token = signToken(user._id);
    return { user, token };
  },
};
