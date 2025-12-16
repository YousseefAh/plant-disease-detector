import { NextResponse } from 'next/server';

export const maxDuration = 60;

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No image provided' },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const buffer = await file.arrayBuffer();
    const blob = new Blob([buffer], { type: file.type });
    
    // Create form data for local backend
    const backendFormData = new FormData();
    backendFormData.append('file', blob, file.name);

    const startTime = Date.now();
    
    // Try to reach localhost:8000
    let response;
    try {
      response = await fetch('http://localhost:8000/predict', {
        method: 'POST',
        body: backendFormData,
      });
    } catch (fetchError) {
      // Network error - backend not accessible
      return NextResponse.json(
        { success: false, error: 'Backend service not accessible. Make sure it\'s running on your device.' },
        { status: 503 }
      );
    }

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Backend error: ${errorText}`);
    }

    const result = await response.json();
    const analysisTime = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      data: {
        disease: result.disease || 'Unknown',
        severity: result.severity || 'unknown',
        severity_ratio: result.severity_ratio || 0,
        symptoms: result.symptoms || [],
        affected_areas: result.affected_areas || [],
        treatment: result.treatment || [],
        confidence: result.confidence || 0,
        notes: result.notes || '',
        time: result.time || (analysisTime / 1000).toFixed(1),
      },
    });
  } catch (error) {
    console.error('Analysis error:', error);
    
    let errorMessage = 'Analysis failed';
    
    if (error.message.includes('not accessible')) {
      errorMessage = 'Backend service not accessible. Make sure it\'s running on your device.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
