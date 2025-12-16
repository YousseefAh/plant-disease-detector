# Plant Disease Detector - Technical Documentation

**Version:** 1.0  
**Last Updated:** December 2024

---

## Table of Contents

1. [Overview](#overview)
2. [Application Architecture](#architecture)
3. [Image Analysis System](#image-analysis)
4. [Data Flow](#data-flow)
5. [Frontend Components](#frontend-components)
6. [API Endpoints](#api-endpoints)
7. [Database Schema](#database-schema)
8. [Image Processing](#image-processing)
9. [Environment Variables](#environment-variables)
10. [Technical Stack](#technical-stack)
11. [Deployment](#deployment)

---

## Overview {#overview}

**Plant Disease Detector** is a Next.js web application that analyzes plant leaf images to detect diseases. The system uses the PlantVillage dataset classification, which includes 38 disease classes across 14 crop types.

### Key Features

- **Image Analysis** - Upload plant leaf images for disease detection
- **Disease Classification** - Identification based on PlantVillage dataset categories
- **Severity Assessment** - Evaluation of disease progression
- **Treatment Recommendations** - Practical advice for disease management
- **Analysis History** - Track and review past analyses

### Supported Crops

Apple, Blueberry, Cherry, Corn (Maize), Grape, Orange, Peach, Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, Tomato

---

## Application Architecture {#architecture}

### High-Level Architecture

```
┌─────────────────┐
│   Frontend      │  Next.js React Components
│   (Client)      │  - Landing Page
└────────┬────────┘  - Analyze Page
         │           - History Page
         │ HTTP/API
         ▼
┌─────────────────┐
│   Next.js API   │  API Routes
│   Routes        │  - /api/analyze
└────────┬────────┘  - /api/history
         │
         ├──────────► MongoDB (Database)
         │
         ├──────────► Vision Analysis Service
         │
         └──────────► Cloudinary (Image Storage)
```

### Directory Structure

```
plant-disease-detector/
├── app/                    # Next.js App Router
│   ├── page.js            # Landing page
│   ├── analyze/           # Analysis page
│   │   └── page.js
│   ├── history/           # History page
│   │   └── page.js
│   ├── api/               # API endpoints
│   │   ├── analyze/
│   │   │   └── route.js   # POST /api/analyze
│   │   └── history/
│   │       └── route.js   # GET /api/history
│   ├── layout.js          # Root layout
│   └── globals.css        # Global styles
├── lib/                    # Utility libraries
│   ├── aiService.js       # Vision analysis service
│   ├── imageUtils.js      # Image processing utilities
│   ├── mongodb.js         # Database connection
│   └── plantDiseases.js   # Disease classification data
├── models/                 # Database models
│   └── PlantAnalysis.js   # Analysis schema
└── package.json           # Dependencies
```

---

## Image Analysis System {#image-analysis}

### Analysis Flow

```
1. User uploads image
   │
   ▼
2. Image processed → Base64 encoded
   │
   ▼
3. Analysis request with context
   │
   ▼
4. Request sent to vision analysis endpoint
   │
   ▼
5. Image analyzed against PlantVillage classes
   │
   ▼
6. JSON response returned with results
   │
   ▼
7. Response parsed and saved to database
```

### Analysis Request Structure

```javascript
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
            url: `data:${mimeType};base64,${imageBase64}`
          }
        }
      ]
    }
  ],
  max_tokens: 2000,
  temperature: 0.3,
});
```

### Response Format

```json
{
  "cropType": "Tomato",
  "disease": "Late Blight",
  "diseaseClass": "Tomato___Late_blight",
  "scientificName": "Phytophthora infestans",
  "isHealthy": false,
  "confidence": 92,
  "severity": "moderate",
  "severityPercentage": 45,
  "symptoms": ["Brown spots", "Wilting leaves"],
  "affectedAreas": "Lower leaves and stems",
  "treatment": {
    "immediate": ["Remove affected leaves", "Apply fungicide"],
    "preventive": ["Improve air circulation", "Water at base"],
    "products": [
      {
        "name": "Copper Fungicide",
        "type": "fungicide",
        "application": "Spray every 7-10 days"
      }
    ]
  },
  "additionalNotes": "Early treatment recommended"
}
```

---

## Data Flow {#data-flow}

### Complete User Journey

```
┌─────────────────────────────────────────────────────────────┐
│ 1. USER UPLOADS IMAGE                                       │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. FRONTEND: Image Processing                               │
│    - Validate file type & size                              │
│    - Resize to max 1024x1024                                │
│    - Convert to Base64                                      │
│    - Upload to Cloudinary (optional)                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. API REQUEST: POST /api/analyze                          │
│    Body: {                                                  │
│      imageBase64: "...",                                    │
│      mimeType: "image/jpeg",                                │
│      imageUrl: "https://...",                               │
│      imagePublicId: "...",                                  │
│      userNotes: "..."                                       │
│    }                                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. BACKEND: Process Request                                │
│    - Load disease classes list                              │
│    - Include user notes (if any)                            │
│    - Send to vision analysis service                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. ANALYSIS RESPONSE                                        │
│    - Extract JSON from response                             │
│    - Validate structure                                     │
│    - Sanitize data                                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. DATABASE: Save Analysis                                 │
│    - Connect to MongoDB                                     │
│    - Create PlantAnalysis document                          │
│    - Save with all fields                                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. RESPONSE: Return to Frontend                            │
│    - Return analysis data                                   │
│    - Include analysis ID                                    │
│    - Include timestamp                                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 8. FRONTEND: Display Results                                │
│    - Show disease name & crop type                          │
│    - Display confidence & severity                          │
│    - Show symptoms & treatment                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Frontend Components {#frontend-components}

### 1. Landing Page

**File:** `app/page.js`

**Features:**
- Hero section with call-to-action buttons
- Key statistics display (38 diseases, 14 crops)
- Features grid
- Supported crops list
- Responsive design

### 2. Analyze Page

**File:** `app/analyze/page.js`

**Features:**
- Drag & drop image upload
- File validation (type, size)
- Image preview
- Optional user notes input
- Results display with:
  - Disease name and crop type
  - Confidence percentage with visual indicator
  - Severity assessment
  - Symptoms list
  - Treatment recommendations (tabbed interface)

### 3. History Page

**File:** `app/history/page.js`

**Features:**
- Grid layout of analysis cards
- Crop type filter dropdown
- Pagination controls
- Image thumbnails
- Quick view of disease, severity, confidence

---

## API Endpoints {#api-endpoints}

### 1. POST /api/analyze

Analyze a plant image and return disease detection results.

**Request Body:**
```json
{
  "imageBase64": "base64_encoded_image_string",
  "mimeType": "image/jpeg",
  "imageUrl": "https://cloudinary.com/...",
  "imagePublicId": "plant-disease-detector/...",
  "userNotes": "Optional user notes"
}
```

**Success Response:**
```json
{
  "success": true,
  "data": {
    "id": "mongodb_id",
    "cropType": "Tomato",
    "disease": "Late Blight",
    "isHealthy": false,
    "confidence": 92,
    "severity": "moderate",
    "severityPercentage": 45,
    "symptoms": ["..."],
    "affectedAreas": "...",
    "treatment": {
      "immediate": ["..."],
      "preventive": ["..."],
      "products": [...]
    },
    "additionalNotes": "...",
    "analysisTime": 2345,
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message"
}
```

**Status Codes:**
- `200` - Success
- `400` - Bad request (missing image)
- `500` - Server error

### 2. GET /api/history

Retrieve analysis history with pagination and filtering.

**Query Parameters:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page
- `cropType` (optional) - Filter by crop type

**Example Request:**
```
GET /api/history?page=1&limit=12&cropType=Tomato
```

**Response:**
```json
{
  "success": true,
  "data": {
    "analyses": [
      {
        "_id": "mongodb_id",
        "cropType": "Tomato",
        "disease": "Late Blight",
        "isHealthy": false,
        "confidence": 92,
        "severity": "moderate",
        "imageUrl": "https://...",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 12,
      "total": 50,
      "pages": 5
    }
  }
}
```

---

## Database Schema {#database-schema}

### PlantAnalysis Model

**File:** `models/PlantAnalysis.js`

```javascript
{
  // Image Information
  imageUrl: String,           // Cloudinary URL
  imagePublicId: String,      // Cloudinary public ID
  
  // User Context
  userNotes: String,          // Optional user notes
  
  // Analysis Results
  cropType: String,           // e.g., "Tomato"
  disease: String,            // e.g., "Late Blight"
  isHealthy: Boolean,         // true if healthy
  confidence: Number,         // 0-100
  
  // Severity Assessment
  severity: String,           // "none" | "mild" | "moderate" | "severe"
  severityPercentage: Number, // 0-100
  
  // Symptoms & Details
  symptoms: Array,            // ["symptom1", "symptom2"]
  affectedAreas: String,      // Description
  
  // Treatment
  treatment: {
    immediate: Array,         // Immediate actions
    preventive: Array,        // Preventive measures
    products: Array           // Product recommendations
  },
  
  // Additional Info
  additionalNotes: String,
  rawResponse: Object,        // Full response for debugging
  
  // Metadata
  analysisTime: Number,       // Milliseconds
  modelUsed: String,          // Model identifier
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-generated
}
```

### Indexes

```javascript
PlantAnalysisSchema.index({ createdAt: -1 });  // Sort by date
PlantAnalysisSchema.index({ cropType: 1 });    // Filter by crop
PlantAnalysisSchema.index({ disease: 1 });     // Filter by disease
```

### MongoDB Connection

**File:** `lib/mongodb.js`

Connection caching is implemented to prevent multiple connections in serverless environments:

```javascript
let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;
  }
  
  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI, {
      bufferCommands: false,
    });
  }
  
  cached.conn = await cached.promise;
  return cached.conn;
}
```

---

## Image Processing {#image-processing}

### Processing Pipeline

```
Original Image
    │
    ▼
1. File Validation
    ├─► Check file type (JPEG, PNG, WebP)
    └─► Check file size (< 10MB)
    │
    ▼
2. Load into Image Object
    │
    ▼
3. Calculate Dimensions
    ├─► If width > 1024 or height > 1024
    │   └─► Calculate ratio to fit 1024x1024
    └─► Maintain aspect ratio
    │
    ▼
4. Draw on Canvas
    ├─► Create canvas element
    ├─► Set dimensions
    └─► Draw resized image
    │
    ▼
5. Convert to Base64
    ├─► Use canvas.toDataURL()
    ├─► Quality: 0.85 (85%)
    └─► Remove data URL prefix
    │
    ▼
6. Upload to Cloudinary (Optional)
    │
    ▼
7. Send to Analysis API
```

### Utility Functions

**File:** `lib/imageUtils.js`

#### `processImageForAnalysis(file, options)`

Processes an image file for analysis.

```javascript
const { base64, mimeType } = await processImageForAnalysis(file, {
  maxWidth: 1024,
  maxHeight: 1024,
  quality: 0.85
});
```

**Parameters:**
- `file` - File object from input
- `options.maxWidth` - Maximum width (default: 1024)
- `options.maxHeight` - Maximum height (default: 1024)
- `options.quality` - JPEG quality 0-1 (default: 0.85)

**Returns:** `{ base64: string, mimeType: string }`

#### `uploadToCloudinary(base64, mimeType)`

Uploads image to Cloudinary for storage.

```javascript
const { url, publicId } = await uploadToCloudinary(base64, 'image/jpeg');
```

**Returns:** `{ url: string, publicId: string }`

#### `isValidImageFile(file)`

Validates that file is a supported image type.

**Supported Types:** `image/jpeg`, `image/png`, `image/webp`, `image/jpg`

#### `getFileSizeMB(file)`

Gets file size in megabytes.

---

## Environment Variables {#environment-variables}

### Required Variables

Create a `.env.local` file in the project root:

```bash
# MongoDB Connection String
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# Vision Analysis API Key
OPENROUTER_API_KEY=sk-or-v1-your-api-key-here

# Cloudinary Configuration (optional - for image storage)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

### Variable Descriptions

| Variable | Purpose | Required |
|----------|---------|----------|
| `MONGODB_URI` | MongoDB connection string | Yes |
| `OPENROUTER_API_KEY` | API key for vision analysis service | Yes |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name | No |
| `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` | Cloudinary upload preset | No |

---

## Technical Stack {#technical-stack}

### Frontend

- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **React Dropzone** - File upload component
- **CSS Modules** - Styling

### Backend

- **Next.js API Routes** - Serverless API endpoints
- **MongoDB** - Database (via Mongoose)
- **Cloudinary** - Image storage (optional)

### Development Tools

- **Node.js** - Runtime
- **npm** - Package manager
- **ESLint** - Code linting

---

## Deployment {#deployment}

### Vercel Deployment

1. **Connect Repository** - Link GitHub repo to Vercel
2. **Configure Environment Variables** - Add all required variables
3. **Deploy** - Vercel auto-deploys on push to main
4. **Monitor** - Check deployment logs

### Environment Variables in Vercel

1. Go to Project Settings → Environment Variables
2. Add each variable
3. Select environment (Production, Preview, Development)
4. Redeploy after adding variables

---

## Performance Considerations

### Image Optimization

- Resize to 1024x1024 max to reduce processing time
- Quality set to 0.85 for balance between quality and size
- JPEG format for smaller file sizes

### Database Optimization

- Indexes on frequently queried fields
- Connection caching for serverless environment
- Pagination to limit results per page

### API Optimization

- Max duration set to 60 seconds for analysis
- Proper error handling with meaningful messages
- Data sanitization before database storage

---

## Error Handling

### Frontend

```javascript
try {
  const response = await fetch('/api/analyze', {...});
  const data = await response.json();
  
  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Analysis failed');
  }
  
  setResult(data.data);
} catch (err) {
  setError(err.message || 'Failed to analyze image');
}
```

### Backend

```javascript
try {
  // Processing logic
} catch (error) {
  console.error('Analysis API error:', error);
  return NextResponse.json(
    { success: false, error: error.message || 'Internal server error' },
    { status: 500 }
  );
}
```

---

## Additional Resources

- **PlantVillage Dataset:** https://www.kaggle.com/datasets/abdallahalidev/plantvillage-dataset
- **Next.js Docs:** https://nextjs.org/docs
- **MongoDB Atlas:** https://www.mongodb.com/cloud/atlas
- **Cloudinary Docs:** https://cloudinary.com/documentation

---

**Document Version:** 1.0  
**Last Updated:** December 2024
