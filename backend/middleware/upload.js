const multer = require('multer');
const { uploadBufferToCloudinary } = require('../config/cloudinary');

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, and WEBP images are allowed'), false);
  }
};

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_BYTES },
  fileFilter,
});

/**
 * Middleware factory that streams req.file.buffer to Cloudinary
 * and populates req.file.path (secure_url) and req.file.filename (public_id).
 * @param {string} folder - Target Cloudinary folder
 */
const uploadToCloudinary = (folder) => async (req, res, next) => {
  if (!req.file || !req.file.buffer) {
    return next();
  }

  try {
    const result = await uploadBufferToCloudinary(req.file.buffer, folder);
    req.file.path = result.secure_url;
    req.file.filename = result.public_id;
    req.file.cloudinary = result;
    return next();
  } catch (error) {
    return next(error);
  }
};

const uploadProfileImage = [
  memoryUpload.single('profile_picture'),
  uploadToCloudinary('proconnect/profile_pictures'),
];

const uploadPostImage = [
  memoryUpload.single('media'),
  uploadToCloudinary('proconnect/post_images'),
];

module.exports = {
  uploadProfileImage,
  uploadPostImage,
};
