import { NextResponse } from 'next/server';

export const maxDuration = 60;

const LOCAL_BACKEND_URL = 'http://localhost:8000';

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

    const backendFormData = new FormData();
    backendFormData.append('file', file);

    const startTime = Date.now();
    
    const response = await fetch(`${LOCAL_BACKEND_URL}/predict`, {
      method: 'POST',
      body: backendFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Local server error: ${errorText}`);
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
    console.error('Local analysis error:', error);
    
    let errorMessage = 'Failed to connect to local server';
    if (error.message.includes('ECONNREFUSED')) {
      errorMessage = 'Local server not running. Start the backend on port 8000.';
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    return NextResponse.json(
      { success: false, error: errorMessage },
      { status: 500 }
    );
  }
}
