const multer = require("multer");
const path = require("path");
const crypto = require("crypto");
const fs = require("fs");

const uploadsDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

const ALLOWED_MIME_TYPES = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp" };

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype];
    cb(null, Date.now() + "-" + crypto.randomBytes(12).toString("hex") + ext);
  },
});

const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) return cb(null, true);
  const err = new Error("Invalid file type. Only JPEG, PNG, and WebP images are allowed.");
  err.statusCode = 400;
  cb(err, false);
};

const upload = multer({ storage, fileFilter, limits: { fileSize: 2 * 1024 * 1024, files: 1 } });

const handleProfileUpload = (req, res, next) => {
  upload.single("profile_picture")(req, res, (err) => {
    if (!err) return next();
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ status: false, message: "Profile picture exceeds the 2 MB maximum file size." });
    }
    return res.status(err.statusCode || 400).json({ status: false, message: err.message || "Invalid file upload." });
  });
};

const removeUploadedFile = (relativeUrl) => {
  if (!relativeUrl || !relativeUrl.startsWith("/uploads/")) return;
  const fullPath = path.join(uploadsDir, path.basename(relativeUrl));
  if (fullPath.startsWith(uploadsDir) && fs.existsSync(fullPath)) fs.unlink(fullPath, () => {});
};

module.exports = { handleProfileUpload, removeUploadedFile };
