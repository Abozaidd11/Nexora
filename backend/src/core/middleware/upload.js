/**
 * @fileoverview Multer upload middleware for product images
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

const uploadsRoot = path.join(__dirname, '../../../public/uploads');
const productUploadDir = path.join(uploadsRoot, 'products');
const profileUploadDir = path.join(uploadsRoot, 'profiles');

for (const dir of [productUploadDir, profileUploadDir]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const fileFilter = (req, file, cb) => {
  const allowedExt = /\.(jpeg|jpg|png|gif|webp)$/i;
  const allowedMime = /^image\/(jpeg|jpg|png|gif|webp)$/i;
  if (allowedExt.test(file.originalname) && allowedMime.test(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPEG, PNG, GIF and WebP images are allowed'));
  }
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
  fileFilter,
});

const processImage = ({ destination, width, height, quality = 82 }) => async (req, res, next) => {
  try {
    if (!req.file) return next();

    const filename = `${Date.now()}-${Math.random().toString(36).slice(2)}.webp`;
    const outputPath = path.join(destination, filename);

    await sharp(req.file.buffer)
      .rotate()
      .resize({
        width,
        height,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality })
      .toFile(outputPath);

    req.file.filename = filename;
    req.file.path = outputPath;
    req.file.destination = destination;
    req.file.mimetype = 'image/webp';
    req.file.size = fs.statSync(outputPath).size;

    next();
  } catch (error) {
    next(error);
  }
};

const processProductImage = processImage({
  destination: productUploadDir,
  width: 1200,
  height: 1200,
});

const processProfileImage = processImage({
  destination: profileUploadDir,
  width: 512,
  height: 512,
  quality: 85,
});

module.exports = {
  upload,
  processProductImage,
  processProfileImage,
};
