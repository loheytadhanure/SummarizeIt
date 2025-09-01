import express from 'express';
import multer from 'multer';
import path from 'path';
import { processVideo } from '../controllers/videoController.js';

const router = express.Router();

// Multer configuration for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// POST /api/video/upload - this matches your frontend request
router.post('/upload', upload.single('video'), processVideo);

export default router;

// import express from "express";
// import multer from "multer";
// import path from 'path';
// import { processVideo } from "../controllers/videoController.js";

// const router = express.Router();
// const upload = multer({ dest: "uploads/" });

// router.post("/upload", upload.single("video"), processVideo);

// export default router;
