import { User } from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signToken } from "../utils/jwt.js";

const authResponse = (user, statusCode, res) => {
  const token = signToken(user._id.toString());

  return res.status(statusCode).json({
    success: true,
    token,
    user
  });
};

export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existingUser = await User.exists({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  const user = await User.create({ name, email, password });
  authResponse(user, 201, res);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, "Invalid email or password.");
  }

  authResponse(user, 200, res);
});

export const profile = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    user: req.user
  });
});

export const logout = asyncHandler(async (_req, res) => {
  res.json({
    success: true,
    message: "Logged out successfully. Remove the token on the client."
  });
});
