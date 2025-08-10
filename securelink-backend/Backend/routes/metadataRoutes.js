const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const FileMetadata = require('../models/FileMetadata');
const { getCountryFromIP } = require('../utils/geoUtils'); // Optional geo-blocking

// Function to check expiry
function isExpired(file) {
  const created = new Date(file.createdAt);
  const now = new Date();

  const expiryMap = {
    '1 hour': 1,
    '6 hours': 6,
    '12 hours': 12,
    '24 hours': 24,
    '48 hours': 48
  };

  const hours = expiryMap[file.expiryRule] || 0;
  const expiryTime = new Date(created.getTime() + hours * 60 * 60 * 1000);
  return now > expiryTime;
}

// 📤 Upload metadata route
router.post('/', async (req, res) => {
  try {
    const {
      originalFilename,
      encryptedFilename,
      size = 0,
      iv,
      expiryRule,
      allowedEmails = [],
      allowedCountries = [],
      deviceId = null,
    } = req.body;

    if (!originalFilename || !encryptedFilename || !iv || !expiryRule) {
      return res.status(400).json({ error: '❌ Missing required metadata fields' });
    }

    const metadata = new FileMetadata({
      originalName: originalFilename,
      encryptedFilename,
      size,
      iv,
      expiryRule,
      allowedEmails,
      allowedCountries,
      deviceId
    });

    await metadata.save();

    res.status(201).json({
      message: '✅ Metadata stored successfully',
      data: metadata,
    });
  } catch (error) {
    console.error('Upload Error:', error);
    res.status(500).json({ error: '❌ Failed to save metadata' });
  }
});

// 📥 Download route with geo-fencing & device locking
router.get('/download/:encryptedName', async (req, res) => {
  try {
    const file = await FileMetadata.findOne({
      encryptedFilename: req.params.encryptedName
    });

    if (!file) {
      return res.status(404).json({ error: '❌ File not found' });
    }

    // ⏳ Expiry check
    if (isExpired(file)) {
      return res.status(410).json({ error: '⏳ File link has expired' });
    }

    // 🌍 Geo-blocking check
    if (file.allowedCountries && file.allowedCountries.length > 0) {
      const userIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const countryCode = await getCountryFromIP(userIP);

      if (!file.allowedCountries.includes(countryCode)) {
        return res.status(403).json({
          error: `❌ Access denied from your region: ${countryCode}`
        });
      }
    }

    // 🔒 Device lock check
    const clientDeviceId = req.headers['x-device-id'];
    if (file.deviceId && clientDeviceId && file.deviceId !== clientDeviceId) {
      return res.status(403).json({ error: '❌ Access denied: device mismatch' });
    }

    // ✅ Locate file
    const filePath = path.join(__dirname, '../uploads', file.encryptedFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '❌ Actual file not found on server' });
    }

    // 📤 Serve the file
    res.download(filePath, file.originalName, (err) => {
      if (err) {
        console.error('File download error:', err);
        res.status(500).json({ error: '❌ Error serving file' });
      }
    });

  } catch (error) {
    console.error('Download Error:', error);
    res.status(500).json({ error: '❌ Server error' });
  }
});

module.exports = router;
