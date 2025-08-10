import React, { useState } from "react";
import axios from "axios";

const UploadPage = () => {
  const [file, setFile] = useState(null);
  const [expiryRule, setExpiryRule] = useState("1-hour");
  const [response, setResponse] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      alert("Please choose a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("expiryRule", expiryRule);

    try {
      const res = await axios.post("http://localhost:3000/api/links/create", formData);
      setResponse(res.data);
    } catch (err) {
      alert("Error uploading file");
      console.error(err);
    }
  };

  return (
    <div className="upload-page">
      <h2>Secure File Upload</h2>
      <form onSubmit={handleSubmit}>
        <input type="file" onChange={(e) => setFile(e.target.files[0])} />
        <select value={expiryRule} onChange={(e) => setExpiryRule(e.target.value)}>
          <option value="1-hour">1 Hour</option>
          <option value="1-day">1 Day</option>
          <option value="1-week">1 Week</option>
        </select>
        <button type="submit">Generate Secure Link</button>
      </form>

      {response && (
        <div className="result">
          <h4>Secure Link Created!</h4>
          <pre>{JSON.stringify(response, null, 2)}</pre>
        </div>
      )}
    </div>
  );
};

export default UploadPage;
