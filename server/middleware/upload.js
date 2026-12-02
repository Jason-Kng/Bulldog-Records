import multer from "multer";
import path from "path";

const allowedExtensions = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const newName = `${Date.now()}${extension}`;

    cb(null, newName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (!allowedExtensions[file.mimetype]?.includes(extension)) {
      return cb(new Error("Upload a JPG, PNG, or WebP image"));
    }
    cb(null, true);
  },
});

export default {
  single(field) {
    const middleware = upload.single(field);
    return (req, res, next) => middleware(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          error: error.code === "LIMIT_FILE_SIZE" ? "Image must be 5 MB or smaller" : error.message,
        });
      }
      next();
    });
  },
};
