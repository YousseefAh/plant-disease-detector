import Link from 'next/link';

export default function Home() {
  return (
    <div className="landing-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <div className="hero-icon">🌿</div>
          <h1 className="hero-title">Plant Disease Detection</h1>
          <p className="hero-subtitle">
            Advanced plant health analysis. Upload a leaf image and get instant disease 
            identification, severity assessment, and treatment recommendations.
          </p>
          
          {/* Stats */}
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">38</span>
              <span className="stat-label">Disease Classes</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">14</span>
              <span className="stat-label">Crop Types</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">92.8%</span>
              <span className="stat-label">Accuracy</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="cta-buttons">
            <Link href="/analyze" className="btn btn-primary">
              🔍 Analyze Plant
            </Link>
            <Link href="/history" className="btn btn-secondary">
              📋 View History
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📸</div>
            <h3 className="feature-title">Easy Upload</h3>
            <p className="feature-desc">
              Simply upload or drag & drop a photo of your plant leaf for instant analysis.
            </p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">🔬</div>
            <h3 className="feature-title">Smart Analysis</h3>
            <p className="feature-desc">
              Advanced vision analysis trained on the PlantVillage dataset for accurate detection.
            </p>
          </div>
          
          <div className="feature-card">
            <div className="feature-icon">💊</div>
            <h3 className="feature-title">Treatment Advice</h3>
            <p className="feature-desc">
              Get practical treatment recommendations and preventive measures for each disease.
            </p>
          </div>
        </div>
      </section>

      {/* Supported Crops */}
      <section className="features" style={{ background: '#f0fdf4' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '2rem', color: '#16a34a' }}>
            Supported Crops
          </h2>
          <div style={{ 
            display: 'flex', 
            flexWrap: 'wrap', 
            justifyContent: 'center', 
            gap: '0.75rem',
            maxWidth: '800px',
            margin: '0 auto'
          }}>
            {['🍎 Apple', '🫐 Blueberry', '🍒 Cherry', '🌽 Corn', '🍇 Grape', 
              '🍊 Orange', '🍑 Peach', '🫑 Pepper', '🥔 Potato', '🫐 Raspberry',
              '🌱 Soybean', '🎃 Squash', '🍓 Strawberry', '🍅 Tomato'].map((crop) => (
              <span 
                key={crop}
                style={{
                  background: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '2rem',
                  fontSize: '0.95rem',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}
              >
                {crop}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Alternative Analysis */}
      <section className="features" style={{ background: '#ecfdf5', padding: '3rem 1rem' }}>
        <div style={{ textAlign: 'center', maxWidth: '600px', margin: '0 auto' }}>
          <h2 style={{ color: '#16a34a', marginBottom: '1rem' }}>Try Local Analysis</h2>
          <p style={{ color: '#4b5563', marginBottom: '1.5rem' }}>
            Use our local machine learning model for faster, offline plant disease detection.
          </p>
          <Link href="/analyze-vn" className="btn btn-primary">
            🔬 Local Analysis
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <p>
          Powered by PlantVillage Dataset • Built with Next.js
        </p>
      </footer>
    </div>
  );
}
