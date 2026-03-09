import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import crypto from "crypto"; 
import jwt from "jsonwebtoken";

export async function signupUser({ email, username, password }) {
  if (!password || password.length < 12) {
    throw new Error("Password must be at least 12 characters long");
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) throw new Error("User already exists");

  const hashedPassword = await bcrypt.hash(password, 12);

  const role = email === "softtech9641@gmail.com" ? "HR" : "USER";

  // 🔐 CREATE TOKEN HERE
  const verifyToken = crypto.randomBytes(32).toString("hex");

  const user = await User.create({
    email,
    username,
    password: hashedPassword,
    role,
    isVerified: false,
    verifyToken,
    verifyTokenExpiry: Date.now() + 3600000, // 1 hour
  });

  // RETURN DOCUMENT + TOKEN
  return { user, verifyToken };
}



export async function loginUser({ email, password }) {
  const user = await User.findOne({ email });
  if (!user) throw new Error("Invalid credentials");

  // strict verification check
  if (user.isVerified !== true)
    throw new Error("Email not verified! Please verify your email to login.");

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) throw new Error("Invalid credentials");

  const token = jwt.sign(
    {
      userId: user._id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  const { password: _, ...safeUser } = user.toObject();
  return { user: safeUser, token };
}


export async function clearAllData() {
  const user = await User.deleteMany({});
  return {"sucess": true};
}
 