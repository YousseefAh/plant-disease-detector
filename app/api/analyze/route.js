import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import PlantAnalysis from '@/models/PlantAnalysis';
import { analyzePlantImage } from '@/lib/aiService';

export const maxDuration = 60; // Allow up to 60 seconds for AI analysis
export const dynamic = 'force-dynamic';

/**
 * Sanitize treatment data to ensure proper format
 */
function sanitizeTreatment(treatment) {
  if (!treatment || typeof treatment !== 'object') {
    return { immediate: [], preventive: [], products: [] };
  }

  const sanitized = {
    immediate: [],
    preventive: [],
    products: [],
  };

  // Handle immediate actions
  if (Array.isArray(treatment.immediate)) {
    sanitized.immediate = treatment.immediate.map(item => 
      typeof item === 'string' ? item : String(item)
    ).filter(Boolean);
  }

  // Handle preventive measures
  if (Array.isArray(treatment.preventive)) {
    sanitized.preventive = treatment.preventive.map(item => 
      typeof item === 'string' ? item : String(item)
    ).filter(Boolean);
  }

  // Handle products - ensure each product is an object with required fields
  if (Array.isArray(treatment.products)) {
    sanitized.products = treatment.products.map(product => {
      if (typeof product === 'string') {
        return { name: product, type: 'general', application: '' };
      }
      if (typeof product === 'object' && product !== null) {
        return {
          name: String(product.name || 'Unknown'),
          type: String(product.type || 'general'),
          application: String(product.application || ''),
        };
      }
      return null;
    }).filter(Boolean);
  }

  return sanitized;
}

/**
 * Sanitize symptoms array
 */
function sanitizeSymptoms(symptoms) {
  if (!Array.isArray(symptoms)) return [];
  return symptoms.map(s => typeof s === 'string' ? s : String(s)).filter(Boolean);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { imageBase64, mimeType, imageUrl, imagePublicId, userNotes } = body;

    // Validate required fields
    if (!imageBase64) {
      return NextResponse.json(
        { success: false, error: 'Image data is required' },
        { status: 400 }
      );
    }

    // Analyze the image with AI
    const analysisResult = await analyzePlantImage(imageBase64, mimeType || 'image/jpeg', userNotes || '');

    if (!analysisResult.success) {
      return NextResponse.json(
        { success: false, error: analysisResult.error },
        { status: 500 }
      );
    }

    const data = analysisResult.data;

    // Sanitize data before saving
    const sanitizedTreatment = sanitizeTreatment(data.treatment);
    const sanitizedSymptoms = sanitizeSymptoms(data.symptoms);

    // Connect to database
    await dbConnect();

    // Save analysis to database
    const plantAnalysis = new PlantAnalysis({
      imageUrl: imageUrl || '',
      imagePublicId: imagePublicId || '',
      userNotes: userNotes || '',
      cropType: String(data.cropType || 'Unknown'),
      disease: String(data.disease || 'Unknown'),
      isHealthy: Boolean(data.isHealthy),
      confidence: Number(data.confidence) || 0,
      severity: ['none', 'mild', 'moderate', 'severe'].includes(data.severity) ? data.severity : 'none',
      severityPercentage: Number(data.severityPercentage) || 0,
      symptoms: sanitizedSymptoms,
      affectedAreas: String(data.affectedAreas || ''),
      treatment: sanitizedTreatment,
      additionalNotes: String(data.additionalNotes || ''),
      rawResponse: data,
      analysisTime: Number(data.analysisTime) || 0,
      modelUsed: String(data.modelUsed || 'openai/gpt-4o-mini'),
    });

    await plantAnalysis.save();

    return NextResponse.json({
      success: true,
      data: {
        id: plantAnalysis._id.toString(),
        ...analysisResult.data,
        createdAt: plantAnalysis.createdAt,
      },
    });
  } catch (error) {
    console.error('Analysis API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
