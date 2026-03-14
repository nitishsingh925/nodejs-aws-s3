# Node.js AWS S3 Image Manager

A clean, production-ready REST API for **uploading**, **replacing**, and **deleting** images on **AWS S3** with URLs stored in **MongoDB**.

Built with **ESM (ES Modules)**, **Express**, **Mongoose**, and the **AWS SDK v3**. Uses **Bun** as the runtime and package manager.

---

## Tech Stack

- **Runtime** — Bun
- **Framework** — Express.js
- **Cloud Storage** — AWS S3 (SDK v3)
- **Database** — MongoDB via Mongoose
- **File Handling** — Multer (memory storage)

---

## Project Structure

```
src/
├── app.js                     # Entry point
├── config/
│   ├── db.js                  # MongoDB connection
│   └── s3.js                  # AWS S3 client
├── controllers/
│   └── imageController.js     # Upload / Replace / Delete logic
├── middleware/
│   └── upload.js              # Multer config (5 MB limit, images only)
├── models/
│   └── Image.js               # Mongoose schema
└── routes/
    └── imageRoutes.js         # API routes
```

---

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/<db>
AWS_ACCESS_KEY_ID=your_key
AWS_SECRET_ACCESS_KEY=your_secret
AWS_REGION=ap-south-1
AWS_BUCKET_NAME=your_bucket
```

### 3. Run

```bash
# Development (auto-reload)
bun dev

# Production
bun start
```

---

## API Reference

Base URL: `http://localhost:5000/api/images`

| Method | Endpoint             | Description                           |
| ------ | -------------------- | ------------------------------------- |
| POST   | `/upload`            | Upload a new image                    |
| GET    | `/`                  | Get all images                        |
| GET    | `/:id`               | Get single image by ID                |
| GET    | `/:id/presigned-url` | Get a 1-hour temporary signed URL     |
| PUT    | `/:id/replace`       | Replace existing image with a new one |
| DELETE | `/:id`               | Delete image from S3 + MongoDB        |

### Upload Image

`POST /api/images/upload` — `multipart/form-data`

| Field   | Type | Required |
| ------- | ---- | -------- |
| `image` | file | yes      |

### Replace Image

`PUT /api/images/:id/replace` — `multipart/form-data`

| Field   | Type | Required |
| ------- | ---- | -------- |
| `image` | file | yes      |

### Response Shape

```json
{
  "success": true,
  "data": {
    "_id": "...",
    "filename": "uuid.jpg",
    "originalName": "photo.jpg",
    "s3Key": "images/uuid.jpg",
    "url": "https://bucket.s3.region.amazonaws.com/images/uuid.jpg",
    "mimetype": "image/jpeg",
    "size": 204800,
    "bucket": "your_bucket",
    "createdAt": "...",
    "updatedAt": "..."
  }
}
```

---

## AWS S3 Bucket Policy (public read)

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::your_bucket_name/*"
    }
  ]
}
```

---

## Supported File Types

`image/jpeg` · `image/jpg` · `image/png` · `image/webp` · `image/gif`

Max size: **5 MB**
