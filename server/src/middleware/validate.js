const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateSignup = (req, res, next) => {
  const { name, email, password } = req.body;
  if (!name?.trim() || name.trim().length < 2) {
    return res.status(400).json({ message: "Name must be at least 2 characters" });
  }
  if (!emailRegex.test((email || "").trim())) return res.status(400).json({ message: "Invalid email address" });
  if (!password || password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
  next();
};

export const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!emailRegex.test((email || "").trim())) return res.status(400).json({ message: "Invalid email address" });
  if (!password) return res.status(400).json({ message: "Password is required" });
  next();
};

export const validateResume = (req, res, next) => {
  const { personal, title } = req.body;
  if (!title?.trim()) return res.status(400).json({ message: "Resume title is required" });
  if (!personal?.fullName?.trim()) return res.status(400).json({ message: "Full name is required" });
  if (!emailRegex.test(personal?.email || "")) return res.status(400).json({ message: "Valid email is required in personal section" });
  next();
};
