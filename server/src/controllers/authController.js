import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const signToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured in server/.env");
  }
  return jwt.sign({ id: user._id, email: user.email, name: user.name }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const signup = async (req, res) => {
  console.log("BACKEND: Signup request received", { body: req.body });
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    console.log("BACKEND: Checking if user exists:", normalizedEmail);
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      console.log("BACKEND: User already exists");
      return res.status(409).json({ message: "Email already exists" });
    }
    console.log("BACKEND: Creating new user...");
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hash });
    console.log("BACKEND: User created successfully:", user.email);
    const token = signToken(user);
    console.log("BACKEND: Token generated, sending response");
    return res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error("Signup error:", error.message);
    return res.status(500).json({ message: error.message || "Signup failed" });
  }
};

export const login = async (req, res) => {
  console.log("BACKEND: Login request received", { body: req.body });
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();
    console.log("BACKEND: Finding user:", normalizedEmail);
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      console.log("BACKEND: User not found");
      return res.status(400).json({ message: "User not found" });
    }
    console.log("BACKEND: User found, comparing password...");
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      console.log("BACKEND: Invalid password");
      return res.status(400).json({ message: "Invalid credentials" });
    }
    console.log("BACKEND: Password correct, generating token...");
    const token = signToken(user);
    console.log("BACKEND: Login successful, sending response");
    return res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    console.error("Login error:", error.message);
    return res.status(500).json({ message: error.message || "Login failed" });
  }
};
