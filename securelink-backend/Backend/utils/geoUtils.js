// utils/geoUtils.js
const axios = require('axios');
const geoip = require('geoip-lite');

exports.getCountryFromIP = (ip) => {
  const geo = geoip.lookup(ip);
  return geo ? geo.country : 'UNKNOWN';
};

async function getCountryFromIP(ip) {
  try {
    const response = await axios.get(`https://ipapi.co/${ip}/json/`);
    return response.data.country; // 2-letter country code (e.g., "US", "LK")
  } catch (error) {
    console.error('🌍 Geo lookup failed:', error.message);
    return null;
  }
}

module.exports = { getCountryFromIP };
