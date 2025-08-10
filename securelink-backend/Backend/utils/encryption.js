const crypto = require('crypto');

const ALGO = 'aes-256-cbc';
const SECRET_KEY = crypto.randomBytes(32); // In production, store in .env
// const SECRET_KEY = Buffer.from(process.env.SECRET_KEY, 'hex'); // if env based

function encrypt(text) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(ALGO, SECRET_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'base64');
  encrypted += cipher.final('base64');
  return { encryptedData: encrypted, iv: iv.toString('hex') };
}

function decrypt(encryptedData, iv) {
  const decipher = crypto.createDecipheriv(ALGO, SECRET_KEY, Buffer.from(iv, 'hex'));
  let decrypted = decipher.update(encryptedData, 'base64', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

module.exports = { encrypt, decrypt };
