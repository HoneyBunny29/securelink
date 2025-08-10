const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { uploadAndEncrypt, downloadFile } = require('../controllers/linkController');

// Multer Storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const timestamp = Date.now();
    cb(null, `file_${timestamp}_${file.originalname}`);
  }
});
const upload = multer({ storage });

// Upload Route
router.post('/upload', upload.single('file'), uploadAndEncrypt);

// Download Route
router.get('/download/:encryptedFilename', downloadFile);

module.exports = router;
