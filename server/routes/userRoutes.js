import express from 'express';
import { applyForJob, getUserApplications, getUserData, updateUserResume } from '../controllers/userController.js';
import { uploadResume } from '../config/multer.js';
import { requireUser } from '../middleware/authMiddleware.js';

const router = express.Router();

// All user routes require a valid Clerk session
router.use(requireUser);

// Get user data
router.get('/user', getUserData);

// Apply for job
router.post('/apply', applyForJob);

// Get user applications
router.get('/applications', getUserApplications);

// Update user profile (resume)
router.post('/update-resume', uploadResume.single('resume'), updateUserResume);

export default router;
