import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
  { title: String, subtitle: String, description: String, bullets: [String], year: String },
  { _id: false }
);

const resumeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, default: "Untitled Resume" },
    roleTarget: { type: String, default: "" },
    personal: {
      fullName: String, email: String, phone: String, location: String, summary: String, linkedin: String, website: String
    },
    education: [sectionSchema],
    experience: [sectionSchema],
    skills: [String],
    projects: [sectionSchema],
    certifications: [sectionSchema],
  },
  { timestamps: true }
);

export default mongoose.model("Resume", resumeSchema);
