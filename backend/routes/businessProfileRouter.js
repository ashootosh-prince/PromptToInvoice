// import express from 'express';
// import multer from 'multer';
// import path from 'path'

// import { requireAuth } from '../middleware/requireAuth.js';
// import { createBusinessProfile, getMyBusinessProfile, updateBusinessProfile } from '../controllers/businessProfileController.js';

// const businessProfileRouter = express.Router();

// businessProfileRouter.use(requireAuth);


// // multer setup
// const storage = multer.diskStorage({
//     destination: (req, file, cb) =>{
//         cb(null,path.join(process.cwd(),"uploads"));
//     },
//     filename:(req, file, cb)=>{
//        const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
//        const ext = path.extname(file.originalname);
//        cb(null, `business-${unique}${ext}`);
//     },
    
// });

// const upload = multer({storage});

// // create
// businessProfileRouter.post(
//     "/",
//     upload.fields([
//         {name: "logoName", maxCount:1},
//         {name: "stampName", maxCount:1},
//         {name: "signatureNameMeta", maxCount:1},

//     ]),
//     createBusinessProfile
// );

// // to update
// businessProfileRouter.put(
//     "/:id",
//     upload.fields([
//         {name: "logoName", maxCount:1},
//         {name: "stampName", maxCount:1},
//         {name: "signatureNameMeta", maxCount:1},
//     ]),
//     updateBusinessProfile
// );

// businessProfileRouter.get("/me", getMyBusinessProfile);

// export default businessProfileRouter;
import express from "express";
import multer from "multer";
import path from "path";
import fs from "fs";

import { requireAuth } from "../middleware/requireAuth.js";
import {
  createBusinessProfile,
  getMyBusinessProfile,
  updateBusinessProfile,
} from "../controllers/businessProfileController.js";

const businessProfileRouter = express.Router();

businessProfileRouter.use(requireAuth);

// make sure the uploads folder exists
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `business-${unique}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB per file
});

// Accept BOTH the field names the frontend sends (logo, stamp, signature)
// and the older names (logoName, stampName, signatureNameMeta).
const uploadFields = upload.fields([
  { name: "logo", maxCount: 1 },
  { name: "stamp", maxCount: 1 },
  { name: "signature", maxCount: 1 },
  { name: "logoName", maxCount: 1 },
  { name: "stampName", maxCount: 1 },
  { name: "signatureNameMeta", maxCount: 1 },
]);

// Wrap multer so upload errors come back as JSON instead of an HTML page
function handleUpload(req, res, next) {
  uploadFields(req, res, (err) => {
    if (err) {
      console.error("Upload error:", err.message);
      return res.status(400).json({
        success: false,
        message: `File upload failed: ${err.message}`,
      });
    }
    next();
  });
}

// create
businessProfileRouter.post("/", handleUpload, createBusinessProfile);

// update
businessProfileRouter.put("/:id", handleUpload, updateBusinessProfile);

businessProfileRouter.get("/me", getMyBusinessProfile);

export default businessProfileRouter;