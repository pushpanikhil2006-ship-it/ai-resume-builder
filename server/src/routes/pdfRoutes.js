import { Router } from "express";
import { generatePdf } from "../controllers/pdfController.js";
import { auth } from "../middleware/auth.js";

const router = Router();
router.post("/download", auth, generatePdf);
export default router;
