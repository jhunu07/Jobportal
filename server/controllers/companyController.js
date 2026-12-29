import Company from "../models/Company.js";
import bcrypt from 'bcrypt';
import fs from 'fs/promises';
import mongoose from 'mongoose';
import { v2 as cloudinary } from "cloudinary";
import generateToken from "../utils/generateToken.js";
import Job from "../models/Job.js";
import JobApplication from '../models/JobApplication.js';

const ALLOWED_STATUSES = new Set(["Pending", "Accepted", "Rejected"]);

const removeTempFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch {
    // Temp file may already be gone
  }
};

const ALLOWED_TAGS = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s",
  "h1", "h2", "h3", "h4", "h5", "h6",
  "ul", "ol", "li", "blockquote", "pre", "code", "a",
]);

const sanitizeJobDescription = (html) => {
  let clean = String(html || "");
  // Remove dangerous elements and their entire contents
  clean = clean.replace(/<(script|style|iframe|object|embed|svg|math|noscript|textarea|title)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  clean = clean.replace(/<(script|style|iframe|object|embed|svg|math|form|input|button|meta|link|base)\b[^>]*\/?>/gi, "");
  // Keep only allowlisted tags; strip all attributes except safe href on <a>
  clean = clean.replace(/<\/?([a-zA-Z0-9]+)(\s[^>]*)?>/g, (match, tagName, attrs = "") => {
    const tag = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return "";
    if (match.startsWith("</")) return `</${tag}>`;
    if (tag === "br") return "<br>";
    if (tag === "a") {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/i);
      const rawHref = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || "").trim();
      const safeHref = /^(https?:|mailto:|\/)/i.test(rawHref) ? rawHref.replace(/"/g, "&quot;") : "";
      return safeHref ? `<a href="${safeHref}" rel="noopener noreferrer" target="_blank">` : "<a>";
    }
    return `<${tag}>`;
  });
  return clean;
};

// Register a company
export const registerCompany = async (req, res) => {
  const { name, email, password } = req.body || {};

  try {
    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" || !email.trim() ||
      typeof password !== "string"
    ) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    if (password.length < 8) {
      return res.status(400).json({ success: false, message: "Password must be at least 8 characters long" });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const companyExists = await Company.findOne({ email: normalizedEmail });
    if (companyExists) {
      return res.status(409).json({ success: false, message: "Company already exists" });
    }

    let imageUrl = null;
    if (req.file) {
      const imageUpload = await cloudinary.uploader.upload(req.file.path, {
        folder: "jobportal/companies",
        resource_type: "image",
      });
      imageUrl = imageUpload.secure_url;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const company = await Company.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      image: imageUrl,
    });

    return res.status(201).json({
      success: true,
      company: {
        _id: company._id,
        name: company.name,
        email: company.email,
        image: company.image,
      },
      token: generateToken(company._id),
    });
  } catch (error) {
    console.error("Register error:", error.message);
    return res.status(500).json({ success: false, message: "Registration failed" });
  } finally {
    await removeTempFile(req.file?.path);
  }
};

// Login a company
export const loginCompany = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const company = await Company.findOne({ email: normalizedEmail });
    if (!company) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(password, company.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(company._id);
    if (!token) {
      return res.status(500).json({
        success: false,
        message: "Token generation failed",
      });
    }

    return res.status(200).json({
      success: true,
      company: {
        _id: company._id,
        name: company.name,
        email: company.email,
        image: company.image || null,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Server error during login",
    });
  }
};

// get company data
export const getCompanyData = async (req, res) => {
  try {
    return res.json({ success: true, company: req.company });
  } catch (error) {
    console.error("Get company error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch company data",
    });
  }
};

// post job
export const postJob = async (req, res) => {
  const { title, description, location, salary, level, category } = req.body || {};
  const companyId = req.company._id;

  try {
    if (
      typeof title !== "string" || !title.trim() ||
      typeof description !== "string" || !description.trim() ||
      typeof location !== "string" || !location.trim() ||
      typeof level !== "string" || !level.trim() ||
      typeof category !== "string" || !category.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All job fields are required",
      });
    }

    const parsedSalary = Number(salary);
    if (!Number.isFinite(parsedSalary) || parsedSalary < 0) {
      return res.status(400).json({
        success: false,
        message: "Salary must be a non-negative number",
      });
    }

    const cleanDescription = sanitizeJobDescription(description);

    const newJob = new Job({
      title: title.trim(),
      description: cleanDescription,
      location: location.trim(),
      salary: parsedSalary,
      companyId,
      date: Date.now(),
      level: level.trim(),
      category: category.trim(),
    });

    await newJob.save();
    return res.status(201).json({
      success: true,
      message: "Job posted successfully",
      job: newJob,
    });
  } catch (error) {
    console.error("Post job error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to post job",
    });
  }
};

// get company job applicant
export const getCompanyJobApplicants = async (req, res) => {
  try {
    const companyId = req.company._id;

    const applications = await JobApplication.find({ companyId })
      .populate('userId', 'name image resume')
      .populate('jobId', 'title location category level salary')
      .exec();

    return res.json({ success: true, applications });
  } catch (error) {
    console.error("Get applicants error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to fetch applicants" });
  }
};

// get company posted job
export const getCompanyPostedJobs = async (req, res) => {
  try {
    const companyId = req.company._id;
    const jobs = await Job.find({ companyId });

    const jobsData = await Promise.all(jobs.map(async (job) => {
      const applicants = await JobApplication.countDocuments({ jobId: job._id });
      return { ...job.toObject(), applicants };
    }));

    return res.json({ success: true, jobsData });
  } catch (error) {
    console.error("Get posted jobs error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch jobs",
    });
  }
};

// change job application status
export const ChangeJobApplicationsStatus = async (req, res) => {
  try {
    const { id, status } = req.body || {};

    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid application ID" });
    }

    if (typeof status !== "string" || !ALLOWED_STATUSES.has(status)) {
      return res.status(400).json({ success: false, message: "Invalid application status" });
    }

    const updated = await JobApplication.findOneAndUpdate(
      { _id: id, companyId: req.company._id },
      { status },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    return res.json({ success: true, message: "Status changed" });
  } catch (error) {
    console.error("Change status error:", error.message);
    return res.status(500).json({ success: false, message: "Failed to update application status" });
  }
};

// manage visibility
export const changeVisiblity = async (req, res) => {
  try {
    const { id } = req.body || {};
    const companyId = req.company._id;

    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ success: false, message: "Invalid job ID" });
    }

    const job = await Job.findById(id);
    if (!job) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    if (companyId.toString() !== job.companyId.toString()) {
      return res.status(403).json({ success: false, message: "Not authorized to modify this job" });
    }

    job.visible = !job.visible;
    await job.save();

    return res.json({ success: true, message: "Visibility updated", job });
  } catch (error) {
    console.error("Change visibility error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to update job visibility",
    });
  }
};
