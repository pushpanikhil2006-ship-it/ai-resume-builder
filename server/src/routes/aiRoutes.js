import { Router } from "express";
import { analyzeResume } from "../controllers/aiController.js";
import { auth } from "../middleware/auth.js";

const router = Router();
router.post("/analyze", auth, analyzeResume);
export default router;
