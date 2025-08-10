const mongoose = require('mongoose');

const fileMetadataSchema = new mongoose.Schema({
  originalName: String,
  encryptedFilename: String,
  size: Number,
  iv: String,
  expiryRule: String,
  allowedEmails: [String],
  allowedCountries: [String],
  deviceId: String,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('FileMetadata', fileMetadataSchema);
