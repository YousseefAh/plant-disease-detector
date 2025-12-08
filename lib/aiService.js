import OpenAI from 'openai';
import { DISEASE_CLASSES_LIST, CROP_TYPES } from './plantDiseases';

// Initialize OpenRouter client
const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',
  apiKey: process.env.OPENROUTER_API_KEY,
  defaultHeaders: {
    'HTTP-Referer': 'https://plant-disease-detector.vercel.app',
    'X-Title': 'Plant Disease Detector',
  },
});

const VISION_MODEL = 'openai/gpt-4o-mini';

/**
 * Generate the plant disease detection prompt
 */
function generatePrompt(userNotes = '') {
  return `You are an expert plant pathologist AI trained on the PlantVillage dataset. Your task is to analyze plant leaf images and detect diseases with high accuracy.

## DATASET CONTEXT
You are trained to recognize 38 disease classes across 14 crop types from the PlantVillage dataset:

${DISEASE_CLASSES_LIST}

## SUPPORTED CROPS
${CROP_TYPES.join(', ')}

## USER PROVIDED CONTEXT
${userNotes ? `User Notes: ${userNotes}` : 'No additional context provided.'}

## ANALYSIS INSTRUCTIONS

1. **Identify the Crop**: First determine which crop/plant type is shown in the image.

2. **Detect Disease**: Analyze visual symptoms to identify the specific disease (or confirm healthy status):
   - Look for spots, lesions, discoloration, wilting, mold, rust, etc.
   - Match symptoms to known disease patterns from the PlantVillage dataset
   - If the plant appears healthy with no disease symptoms, classify as "Healthy"

3. **Assess Severity**: Based on visible symptoms, estimate the severity:
   - **none**: Plant appears completely healthy
   - **mild**: Less than 30% of visible leaf area affected, early stage infection
   - **moderate**: 30-60% affected, disease has spread but plant is salvageable
   - **severe**: Over 60% affected, critical stage requiring immediate action

4. **Provide Treatment**: Give practical, actionable treatment recommendations.

## REQUIRED OUTPUT FORMAT (STRICT JSON)

You MUST respond with ONLY a valid JSON object, no markdown, no explanation, just JSON:

{
  "cropType": "The identified crop (e.g., Tomato, Apple, Potato)",
  "disease": "The disease name or 'Healthy' if no disease",
  "diseaseClass": "The exact PlantVillage class name (e.g., Tomato___Late_blight)",
  "scientificName": "Scientific name of pathogen if applicable, or null",
  "isHealthy": boolean,
  "confidence": integer_0_to_100,
  "severity": "none|mild|moderate|severe",
  "severityPercentage": integer_0_to_100,
  "symptoms": ["list", "of", "observed", "symptoms"],
  "affectedAreas": "Description of which parts of the leaf/plant are affected",
  "treatment": {
    "immediate": ["List of immediate actions to take"],
    "preventive": ["List of preventive measures for the future"],
    "products": [
      {
        "name": "Product name",
        "type": "fungicide|bactericide|insecticide|organic",
        "application": "How to apply"
      }
    ]
  },
  "additionalNotes": "Any other relevant observations or advice"
}

IMPORTANT:
- Respond with ONLY the JSON object, no other text
- Be accurate and specific in disease identification
- If unsure between diseases, choose the most likely and explain in additionalNotes
- If the image is not a plant leaf or is unrecognizable, set confidence to 0 and explain in additionalNotes
- Always provide practical, helpful treatment advice`;
}

/**
 * Analyze plant image using OpenRouter GPT-4o-mini Vision
 */
export async function analyzePlantImage(imageBase64, mimeType = 'image/jpeg', userNotes = '') {
  const startTime = Date.now();
  
  try {
    const prompt = generatePrompt(userNotes);
    
    const response = await client.chat.completions.create({
      model: VISION_MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'text', text: prompt },
            {
              type: 'image_url',
              image_url: {
                url: `data:${mimeType};base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_tokens: 2000,
      temperature: 0.3, // Lower temperature for more consistent results
    });

    const content = response.choices[0]?.message?.content || '';
    
    // Parse the JSON response
    let analysisResult;
    try {
      // Try to extract JSON from the response (in case there's extra text)
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        analysisResult = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('No JSON found in response');
      }
    } catch (parseError) {
      console.error('Failed to parse AI response:', content);
      throw new Error('Failed to parse AI analysis response');
    }

    const analysisTime = Date.now() - startTime;

    return {
      success: true,
      data: {
        ...analysisResult,
        analysisTime,
        modelUsed: VISION_MODEL,
      },
    };
  } catch (error) {
    console.error('Plant analysis error:', error);
    return {
      success: false,
      error: error.message || 'Failed to analyze plant image',
    };
  }
}
