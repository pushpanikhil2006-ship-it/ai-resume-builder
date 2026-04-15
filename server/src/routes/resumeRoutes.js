import { Router } from "express";
import { createResume, deleteResume, getResume, listResumes, updateResume } from "../controllers/resumeController.js";
import { auth } from "../middleware/auth.js";
import { validateResume } from "../middleware/validate.js";

const router = Router();
router.use(auth);
router.get("/", listResumes);
router.get("/:id", getResume);
router.post("/", validateResume, createResume);
router.put("/:id", validateResume, updateResume);
router.delete("/:id", deleteResume);
export default router;
