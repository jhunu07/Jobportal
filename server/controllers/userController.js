import fs from "fs/promises";
import mongoose from "mongoose";
import User from "../models/User.js";
import JobApplication from "../models/JobApplication.js";
import Job from "../models/Job.js";
import { v2 as cloudinary } from "cloudinary";

const removeTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // Temp file may already be gone
  }
};

// Get user data
export const getUserData = async (req, res) => {
  try {
    const userId = req.auth?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found in database" });
    }

    return res.status(200).json({ success: true, user });
  } catch (err) {
    console.error("Get user error:", err.message);
    return res.status(500).json({ success: false, message: "Failed to fetch user data" });
  }
};

// Apply for job
export const applyForJob = async (req, res) => {
  const { jobId } = req.body || {};
  const userId = req.auth?.userId;

  if (!userId) {
    return res.status(401).json({ success: false, message: "Unauthorized" });
  }

  if (!jobId || !mongoose.isValidObjectId(jobId)) {
    return res.status(400).json({ success: false, message: "Invalid job ID" });
  }

  try {
    const jobData = await Job.findOne({ _id: jobId, visible: true });
    if (!jobData) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const isAlreadyApplied = await JobApplication.findOne({ userId, jobId });
    if (isAlreadyApplied) {
      return res.status(409).json({ success: false, message: "You have already applied for this job" });
    }

    await JobApplication.create({
      userId,
      jobId,
      companyId: jobData.companyId,
      date: new Date(),
    });

    return res.status(201).json({ success: true, message: "Application submitted successfully" });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ success: false, message: "You have already applied for this job" });
    }
    console.error("Apply for job error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to submit application" });
  }
};

// Get user applied jobs
export const getUserApplications = async (req, res) => {
  try {
    const userId = req.auth?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const applications = await JobApplication.find({ userId })
      .populate('companyId', 'name image')
      .populate('jobId', 'title description location category level salary')
      .exec();

    return res.json({ success: true, applications });
  } catch (error) {
    console.error("Get user applications error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch applications" });
  }
};

// Update user profile (resume)
export const updateUserResume = async (req, res) => {
  const resumeFile = req.file;
  try {
    const userId = req.auth?.userId;
    if (!userId) {
      return res.status(401).json({ success: false, message: "Unauthorized" });
    }

    const userData = await User.findById(userId);
    if (!userData) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (!resumeFile) {
      return res.status(400).json({ success: false, message: "Please select a PDF resume file" });
    }

    const resumeUpload = await cloudinary.uploader.upload(resumeFile.path, {
      folder: "jobportal/resumes",
      resource_type: "auto",
    });

    userData.resume = resumeUpload.secure_url;
    await userData.save();

    return res.json({ success: true, message: "Resume updated successfully", user: userData });
  } catch (error) {
    console.error("Update resume error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to update resume" });
  } finally {
    await removeTempFile(resumeFile?.path);
  }
};
