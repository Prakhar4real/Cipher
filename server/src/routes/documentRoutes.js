import express from "express";
import multer from "multer";

import authMiddleware from "../middleware/authMiddleware.js";
import upload from "../config/upload.js";

import {
  uploadDocument,
  getDocumentsBySubject,
  getDocument,
  deleteDocument,
} from "../controllers/documentController.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  (req, res, next) => {
    upload.single("file")(req, res, (error) => {
      if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
          return res.status(413).json({
            message: "PDF size cannot exceed 10 MB.",
          });
        }

        return res.status(400).json({
          message: error.message,
        });
      }

      if (error) {
        return res.status(400).json({
          message: error.message,
        });
      }

      next();
    });
  },
  uploadDocument,
);

router.get(
  "/subject/:subjectId",
  authMiddleware,
  getDocumentsBySubject,
);

router.get("/:id", authMiddleware, getDocument);

router.delete("/:id", authMiddleware, deleteDocument);

export default router;