// middleware/auth.js
const jwt = require("jsonwebtoken");
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "rahasia";

export const getUser = (token) => {
  try {
    if (token) {
      return jwt.verify(token, JWT_SECRET);
    }
    return null;
  } catch (error) {
    console.error("JWT verification error:", error);
    return null;
  }
};

export const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: "7d" });
};

export const requireAuth = (user) => {
  if (!user) {
    throw new Error("Authentication required");
  }
  return user;
};
