import React, { useState } from 'react';
import axios from 'axios';
import './b3_b4_b5.css';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  imageUrl: string;
}

interface ValidationErrors {
  name: boolean;
  price: boolean;
  imageFile: boolean;
}

const ProductManager: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: ''
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({
    name: false,
    price: false,
    imageFile: false
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name as keyof ValidationErrors]) {
      setErrors(prev => ({
        ...prev,
        [name]: false
      }));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setErrors(prev => ({ ...prev, imageFile: false }));
    }
  };

  const uploadToCloudinary = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'thuanthanh1');

    const response = await axios.post(
      'https://api.cloudinary.com/v1_1/dasqncvcr/image/upload',
      formData
    );
    
    return response.data.secure_url;
  };

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {
      name: !formData.name.trim(),
      price: !formData.price.trim(),
      imageFile: !selectedFile
    };

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setUploading(true);

    try {
      const imageUrl = await uploadToCloudinary(selectedFile!);
      
      const newProduct: Product = {
        id: Date.now().toString(),
        name: formData.name.trim(),
        price: parseFloat(formData.price),
        description: formData.description.trim(),
        imageUrl
      };

      setProducts(prev => [...prev, newProduct]);
      setFormData({ name: '', price: '', description: '' });
      setSelectedFile(null);
      
      const fileInput = document.getElementById('image-input') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      alert('Thêm sản phẩm thành công!');
    } catch {
      alert('Upload ảnh thất bại! Vui lòng thử lại.');
    } finally {
      setUploading(false);
    }
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <div className="product-manager">
      <div className="form-section">
        <h2>Quản lý sản phẩm</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>* Tên sản phẩm</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="Nhập tên sản phẩm"
              className={errors.name ? 'error' : ''}
            />
            {errors.name && <span className="error-message">'name' is required</span>}
          </div>

          <div className="form-group">
            <label>* Giá</label>
            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              placeholder="Nhập giá sản phẩm"
              className={errors.price ? 'error' : ''}
            />
            {errors.price && <span className="error-message">'price' is required</span>}
          </div>

          <div className="form-group">
            <label>Mô tả</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              placeholder="Nhập mô tả sản phẩm"
              rows={4}
            />
          </div>

          <div className="form-group">
            <label>* Ảnh sản phẩm</label>
            <div className="file-upload-container">
              <input
                type="file"
                id="image-input"
                accept="image/*"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
              />
              <label htmlFor="image-input" className="upload-btn-label">
                <span className="upload-icon">+</span>
                <span>Upload</span>
              </label>
              {selectedFile && (
                <span className="file-name">{selectedFile.name}</span>
              )}
            </div>
            {errors.imageFile && <span className="error-message">Vui lòng chọn ảnh sản phẩm</span>}
            
            {selectedFile && (
              <div className="image-preview">
                <img 
                  src={URL.createObjectURL(selectedFile)} 
                  alt="Preview" 
                  className="preview-image"
                />
              </div>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={uploading}>
            {uploading ? 'Đang thêm...' : 'Thêm sản phẩm'}
          </button>
        </form>
      </div>

      <div className="products-section">
        <h3>Danh sách sản phẩm ({products.length})</h3>
        <div className="products-grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              <img src={product.imageUrl} alt={product.name} className="product-image" />
              <div className="product-info">
                <h4 className="product-name">{product.name}</h4>
                <p className="product-price">{product.price.toLocaleString()} đ</p>
                {product.description && (
                  <p className="product-description">{product.description}</p>
                )}
                <button 
                  onClick={() => deleteProduct(product.id)}
                  className="delete-btn"
                >
                  Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
        
        {products.length === 0 && (
          <p className="no-products">Chưa có sản phẩm nào</p>
        )}
      </div>
    </div>
  );
};

export default ProductManager;