import React, { useState } from 'react';
import axios from 'axios';
import './ImageUpload.css';

const ImageUpload: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const uploadToCloudinary = async () => {
    if (!selectedFile) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);
    formData.append('upload_preset', 'thuanthanh1');

    try {
      const response = await axios.post(
        'https://api.cloudinary.com/v1_1/dasqncvcr/image/upload',
        formData
      );
      setImageUrl(response.data.secure_url);
      alert('Upload thành công');
    } catch {
      alert('Upload thất bại');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <div className="upload-form">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          id="file-input"
          style={{ display: 'none' }}
        />
        
        <label htmlFor="file-input" className="choose-file-btn">
          Choose file
        </label>
        
        <span className="file-status">
          {selectedFile ? selectedFile.name : 'No file chosen'}
        </span>
        
        <button 
          onClick={uploadToCloudinary}
          disabled={!selectedFile || uploading}
          className="upload-btn"
        >
          {uploading ? 'Uploading...' : 'Upload'}
        </button>
      </div>

      {selectedFile && (
        <img 
          src={URL.createObjectURL(selectedFile)} 
          alt="Preview" 
          className="preview-img"
        />
      )}

      {imageUrl && (
        <div className="result">
          <p>URL: <a href={imageUrl} target="_blank" rel="noopener noreferrer">{imageUrl}</a></p>
        </div>
      )}


    </div>
  );
};

export default ImageUpload;