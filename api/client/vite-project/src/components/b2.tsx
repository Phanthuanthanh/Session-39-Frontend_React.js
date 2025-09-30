import React, { useState } from 'react';
import axios from 'axios';
import './b2.css';

interface UploadResult {
  file: File;
  url?: string;
  error?: string;
  uploading: boolean;
}

const MultipleUpload: React.FC = () => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadResults, setUploadResults] = useState<UploadResult[]>([]);
  const [uploading, setUploading] = useState(false);

  const handleFilesSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length > 0) {
      setSelectedFiles(files);
      setUploadResults(files.map(file => ({ file, uploading: false })));
    }
  };

  const uploadAllFiles = async () => {
    if (selectedFiles.length === 0) return;

    setUploading(true);
    const results = [...uploadResults];

    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i];
      results[i].uploading = true;
      setUploadResults([...results]);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', 'thuanthanh1');

        const response = await axios.post(
          'https://api.cloudinary.com/v1_1/dasqncvcr/image/upload',
          formData
        );

        results[i].url = response.data.secure_url;
        results[i].uploading = false;
      } catch {
        results[i].error = 'Upload failed';
        results[i].uploading = false;
      }
      
      setUploadResults([...results]);
    }

    setUploading(false);
    alert(`Upload hoàn thành! ${results.filter(r => r.url).length}/${results.length} ảnh thành công`);
  };



  return (
    <div>
      <div className="upload-form">
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={handleFilesSelect}
          id="files-input"
          style={{ display: 'none' }}
        />
        
        <label htmlFor="files-input" className="choose-files-btn">
          Choose files
        </label>
        
        <span className="files-status">
          {selectedFiles.length > 0 ? `${selectedFiles.length} files` : 'No file chosen'}
        </span>
        
        <button 
          onClick={uploadAllFiles}
          disabled={selectedFiles.length === 0 || uploading}
          className="upload-btn"
        >
          Upload
        </button>
      </div>

      {selectedFiles.length > 0 && (
        <div className="files-grid">
          {uploadResults.map((result, index) => (
            <div key={index} className="file-item">
              <img 
                src={URL.createObjectURL(result.file)} 
                alt="Preview"
                className="preview-img"
              />
              <div className="file-info">
                <p className="file-name">{result.file.name}</p>
                {result.url && (
                  <a href={result.url} target="_blank" rel="noopener noreferrer" className="url-link">
                    View Image
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MultipleUpload;