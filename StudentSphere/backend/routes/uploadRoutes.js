import { Router } from "express";
import { uploadIdeaContent, uploadIdeaHero } from "../config/multer.js";

const router = Router();

// TinyMCE image upload handler expects JSON { location: '/uploads/...' }
router.post("/idea-content", uploadIdeaContent.single("file"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const url = `/uploads/ideaContent/${req.file.filename}`;
  res.status(201).json({ location: url });
});

// Hero image upload (separate storage)
router.post("/idea-hero", uploadIdeaHero.single("hero"), (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  const url = `/uploads/ideaHero/${req.file.filename}`;
  res.status(201).json({ url });
});

export default router;
