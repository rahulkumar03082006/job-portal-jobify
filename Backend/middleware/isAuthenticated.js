import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/runtimeConfig.js";

export const isAuthenticated = async (req, resp, next) => {
  try {
    const authHeader = req.headers.authorization;
    const bearerToken =
      typeof authHeader === "string" && authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : null;
    const token = bearerToken || req.cookies?.token;

    if (!token) {
      return resp.status(401).json({
        message: "Please login to continue",
        success: false,
        succcess: false,
      });
    }

    const decoded = jwt.verify(token, getJwtSecret());
    if (!decoded?.userId) {
      return resp.status(401).json({
        message: "Invalid token, please login again",
        success: false,
        succcess: false,
      });
    }

    req.id = decoded.userId;
    next();
  } catch (error) {
    console.log("error in isAuthenticated", error.message);
    return resp.status(401).json({
      message: "Session expired, please login again",
      success: false,
      succcess: false,
    });
  }
};