import { ApiError } from "../utils/ApiError.js";
import { verifyToken } from "../utils/jwt.js";
import { User } from "../models/User.js";

export const authenticate = async (req, _res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header?.startsWith("Bearer ")) {
      throw new ApiError(401, "Authentication token is required.");
    }

    const token = header.replace("Bearer ", "").trim();
    const payload = verifyToken(token);
    const user = await User.findById(payload.sub).select("-password");

    if (!user) {
      throw new ApiError(401, "User for this token no longer exists.");
    }

    req.user = user;
    next();
  } catch (error) {
    next(error.statusCode ? error : new ApiError(401, "Invalid or expired authentication token."));
  }
};
