import mongoose from 'mongoose';

// Force delete existing model to avoid cache issues in development
if (mongoose.models.PlantAnalysis) {
  delete mongoose.models.PlantAnalysis;
}

const PlantAnalysisSchema = new mongoose.Schema({
  // Image information
  imageUrl: {
    type: String,
    default: '',
  },
  imagePublicId: {
    type: String,
    default: '',
  },
  
  // User provided context
  userNotes: {
    type: String,
    default: '',
  },
  
  // AI Analysis Results
  cropType: {
    type: String,
    default: 'Unknown',
  },
  disease: {
    type: String,
    default: 'Unknown',
  },
  isHealthy: {
    type: Boolean,
    default: false,
  },
  confidence: {
    type: Number,
    default: 0,
  },
  
  // Severity Assessment
  severity: {
    type: String,
    default: 'none',
  },
  severityPercentage: {
    type: Number,
    default: 0,
  },
  
  // All complex/nested data uses Mixed type for flexibility with AI responses
  symptoms: {
    type: mongoose.Schema.Types.Mixed,
    default: [],
  },
  affectedAreas: {
    type: String,
    default: '',
  },
  
  // Treatment - Using Mixed for complete flexibility
  treatment: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  
  // Additional Info
  additionalNotes: {
    type: String,
    default: '',
  },
  
  // Raw AI Response for debugging
  rawResponse: {
    type: mongoose.Schema.Types.Mixed,
  },
  
  // Metadata
  analysisTime: {
    type: Number,
    default: 0,
  },
  modelUsed: {
    type: String,
    default: 'openai/gpt-4o-mini',
  },
  
}, {
  timestamps: true,
  strict: false, // Allow fields not in schema
});

// Index for efficient queries
PlantAnalysisSchema.index({ createdAt: -1 });
PlantAnalysisSchema.index({ cropType: 1 });
PlantAnalysisSchema.index({ disease: 1 });

const PlantAnalysis = mongoose.model('PlantAnalysis', PlantAnalysisSchema);
export default PlantAnalysis;
