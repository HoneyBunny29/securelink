const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const FileMetadata = require('../models/FileMetadata');
const { getCountryFromIP } = require('../utils/geoUtils'); // 🌍 Optional geo-blocking
const { decrypt } = require('../utils/encryption'); // 🔓 Decrypt utility

// Function to check if file link is expired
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

// 📥 Download route - Serves the decrypted file
router.get('/:encryptedName', async (req, res) => {
  try {
    const file = await FileMetadata.findOne({
      encryptedFilename: req.params.encryptedName
    });

    if (!file) {
      return res.status(404).json({ error: '❌ File not found in metadata' });
    }

    // ⏳ Expiry check
    if (isExpired(file)) {
      return res.status(410).json({ error: '⏳ File link has expired' });
    }

    // 🌍 Geo-blocking check (only if allowedCountries is set)
    if (file.allowedCountries && file.allowedCountries.length > 0) {
      const userIP = req.headers['x-forwarded-for'] || req.socket.remoteAddress;
      const countryCode = await getCountryFromIP(userIP);

      if (!file.allowedCountries.includes(countryCode)) {
        return res.status(403).json({
          error: `❌ Access denied from your region: ${countryCode}`
        });
      }
    }

    // 🔒 Device lock check (only if deviceId is set)
    const clientDeviceId = req.headers['x-device-id'];
    if (file.deviceId && clientDeviceId && file.deviceId !== clientDeviceId) {
      return res.status(403).json({ error: '❌ Access denied: device mismatch' });
    }

    // ✅ Locate actual encrypted file
    const filePath = path.join(__dirname, '../uploads', file.encryptedFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: '❌ Actual file not found on server' });
    }

    // 🔓 Decrypt file content
    const encryptedBuffer = fs.readFileSync(filePath);
    const decryptedBuffer = decrypt(encryptedBuffer, file.iv);

    // 📤 Send decrypted file
    res.setHeader('Content-Disposition', `attachment; filename="${file.originalName}"`);
    res.send(decryptedBuffer);

  } catch (error) {
    console.error('Download Error:', error);
    res.status(500).json({ error: '❌ Server error while downloading file' });
  }
});

module.exports = router;
