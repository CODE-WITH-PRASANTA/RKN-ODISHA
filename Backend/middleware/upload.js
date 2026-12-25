const fs = require("fs");
const path = require("path");
const multer = require("multer");
const sharp = require("sharp");
const {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} = require("@aws-sdk/client-s3");

const UPLOADS_ROOT = path.join(__dirname, "..", "uploads");
const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const ALLOWED_DOC_MIMES = new Set([...ALLOWED_MIMES, "application/pdf"]);

const R2_ACCOUNT_ID = (process.env.R2_ACCOUNT_ID || "").trim();
const R2_ACCESS_KEY_ID = (process.env.R2_ACCESS_KEY_ID || "").trim();
const R2_SECRET_ACCESS_KEY = (process.env.R2_SECRET_ACCESS_KEY || "").trim();
const R2_BUCKET = (process.env.R2_BUCKET || "").trim();
const R2_PUBLIC_URL = (process.env.R2_PUBLIC_URL || "").trim().replace(/\/+$/, "");

const isR2Configured = Boolean(
  R2_ACCOUNT_ID && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY && R2_BUCKET
);

const r2Client = isR2Configured
  ? new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    })
  : null;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024, fieldSize: 25 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WebP, and GIF images are allowed"));
    }
  },
});

const uploadWithPdf = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_DOC_MIMES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only JPG, PNG, WebP, GIF images or PDF files are allowed"));
    }
  },
});

const buildSafeName = (originalname, fallback, ext) => {
  const safeBase =
    (originalname || fallback)
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || fallback;
  return `${Date.now()}-${Math.round(Math.random() * 1e6)}-${safeBase}.${ext}`;
};

const buildPublicUrl = (key, req) => {
  if (R2_PUBLIC_URL) return `${R2_PUBLIC_URL}/${key}`;
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return `${baseUrl}/${key}`;
};

const processImage = async (file, folder, req) => {
  const cleanFolder = String(folder || "misc").replace(/^\/+|\/+$/g, "");
  const filename = buildSafeName(file.originalname, "image", "webp");
  const key = `uploads/${cleanFolder}/${filename}`;

  const outBuffer = await sharp(file.buffer)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  if (r2Client) {
    await r2Client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: outBuffer,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
  } else {
    const targetDir = path.join(UPLOADS_ROOT, cleanFolder);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, filename), outBuffer);
  }

  return {
    url: buildPublicUrl(key, req),
    sizeKB: Math.max(1, Math.round(outBuffer.length / 1024)),
  };
};

const processDocument = async (file, folder, req) => {
  if (file.mimetype !== "application/pdf") {
    return processImage(file, folder, req);
  }

  const cleanFolder = String(folder || "documents").replace(/^\/+|\/+$/g, "");
  const filename = buildSafeName(file.originalname, "document", "pdf");
  const key = `uploads/${cleanFolder}/${filename}`;

  if (r2Client) {
    await r2Client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: file.buffer,
        ContentType: "application/pdf",
        CacheControl: "public, max-age=31536000, immutable",
      })
    );
  } else {
    const targetDir = path.join(UPLOADS_ROOT, cleanFolder);
    fs.mkdirSync(targetDir, { recursive: true });
    fs.writeFileSync(path.join(targetDir, filename), file.buffer);
  }

  return {
    url: buildPublicUrl(key, req),
    sizeKB: Math.max(1, Math.round(file.buffer.length / 1024)),
  };
};

const extractR2Key = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return "";
  if (R2_PUBLIC_URL && fileUrl.startsWith(`${R2_PUBLIC_URL}/`)) {
    return fileUrl.slice(R2_PUBLIC_URL.length + 1);
  }
  const marker = "/uploads/";
  const idx = fileUrl.indexOf(marker);
  if (idx !== -1) {
    return `uploads/${fileUrl.slice(idx + marker.length).replace(/\\/g, "/")}`;
  }
  return "";
};

const removeUploadedFile = (fileUrl) => {
  if (!fileUrl || typeof fileUrl !== "string") return;
  const key = extractR2Key(fileUrl);
  if (!key) return;

  if (r2Client) {
    r2Client
      .send(new DeleteObjectCommand({ Bucket: R2_BUCKET, Key: key }))
      .catch(() => {});
  }

  const relPath = key.replace(/^uploads\//, "").replace(/\//g, path.sep);
  const fullPath = path.resolve(UPLOADS_ROOT, relPath);
  if (fullPath.startsWith(path.resolve(UPLOADS_ROOT)) && fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
};

const getR2Object = async (key) => {
  if (!r2Client || !key) return null;
  try {
    return await r2Client.send(
      new GetObjectCommand({
        Bucket: R2_BUCKET,
        Key: String(key).replace(/^\/+/, ""),
      })
    );
  } catch {
    return null;
  }
};

module.exports = {
  upload,
  uploadWithPdf,
  processImage,
  processDocument,
  removeUploadedFile,
  getR2Object,
  UPLOADS_ROOT,
  isR2Configured,
};
