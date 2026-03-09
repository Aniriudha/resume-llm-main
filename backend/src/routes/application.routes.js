import express from "express";
import { upload } from "../middlewares/upload.middleware.js";
import { verifyToken } from "../middlewares/auth.middleware.js";
import { hrOnly } from "../middlewares/hr.middleware.js";

import {
  createJobApplication,
  getApplicationsByJob,
  updateComment,
  updateStatus,
  getResume,
} from "../controllers/application.controller.js";

const router = express.Router();

/**
 * Job Applications
 */

// Apply for a job (with resume upload)
router.post(
  "/job/:id/application",
  upload.fields([{ name: "resume", maxCount: 1 }]),
  createJobApplication
);

// Get all applications for a job
router.get(
  "/job/:id/applications",
  getApplicationsByJob
);

// Update application comment
router.patch(
  "/application/:id/comment",
  updateComment
);

// Update application status
router.patch(
  "/application/:id/status",
  updateStatus
);

// Get applicant resume (protected)
router.get(
  "/applications/:id/resume",
  verifyToken,
  hrOnly,
  getResume
);

export default router;
