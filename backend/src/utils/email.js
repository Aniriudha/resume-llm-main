import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

console.log("EMAIL:", process.env.EMAIL_USER);
console.log("PASS exists:", !!process.env.EMAIL_PASS);

// ✅ Add this function here
export function verificationEmailTemplate(username, verifyUrl) {
  return `
    <div style="font-family:Arial;padding:20px">
      <h2>Please verify your email for ${username}</h2>
      <a href="${verifyUrl}"
         style="padding:12px 20px;background:#5da46b;color:white;
         text-decoration:none;border-radius:5px;">
         Verify My Email
      </a>
      <p>Or paste this link in browser:</p>
      <p>${verifyUrl}</p>
    </div>
  `;
}
