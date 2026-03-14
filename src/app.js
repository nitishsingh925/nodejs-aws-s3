import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";
import imageRoutes from "./routes/imageRoutes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (_req, res) => {
  res.status(200).json({ success: true, message: "Server is running." });
});

app.use("/api/images", imageRoutes);

app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ success: false, message: err.message || "Internal Server Error" });
});

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
