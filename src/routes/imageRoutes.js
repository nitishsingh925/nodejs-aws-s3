import { Router } from "express";
import upload from "../middleware/upload.js";
import {
  uploadImage,
  getAllImages,
  getImageById,
  getPresignedUrl,
  replaceImage,
  deleteImage,
} from "../controllers/imageController.js";

const router = Router();

router.post("/upload", upload.single("image"), uploadImage);
router.get("/", getAllImages);
router.get("/:id", getImageById);
router.get("/:id/presigned-url", getPresignedUrl);
router.put("/:id/replace", upload.single("image"), replaceImage);
router.delete("/:id", deleteImage);

export default router;
