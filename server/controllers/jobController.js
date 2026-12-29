import mongoose from "mongoose";
import Job from "../models/Job.js";

// Get all visible jobs (hide private company fields like email/password)
export const getJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ visible: true }).populate({
      path: 'companyId',
      select: 'name image',
    });
    return res.json({
      success: true,
      jobs,
    });
  } catch (error) {
    console.error("Get jobs error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};

// Get visible job by ID
export const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid job ID" });
    }

    const job = await Job.findOne({ _id: id, visible: true }).populate({
      path: 'companyId',
      select: 'name image',
    });

    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    return res.json({
      success: true,
      job,
    });
  } catch (error) {
    console.error("Get job by ID error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch job",
    });
  }
};
