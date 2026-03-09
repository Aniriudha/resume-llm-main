import express from "express";
import { signup, login, sendOtp, verifyOtp, verifyEmail } from "../controllers/auth.controller.js";

const router = express.Router();

// POST /auth/signup
router.post("/signup", signup);

// POST /auth/login
router.post("/login", login);

router.post("/send-otp", sendOtp);
router.post("/verify-otp", verifyOtp);

router.get("/verify/:token", verifyEmail);

export default router;
