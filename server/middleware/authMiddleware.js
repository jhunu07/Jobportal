import jwt from "jsonwebtoken";
import Company from "../models/Company.js";

export const protectCompany = async (req, res, next) => {
  const token = req.headers.token;
  if (!token || typeof token !== "string") {
    return res.status(401).json({ success: false, message: "Not authorized, login again" });
  }
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const company = await Company.findById(decoded.id).select("-password");
    if (!company) {
      return res.status(401).json({ success: false, message: "Not authorized, account not found" });
    }
    req.company = company;
    next();
  } catch {
    return res.status(401).json({ success: false, message: "Not authorized, token failed" });
  }
};

export const requireUser = (req, res, next) => {
  if (!req.auth?.userId) {
    return res.status(401).json({ success: false, message: "Unauthorized: please sign in" });
  }
  next();
};
