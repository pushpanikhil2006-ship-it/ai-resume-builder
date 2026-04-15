import Resume from "../models/Resume.js";

export const listResumes = async (req, res) => {
  const resumes = await Resume.find({ user: req.user.id }).sort({ updatedAt: -1 });
  res.json(resumes);
};

export const getResume = async (req, res) => {
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user.id });
  if (!resume) return res.status(404).json({ message: "Resume not found" });
  res.json(resume);
};

export const createResume = async (req, res) => {
  const resume = await Resume.create({ ...req.body, user: req.user.id });
  res.status(201).json(resume);
};

export const updateResume = async (req, res) => {
  const resume = await Resume.findOneAndUpdate({ _id: req.params.id, user: req.user.id }, req.body, { new: true });
  if (!resume) return res.status(404).json({ message: "Resume not found" });
  res.json(resume);
};

export const deleteResume = async (req, res) => {
  await Resume.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  res.status(204).send();
};
