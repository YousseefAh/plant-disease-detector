'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useDropzone } from 'react-dropzone';

export default function AnalyzeVNPage() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        setError('Please upload a valid image file (JPEG, PNG, or WebP)');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('Image size must be less than 10MB');
        return;
      }
      
      setError(null);
      setResult(null);
      setSelectedImage(file);
      
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpeg', '.jpg', '.png', '.webp'] },
    maxFiles: 1
  });

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedImage);

      // Try to connect directly to local backend
      const response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Backend error');
      }

      const result = await response.json();
      
      // Format the response to match expected format
      setResult({
        disease: result.disease || 'Unknown',
        severity: result.severity || 'unknown',
        severity_ratio: result.severity_ratio || 0,
        symptoms: result.symptoms || [],
        affected_areas: result.affected_areas || [],
        treatment: result.treatment || [],
        confidence: result.confidence || 0,
        notes: result.notes || '',
        time: result.time || '-',
      });
    } catch (err) {
      let errorMsg = 'Backend service not running';
      
      if (err instanceof TypeError) {
        errorMsg = 'Backend service not found. Make sure the local server is running on http://localhost:8000';
      } else if (err.message) {
        errorMsg = err.message;
      }
      
      setError(errorMsg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="analyze-page">
      <nav className="navbar">
        <Link href="/" className="nav-logo">🌿 Plant Disease Detector</Link>
        <div className="nav-links">
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/analyze" className="nav-link">Analyze</Link>
          <Link href="/history" className="nav-link">History</Link>
        </div>
      </nav>

      <header className="page-header">
        <h1 className="page-title">🔬 Analyze Your Plant</h1>
        <p className="page-subtitle">Upload a leaf image for disease detection</p>
      </header>

      <div className="analysis-container">
        <div className="upload-section">
          <h2 className="section-title">📤 Upload Image</h2>
          
          {!imagePreview ? (
            <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
              <input {...getInputProps()} />
              <div className="dropzone-icon">📷</div>
              <p className="dropzone-text">
                {isDragActive ? 'Drop the image here...' : 'Drag & drop a leaf image, or click to select'}
              </p>
              <p className="dropzone-hint">Supports JPEG, PNG, WebP (max 10MB)</p>
            </div>
          ) : (
            <div className="image-preview">
              <img src={imagePreview} alt="Selected plant" className="preview-img" />
              <button onClick={removeImage} className="remove-image">×</button>
            </div>
          )}

          <button
            className={`analyze-btn ${selectedImage ? 'ready' : ''}`}
            onClick={analyzeImage}
            disabled={!selectedImage || isAnalyzing}
          >
            {isAnalyzing ? (
              <>
                <span className="spinner"></span>
                Analyzing...
              </>
            ) : (
              '🔍 Analyze Plant'
            )}
          </button>

          {error && (
            <div className="error-message">
              <span>⚠️</span> {error}
            </div>
          )}
        </div>

        <div className="results-section">
          <h2 className="section-title">📊 Analysis Results</h2>
          
          {!result ? (
            <div className="no-results">
              <div className="no-results-icon">🌱</div>
              <p>Upload an image and click analyze to see results</p>
            </div>
          ) : (
            <div className="results-content">
              <div className="result-header">
                <div className="disease-info">
                  <h3 className="disease-name">{result.disease}</h3>
                  <span className={`severity-badge ${result.severity}`}>
                    {result.severity?.toUpperCase()}
                  </span>
                </div>
              </div>

              <div className="result-stats">
                <div className="stat-card">
                  <div className="stat-label">Confidence</div>
                  <div className="stat-value">{Math.round((result.confidence || 0) * 100)}%</div>
                  <div className="stat-bar">
                    <div className="stat-fill" style={{ width: `${(result.confidence || 0) * 100}%` }}></div>
                  </div>
                </div>
                
                <div className="stat-card">
                  <div className="stat-label">Infection Level</div>
                  <div className="stat-value">{Math.round((result.severity_ratio || 0) * 100)}%</div>
                  <div className="stat-bar severity">
                    <div className="stat-fill" style={{ width: `${(result.severity_ratio || 0) * 100}%` }}></div>
                  </div>
                </div>
              </div>

              {result.symptoms && result.symptoms.length > 0 && (
                <div className="result-section">
                  <h4>🔍 Observed Symptoms</h4>
                  <ul className="symptoms-list">
                    {result.symptoms.map((symptom, i) => (
                      <li key={i}>{symptom}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.affected_areas && result.affected_areas.length > 0 && (
                <div className="result-section">
                  <h4>📍 Affected Areas</h4>
                  <ul className="areas-list">
                    {result.affected_areas.map((area, i) => (
                      <li key={i}>{area}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.treatment && (
                <div className="result-section">
                  <h4>💊 Treatment Recommendations</h4>
                  <ul className="treatment-list">
                    {Array.isArray(result.treatment) ? (
                      result.treatment.map((t, i) => <li key={i}>{t}</li>)
                    ) : (
                      <li>{result.treatment}</li>
                    )}
                  </ul>
                </div>
              )}

              {result.notes && (
                <div className="result-section">
                  <h4>💡 Additional Notes</h4>
                  <p className="notes-text">{result.notes}</p>
                </div>
              )}

              <div className="analysis-time">
                ⏱️ Analysis completed in {result.time || '-'}s
              </div>
            </div>
          )}
        </div>
      </div>

      <footer className="footer">
        <p>Powered by PlantVillage Dataset • Built with Next.js</p>
      </footer>
    </div>
  );
}
