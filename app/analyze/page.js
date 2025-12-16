'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useDropzone } from 'react-dropzone';
import { processImageForAnalysis, uploadToCloudinary, isValidImageFile, getFileSizeMB } from '@/lib/imageUtils';

export default function AnalyzePage() {
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [userNotes, setUserNotes] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('immediate');

  // Handle file drop
  const onDrop = useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file) {
      if (!isValidImageFile(file)) {
        setError('Please upload a valid image file (JPEG, PNG, or WebP)');
        return;
      }
      if (getFileSizeMB(file) > 10) {
        setError('Image size must be less than 10MB');
        return;
      }
      
      setError(null);
      setResult(null);
      setSelectedImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    maxFiles: 1
  });

  // Remove selected image
  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setResult(null);
    setError(null);
  };

  // Analyze the image
  const analyzeImage = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      // Process image for analysis
      const { base64, mimeType } = await processImageForAnalysis(selectedImage);
      
      // Upload to Cloudinary (optional, for storage)
      const cloudinaryResult = await uploadToCloudinary(base64, mimeType);

      // Send to analysis API
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          imageUrl: cloudinaryResult.url,
          imagePublicId: cloudinaryResult.publicId,
          userNotes,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Analysis failed');
      }

      setResult(data.data);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err.message || 'Failed to analyze image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Get severity badge class
  const getSeverityClass = (severity) => {
    const classes = {
      none: 'status-healthy',
      mild: 'status-mild',
      moderate: 'status-moderate',
      severe: 'status-severe',
    };
    return classes[severity] || 'status-healthy';
  };

  // Get severity emoji
  const getSeverityEmoji = (severity) => {
    const emojis = {
      none: '✅',
      mild: '⚠️',
      moderate: '🟠',
      severe: '🔴',
    };
    return emojis[severity] || '✅';
  };

  return (
    <div className="analysis-page">
      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="nav-brand">
          🌿 Plant Disease Detector
        </Link>
        <div className="nav-links">
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/analyze" className="nav-link active">Analyze</Link>
          <Link href="/history" className="nav-link">History</Link>
        </div>
      </nav>

      {/* Page Header */}
      <header className="page-header">
        <h1 className="page-title">🔬 Analyze Your Plant</h1>
        <p className="page-subtitle">Upload a leaf image for disease detection</p>
      </header>

      {/* Main Content */}
      <div className="analysis-container">
        {/* Upload Section */}
        <div className="upload-section">
          <h2 className="section-title">📤 Upload Image</h2>
          
          {/* Dropzone */}
          {!imagePreview ? (
            <div 
              {...getRootProps()} 
              className={`dropzone ${isDragActive ? 'active' : ''}`}
            >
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

          {/* Notes Input */}
          <div className="notes-section">
            <label className="notes-label">
              📝 Additional Notes (Optional)
            </label>
            <textarea
              className="notes-input"
              placeholder="Any additional context about the plant, symptoms you've noticed, location, etc."
              value={userNotes}
              onChange={(e) => setUserNotes(e.target.value)}
            />
          </div>

          {/* Error Message */}
          {error && (
            <div style={{ 
              color: '#dc2626', 
              background: '#fee2e2', 
              padding: '1rem', 
              borderRadius: '0.5rem',
              marginTop: '1rem'
            }}>
              ⚠️ {error}
            </div>
          )}

          {/* Analyze Button */}
          <button
            className="btn btn-primary analyze-btn"
            onClick={analyzeImage}
            disabled={!selectedImage || isAnalyzing}
          >
            {isAnalyzing ? '🔄 Analyzing...' : '🔍 Analyze Plant'}
          </button>
        </div>

        {/* Results Section */}
        <div className="results-section">
          <h2 className="section-title">📊 Analysis Results</h2>
          
          {/* Loading State */}
          {isAnalyzing && (
            <div className="loading">
              <div className="spinner"></div>
              <p className="loading-text">Analyzing your plant image...</p>
              <p style={{ fontSize: '0.875rem', color: '#9ca3af', marginTop: '0.5rem' }}>
                This may take a few seconds
              </p>
            </div>
          )}

          {/* Placeholder */}
          {!isAnalyzing && !result && (
            <div className="results-placeholder">
              <div className="results-placeholder-icon">🌱</div>
              <p>Upload an image and click Analyze to see results</p>
            </div>
          )}

          {/* Results */}
          {result && !isAnalyzing && (
            <div className="result-card">
              {/* Header */}
              <div className="result-header">
                <div className="result-icon">
                  {result.isHealthy ? '🌿' : '🍂'}
                </div>
                <div className="result-title">
                  <div className="disease-name">{result.disease}</div>
                  <div className="crop-name">{result.cropType}</div>
                </div>
                <span className={`status-badge ${getSeverityClass(result.severity)}`}>
                  {getSeverityEmoji(result.severity)} {result.severity?.toUpperCase()}
                </span>
              </div>

              {/* Confidence */}
              <div className="confidence-section">
                <div className="confidence-label">
                  <span>Confidence</span>
                  <span>{result.confidence}%</span>
                </div>
                <div className="confidence-bar">
                  <div 
                    className="confidence-fill" 
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
              </div>

              {/* Severity */}
              {!result.isHealthy && (
                <div className="confidence-section">
                  <div className="confidence-label">
                    <span>Infection Level</span>
                    <span>{result.severityPercentage}%</span>
                  </div>
                  <div className="confidence-bar">
                    <div 
                      className="confidence-fill" 
                      style={{ 
                        width: `${result.severityPercentage}%`,
                        background: result.severity === 'severe' ? '#ef4444' : 
                                   result.severity === 'moderate' ? '#f59e0b' : '#22c55e'
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Symptoms */}
              {result.symptoms && result.symptoms.length > 0 && (
                <div className="symptoms-section">
                  <h4 style={{ marginBottom: '0.5rem', color: '#374151' }}>🔍 Observed Symptoms</h4>
                  <ul className="symptoms-list">
                    {result.symptoms.map((symptom, index) => (
                      <li key={index}>{symptom}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Affected Areas */}
              {result.affectedAreas && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <h4 style={{ marginBottom: '0.5rem', color: '#374151' }}>📍 Affected Areas</h4>
                  <p style={{ color: '#6b7280' }}>{result.affectedAreas}</p>
                </div>
              )}

              {/* Treatment */}
              {result.treatment && !result.isHealthy && (
                <div className="treatment-section">
                  <h4 style={{ marginBottom: '1rem', color: '#374151' }}>💊 Treatment Recommendations</h4>
                  
                  <div className="treatment-tabs">
                    <button 
                      className={`treatment-tab ${activeTab === 'immediate' ? 'active' : ''}`}
                      onClick={() => setActiveTab('immediate')}
                    >
                      Immediate
                    </button>
                    <button 
                      className={`treatment-tab ${activeTab === 'preventive' ? 'active' : ''}`}
                      onClick={() => setActiveTab('preventive')}
                    >
                      Preventive
                    </button>
                    <button 
                      className={`treatment-tab ${activeTab === 'products' ? 'active' : ''}`}
                      onClick={() => setActiveTab('products')}
                    >
                      Products
                    </button>
                  </div>

                  <div className="treatment-content">
                    {activeTab === 'immediate' && result.treatment.immediate && (
                      <ul className="symptoms-list">
                        {result.treatment.immediate.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    )}
                    {activeTab === 'preventive' && result.treatment.preventive && (
                      <ul className="symptoms-list">
                        {result.treatment.preventive.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    )}
                    {activeTab === 'products' && result.treatment.products && (
                      <div>
                        {result.treatment.products.map((product, i) => (
                          <div key={i} style={{ 
                            padding: '0.75rem',
                            background: 'white',
                            borderRadius: '0.5rem',
                            marginBottom: '0.5rem'
                          }}>
                            <strong style={{ color: '#16a34a' }}>{product.name}</strong>
                            <span style={{ 
                              background: '#dcfce7', 
                              padding: '0.25rem 0.5rem',
                              borderRadius: '0.25rem',
                              fontSize: '0.75rem',
                              marginLeft: '0.5rem'
                            }}>
                              {product.type}
                            </span>
                            <p style={{ fontSize: '0.875rem', color: '#6b7280', marginTop: '0.25rem' }}>
                              {product.application}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Additional Notes */}
              {result.additionalNotes && (
                <div style={{ 
                  marginTop: '1.5rem',
                  padding: '1rem',
                  background: '#f0fdf4',
                  borderRadius: '0.5rem',
                  borderLeft: '4px solid #22c55e'
                }}>
                  <h4 style={{ marginBottom: '0.5rem', color: '#16a34a' }}>💡 Additional Notes</h4>
                  <p style={{ color: '#374151' }}>{result.additionalNotes}</p>
                </div>
              )}

              {/* Analysis Time */}
              <div style={{ 
                marginTop: '1.5rem',
                fontSize: '0.875rem',
                color: '#9ca3af',
                textAlign: 'center'
              }}>
                ⏱️ Analysis completed in {(result.analysisTime / 1000).toFixed(1)}s
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
