import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { v4 as uuidv4 } from "uuid";
import s3Client from "../config/s3.js";
import Image from "../models/Image.js";

const BUCKET = process.env.AWS_BUCKET_NAME;

// ─── Upload Image ────────────────────────────────────────────────────────────
export const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file provided." });
    }

    const ext = req.file.originalname.split(".").pop();
    const filename = `${uuidv4()}.${ext}`;
    const s3Key = `images/${filename}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: s3Key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      })
    );

    const url = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;

    const image = await Image.create({
      filename,
      originalName: req.file.originalname,
      s3Key,
      url,
      mimetype: req.file.mimetype,
      size: req.file.size,
      bucket: BUCKET,
    });

    return res.status(201).json({ success: true, data: image });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get All Images ──────────────────────────────────────────────────────────
export const getAllImages = async (_req, res) => {
  try {
    const images = await Image.find().sort({ createdAt: -1 });
    return res.status(200).json({ success: true, count: images.length, data: images });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Single Image ────────────────────────────────────────────────────────
export const getImageById = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }
    return res.status(200).json({ success: true, data: image });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Get Presigned URL (temporary secure access) ────────────────────────────
export const getPresignedUrl = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }

    const command = new GetObjectCommand({ Bucket: BUCKET, Key: image.s3Key });
    const signedUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

    return res.status(200).json({ success: true, signedUrl, expiresIn: "1 hour" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Replace Image ───────────────────────────────────────────────────────────
export const replaceImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file provided." });
    }

    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }

    // Delete old object from S3
    await s3Client.send(
      new DeleteObjectCommand({ Bucket: BUCKET, Key: image.s3Key })
    );

    // Upload new object to S3
    const ext = req.file.originalname.split(".").pop();
    const filename = `${uuidv4()}.${ext}`;
    const s3Key = `images/${filename}`;

    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: s3Key,
        Body: req.file.buffer,
        ContentType: req.file.mimetype,
      })
    );

    const url = `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${s3Key}`;

    const updated = await Image.findByIdAndUpdate(
      req.params.id,
      {
        filename,
        originalName: req.file.originalname,
        s3Key,
        url,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
      { new: true }
    );

    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Delete Image ────────────────────────────────────────────────────────────
export const deleteImage = async (req, res) => {
  try {
    const image = await Image.findById(req.params.id);
    if (!image) {
      return res.status(404).json({ success: false, message: "Image not found." });
    }

    await s3Client.send(
      new DeleteObjectCommand({ Bucket: BUCKET, Key: image.s3Key })
    );

    await image.deleteOne();

    return res.status(200).json({ success: true, message: "Image deleted successfully." });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
