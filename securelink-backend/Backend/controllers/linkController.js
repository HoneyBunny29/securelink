const path = require('path');
const fs = require('fs');
const FileMetadata = require('../models/FileMetadata');
const { encrypt, decrypt } = require('../utils/encryption');

// Upload & Encrypt
exports.uploadAndEncrypt = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: '❌ No file uploaded' });
    }

    const { expiryRule, allowedEmails = [], allowedCountries = [], deviceId } = req.body;

    // Read file
    const filePath = path.join(__dirname, '../uploads', req.file.filename);
    const fileBuffer = fs.readFileSync(filePath);

    // Encrypt file
    const { encryptedData, iv } = encrypt(fileBuffer.toString('base64'));

    // Overwrite file with encrypted data
    fs.writeFileSync(filePath, encryptedData, 'utf8');

    // Save metadata
    const metadata = new FileMetadata({
      originalName: req.file.originalname,
      encryptedFilename: req.file.filename,
      size: req.file.size,
      iv,
      expiryRule,
      allowedEmails,
      allowedCountries,
      deviceId: deviceId || null,
      createdAt: new Date()
    });

    await metadata.save();

    // Return link
    res.status(201).json({
      message: '✅ File uploaded successfully',
      downloadLink: `http://localhost:3000/api/links/download/${req.file.filename}`
    });
  } catch (err) {
    console.error('❌ Upload Error:', err);
    res.status(500).json({ message: '❌ Server error while uploading file', error: err.message });
  }
};

// Download & Decrypt
exports.downloadFile = async (req, res) => {
  try {
    const file = await FileMetadata.findOne({ encryptedFilename: req.params.encryptedFilename });
    if (!file) return res.status(404).json({ error: '❌ File not found' });

    const filePath = path.join(__dirname, '../uploads', file.encryptedFilename);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: '❌ File missing on server' });

    // Decrypt
    const encryptedData = fs.readFileSync(filePath, 'utf8');
    const decryptedBase64 = decrypt(encryptedData, file.iv);
    const decryptedBuffer = Buffer.from(decryptedBase64, 'base64');

    // Send file
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.send(decryptedBuffer);
  } catch (err) {
    console.error('❌ Download Error:', err);
    res.status(500).json({ error: '❌ Server error during download' });
  }
};
