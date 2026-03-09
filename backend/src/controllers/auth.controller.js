import { signupUser, loginUser, clearAllData} from "../services/auth.service.js";
import User from "../models/user.model.js";
import {transporter, verificationEmailTemplate } from "../utils/email.js";
import jwt from "jsonwebtoken";
import crypto from "crypto";

export async function signup(req, res) {
    try {
        const { email, username, password, role } = req.body;

        if (!email || !username || !password || !role) {
            return res.status(400).json({ error: "Email, username, role and password are required" });
        }

        // Email format validation
        const emailRegex = /^[\w.-]+@([\w-]+\.)+[\w-]{2,}$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ error: "Invalid email format" });
        }

        // Password complexity validation
        const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{12,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                error:
                "Password must be at least 12 characters and include letters, numbers, and symbols",
            });
}

       const { user, verifyToken } = await signupUser({ email, username, password });


// send email
const link = `${process.env.BASE_URL}/auth/verify/${verifyToken}`;

try {
    await transporter.sendMail({
    to: email,
    subject: "Verify your account",
    html: verificationEmailTemplate(username, link),
});

} catch (error) {
    console.error("Email send error:", error);
}



        res.status(201).json({
            message: "Signup successful. Please verify your email to activate your account.",
            user: { email: user.email, username: user.username },
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required" });
        }

        const { user, token } = await loginUser({ email, password });

        res.status(200).json({
            message: "Login successful",
            token,
            user: { email: user.email, username: user.username, role : user?.role, id: user?._id},
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function clearAll(req, res) {
    try {
        await clearAllData();
        res.status(200).json({
            message: "Delete successful"
        });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}
// Send OTP to email
export async function sendOtp(req, res) {
    try {
        const { email } = req.body;

        if (!email)
            return res.status(400).json({ error: "Email required" });

        const user = await User.findOne({ email });
        if (!user)
            return res.status(404).json({ error: "User not found" });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        user.otp = otp;
        user.otpExpires = Date.now() + 5 * 60 * 1000; // 5 min
        await user.save();

        await transporter.sendMail({
            to: email,
            subject: "Your Login OTP",
            text: `Your OTP is ${otp}`,
        });

        res.json({ message: "OTP sent" });

    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

export async function verifyOtp(req, res) {
    try {
        const { email, otp } = req.body;

        const user = await User.findOne({ email });

        if (!user || user.otp !== otp || user.otpExpires < Date.now()) {
            return res.status(400).json({ error: "Invalid or expired OTP" });
        }

        user.otp = null;
        user.otpExpires = null;
        await user.save();

        const token = jwt.sign(
            { id: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                email: user.email,
                username: user.username,
                role: user.role,
                id: user._id,
            },
        });

    } catch (err) {
        res.status(400).json({ error: err.message });
    }
}

// EMAIL VERIFICATION WHEN USER CLICKS LINK
export async function verifyEmail(req, res) {
    try {
        const { token } = req.params;

        const user = await User.findOne({
            verifyToken: token,
            verifyTokenExpiry: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).send("Invalid or expired verification link");
        }

        user.isVerified = true;
        user.verifyToken = null;
        user.verifyTokenExpiry = null;

        await user.save();

        res.send("✅ Email verified successfully! You can now login.");
    } catch (err) {
        res.status(500).send("Server error");
    }
}
