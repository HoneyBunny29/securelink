// src/api/handleMetadataUpload.js
import axios from 'axios';

const handleMetadataUpload = async (metadata) => {
  try {
    const response = await axios.post('http://localhost:3000/api/upload', metadata);
    console.log('✅ Metadata saved:', response.data);
  } catch (error) {
    console.error('❌ Failed to save metadata:', error);
  }
};

export default handleMetadataUpload;
