import express from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  ChangeJobApplicationsStatus,
  changeVisiblity,
  getCompanyData,
  getCompanyJobApplicants,
  getCompanyPostedJobs,
  loginCompany,
  postJob,
  registerCompany,
} from '../controllers/companyController.js';
import { uploadImage } from '../config/multer.js';
import { protectCompany } from '../middleware/authMiddleware.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts, please try again later" },
});

// Register a company
router.post('/register', authLimiter, uploadImage.single('image'), registerCompany);

// Company login
router.post('/login', authLimiter, loginCompany);

// Get company data
router.get('/company', protectCompany, getCompanyData);

// Post a job
router.post('/post-job', protectCompany, postJob);

// Get applicants data of company
router.get('/applicants', protectCompany, getCompanyJobApplicants);

// Company job list
router.get('/list-jobs', protectCompany, getCompanyPostedJobs);

// Change application status
router.post('/change-status', protectCompany, ChangeJobApplicationsStatus);

// Change visibility (canonical + legacy typo alias)
router.post('/change-visibility', protectCompany, changeVisiblity);
router.post('/change-visiblity', protectCompany, changeVisiblity);

export default router;
