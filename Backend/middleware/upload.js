const fs = require("fs");
const path = require("path");
const multer = require("multer");
const sharp = require("sharp");

const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WebP, and GIF images are allowed"));
    }
  },
});

const processImage = async (file, folder, req) => {
  const targetDir = path.join(UPLOADS_ROOT, folder);
  fs.mkdirSync(targetDir, { recursive: true });

  const safeBase = (file.originalname || "image")
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40) || "image";

  const filename = `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeBase}.webp`;
  const outPath = path.join(targetDir, filename);

  await sharp(file.buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outPath);

  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return {
    url: `${baseUrl}/uploads/${folder}/${filename}`,
    sizeKB: Math.max(1, Math.round(fs.statSync(outPath).size / 1024)),
  };
};

const removeUploadedFile = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return;
  const marker = "/uploads/";
  const idx = fileUrl.indexOf(marker);
  if (idx === -1) return;

  const relPath = fileUrl.slice(idx + marker.length).replace(/\//g, path.sep);
  const fullPath = path.resolve(UPLOADS_ROOT, relPath);
  if (fullPath.startsWith(path.resolve(UPLOADS_ROOT)) && fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

module.exports = {
  upload,
  processImage,
  removeUploadedFile,
  UPLOADS_ROOT,
};
