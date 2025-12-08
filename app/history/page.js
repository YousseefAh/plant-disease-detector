'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { CROP_TYPES } from '@/lib/plantDiseases';

export default function HistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cropFilter, setCropFilter] = useState('all');
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Fetch history
  const fetchHistory = async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '12',
      });
      
      if (cropFilter !== 'all') {
        params.append('cropType', cropFilter);
      }

      const response = await fetch(`/api/history?${params}`);
      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to fetch history');
      }

      setAnalyses(data.data.analyses);
      setPagination(data.data.pagination);
    } catch (err) {
      console.error('Fetch history error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory(1);
  }, [cropFilter]);

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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

  return (
    <div className="history-page">
      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="nav-brand">
          🌿 Plant Disease Detector
        </Link>
        <div className="nav-links">
          <Link href="/" className="nav-link">Home</Link>
          <Link href="/analyze" className="nav-link">Analyze</Link>
          <Link href="/history" className="nav-link active">History</Link>
        </div>
      </nav>

      {/* Page Header */}
      <header className="page-header">
        <h1 className="page-title">📋 Analysis History</h1>
        <p className="page-subtitle">View your past plant disease analyses</p>
      </header>

      {/* Filters */}
      <div className="filter-section">
        <select 
          className="filter-select"
          value={cropFilter}
          onChange={(e) => setCropFilter(e.target.value)}
        >
          <option value="all">All Crops</option>
          {CROP_TYPES.map((crop) => (
            <option key={crop} value={crop}>{crop}</option>
          ))}
        </select>
        
        <span style={{ color: '#6b7280', alignSelf: 'center' }}>
          {pagination.total} analyses found
        </span>
      </div>

      {/* Loading */}
      {loading && (
        <div className="loading" style={{ padding: '4rem' }}>
          <div className="spinner"></div>
          <p className="loading-text">Loading history...</p>
        </div>
      )}

      {/* Error */}
      {error && !loading && (
        <div style={{ 
          textAlign: 'center', 
          padding: '2rem',
          color: '#dc2626'
        }}>
          ⚠️ {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && analyses.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">🌱</div>
          <p>No analyses found</p>
          <Link href="/analyze" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Analyze Your First Plant
          </Link>
        </div>
      )}

      {/* History Grid */}
      {!loading && analyses.length > 0 && (
        <div className="history-grid">
          {analyses.map((analysis) => (
            <div key={analysis._id} className="history-card">
              {analysis.imageUrl ? (
                <img 
                  src={analysis.imageUrl} 
                  alt={analysis.disease}
                  className="history-image"
                />
              ) : (
                <div 
                  className="history-image" 
                  style={{ 
                    background: '#f3f4f6', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    fontSize: '3rem'
                  }}
                >
                  {analysis.isHealthy ? '🌿' : '🍂'}
                </div>
              )}
              
              <div className="history-content">
                <div className="history-disease">{analysis.disease}</div>
                <div className="history-crop">{analysis.cropType}</div>
                
                <div className="history-meta">
                  <span className={`status-badge ${getSeverityClass(analysis.severity)}`} style={{ fontSize: '0.75rem', padding: '0.25rem 0.5rem' }}>
                    {analysis.severity?.toUpperCase()}
                  </span>
                  <span>{formatDate(analysis.createdAt)}</span>
                </div>
                
                <div style={{ marginTop: '0.5rem', fontSize: '0.875rem', color: '#6b7280' }}>
                  Confidence: {analysis.confidence}%
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!loading && pagination.pages > 1 && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'center', 
          gap: '0.5rem',
          marginTop: '2rem',
          padding: '0 1rem'
        }}>
          <button
            className="btn btn-secondary"
            disabled={pagination.page <= 1}
            onClick={() => fetchHistory(pagination.page - 1)}
            style={{ padding: '0.5rem 1rem' }}
          >
            ← Previous
          </button>
          
          <span style={{ 
            padding: '0.5rem 1rem', 
            background: 'white', 
            borderRadius: '0.5rem',
            alignSelf: 'center'
          }}>
            Page {pagination.page} of {pagination.pages}
          </span>
          
          <button
            className="btn btn-secondary"
            disabled={pagination.page >= pagination.pages}
            onClick={() => fetchHistory(pagination.page + 1)}
            style={{ padding: '0.5rem 1rem' }}
          >
            Next →
          </button>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>
          Powered by PlantVillage Dataset • Built with Next.js & OpenRouter AI
        </p>
      </footer>
    </div>
  );
}
