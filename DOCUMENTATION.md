# 📚 Plant Disease Detector - Complete Documentation
# توثيق كامل لتطبيق كشف أمراض النباتات

**Language / اللغة:** English (Technical Terms) + Egyptian Arabic (Explanations)  
**Last Updated / آخر تحديث:** 2024

---

## 📋 Table of Contents / جدول المحتويات

1. [Overview / نظرة عامة](#overview)
2. [Application Architecture / معمارية التطبيق](#architecture)
3. [How AI Communication Works / كيف يعمل التواصل مع الذكاء الاصطناعي](#ai-communication)
4. [Prompt Engineering / هندسة الـ Prompts](#prompt-engineering)
5. [Data Flow / تدفق البيانات](#data-flow)
6. [Frontend Components / مكونات الواجهة الأمامية](#frontend-components)
7. [API Endpoints / نقاط النهاية للـ API](#api-endpoints)
8. [Database Schema / هيكل قاعدة البيانات](#database-schema)
9. [Image Processing / معالجة الصور](#image-processing)
10. [Environment Variables / المتغيرات البيئية](#environment-variables)
11. [Technical Stack / التقنيات المستخدمة](#technical-stack)

---

## 🎯 Overview / نظرة عامة {#overview}

### English
**Plant Disease Detector** is a Next.js web application that uses AI vision models (GPT-4o-mini via OpenRouter) to analyze plant leaf images and detect diseases. It's trained on the PlantVillage dataset, which contains 38 disease classes across 14 crop types.

### Arabic / العربية
**تطبيق كشف أمراض النباتات** هو تطبيق ويب مبني على Next.js بيستخدم نماذج الذكاء الاصطناعي للرؤية (GPT-4o-mini عن طريق OpenRouter) عشان يحلل صور أوراق النباتات ويكشف الأمراض. التطبيق متدرب على PlantVillage dataset اللي فيه 38 نوع مرض في 14 نوع محصول.

### Key Features / المميزات الرئيسية:
- 🔍 **AI-Powered Analysis** / تحليل بالذكاء الاصطناعي
- 📸 **Image Upload & Processing** / رفع ومعالجة الصور
- 💾 **Analysis History** / تاريخ التحليلات
- 💊 **Treatment Recommendations** / توصيات العلاج
- 📊 **Severity Assessment** / تقييم شدة المرض

---

## 🏗️ Application Architecture / معمارية التطبيق {#architecture}

### High-Level Architecture / المعمارية عالية المستوى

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
         ├──────────► OpenRouter API (AI)
         │
         └──────────► Cloudinary (Image Storage)
```

### Directory Structure / هيكل المجلدات

```
plant-disease-detector/
├── app/                    # Next.js App Router
│   ├── page.js            # Landing page / الصفحة الرئيسية
│   ├── analyze/           # Analysis page / صفحة التحليل
│   │   └── page.js
│   ├── history/           # History page / صفحة التاريخ
│   │   └── page.js
│   ├── api/               # API endpoints / نقاط النهاية
│   │   ├── analyze/
│   │   │   └── route.js   # POST /api/analyze
│   │   └── history/
│   │       └── route.js   # GET /api/history
│   ├── layout.js          # Root layout
│   └── globals.css        # Global styles
├── lib/                    # Utility libraries
│   ├── aiService.js       # AI communication / التواصل مع الذكاء الاصطناعي
│   ├── imageUtils.js      # Image processing / معالجة الصور
│   ├── mongodb.js         # Database connection / اتصال قاعدة البيانات
│   └── plantDiseases.js   # Disease data / بيانات الأمراض
├── models/                 # Database models
│   └── PlantAnalysis.js   # Analysis schema / هيكل التحليل
└── package.json           # Dependencies
```

---

## 🤖 How AI Communication Works / كيف يعمل التواصل مع الذكاء الاصطناعي {#ai-communication}

### Overview / نظرة عامة

The application uses **OpenRouter** as a gateway to access OpenAI's GPT-4o-mini Vision model. OpenRouter provides a unified API for multiple AI models.

التطبيق بيستخدم **OpenRouter** كبوابة للوصول لنموذج GPT-4o-mini Vision بتاع OpenAI. OpenRouter بيدينا API موحد للوصول لعدة نماذج ذكاء اصطناعي.

### Communication Flow / تدفق التواصل

```
1. User uploads image
   المستخدم بيفتح صورة
   │
   ▼
2. Image processed → Base64 encoded
   الصورة تتعالج → تتحول لـ Base64
   │
   ▼
3. Prompt generated with context
   الـ Prompt يتولد مع السياق
   │
   ▼
4. Request sent to OpenRouter API
   الطلب يترسل لـ OpenRouter API
   │
   ├───► POST https://openrouter.ai/api/v1/chat/completions
   │
   ▼
5. OpenRouter forwards to GPT-4o-mini Vision
   OpenRouter بيعيد التوجيه لـ GPT-4o-mini Vision
   │
   ▼
6. AI analyzes image + prompt
   الذكاء الاصطناعي بيفحص الصورة + الـ Prompt
   │
   ▼
7. JSON response returned
   الرد يرجع في صورة JSON
   │
   ▼
8. Response parsed and saved to database
   الرد يتفسر ويحفظ في قاعدة البيانات
```

### Code Implementation / التنفيذ في الكود

**File:** `lib/aiService.js`

```javascript
// Initialize OpenRouter client
const client = new OpenAI({
  baseURL: 'https://openrouter.ai/api/v1',  // OpenRouter endpoint
  apiKey: process.env.OPENROUTER_API_KEY,   // API key from environment
  defaultHeaders: {
    'HTTP-Referer': 'https://plant-disease-detector.vercel.app',
    'X-Title': 'Plant Disease Detector',
  },
});

const VISION_MODEL = 'openai/gpt-4o-mini';  // Model identifier
```

### API Request Structure / هيكل طلب الـ API

When we send a request to OpenRouter, it looks like this:

لما بنبعت طلب لـ OpenRouter، بيكون شكله كده:

```javascript
const response = await client.chat.completions.create({
  model: 'openai/gpt-4o-mini',           // Model name
  messages: [
    {
      role: 'user',
      content: [
        { 
          type: 'text', 
          text: prompt                    // The detailed prompt
        },
        {
          type: 'image_url',
          image_url: {
            url: `data:${mimeType};base64,${imageBase64}`  // Base64 image
          }
        }
      ]
    }
  ],
  max_tokens: 2000,                       // Maximum response length
  temperature: 0.3,                       // Lower = more consistent
});
```

### Response Format / شكل الرد

The AI returns a JSON object with this structure:

الذكاء الاصطناعي بيرجع JSON object بالشكل ده:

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

## 📝 Prompt Engineering / هندسة الـ Prompts {#prompt-engineering}

### Prompt Structure / هيكل الـ Prompt

The prompt is carefully engineered to get accurate results. Here's how it's structured:

الـ Prompt مصمم بعناية عشان نحصل على نتائج دقيقة. ده هيكله:

#### 1. Role Definition / تعريف الدور

```
You are an expert plant pathologist AI trained on the PlantVillage dataset.
```

**Arabic:** إنت AI خبير في أمراض النباتات متدرب على PlantVillage dataset.

#### 2. Dataset Context / سياق البيانات

The prompt includes the complete list of 38 disease classes:

الـ Prompt بيشمل القائمة الكاملة لـ 38 نوع مرض:

```
## DATASET CONTEXT
You are trained to recognize 38 disease classes across 14 crop types:

- Apple___Apple_scab
- Apple___Black_rot
- Apple___Cedar_apple_rust
- Apple___healthy
- ... (all 38 classes)
```

**Arabic:** ده بيساعد الـ AI يعرف إيه الأمراض المتوقعة ويربط الأعراض بيها.

#### 3. Supported Crops / المحاصيل المدعومة

```
## SUPPORTED CROPS
Apple, Blueberry, Cherry, Corn (Maize), Grape, Orange, Peach, 
Pepper, Potato, Raspberry, Soybean, Squash, Strawberry, Tomato
```

#### 4. User Context / سياق المستخدم

If the user provides additional notes, they're included:

لو المستخدم كتب ملاحظات إضافية، هتتضاف:

```
## USER PROVIDED CONTEXT
User Notes: [user's notes here]
```

#### 5. Analysis Instructions / تعليمات التحليل

The prompt gives step-by-step instructions:

الـ Prompt بيدي تعليمات خطوة بخطوة:

```
## ANALYSIS INSTRUCTIONS

1. **Identify the Crop**: First determine which crop/plant type is shown.

2. **Detect Disease**: Analyze visual symptoms to identify the specific disease:
   - Look for spots, lesions, discoloration, wilting, mold, rust, etc.
   - Match symptoms to known disease patterns from PlantVillage dataset
   - If healthy, classify as "Healthy"

3. **Assess Severity**: Estimate severity:
   - none: Completely healthy
   - mild: <30% affected
   - moderate: 30-60% affected
   - severe: >60% affected

4. **Provide Treatment**: Give practical, actionable recommendations.
```

#### 6. Output Format / شكل المخرجات

The prompt specifies a strict JSON format:

الـ Prompt بيحدد شكل JSON محدد:

```
## REQUIRED OUTPUT FORMAT (STRICT JSON)

{
  "cropType": "...",
  "disease": "...",
  "diseaseClass": "...",
  "scientificName": "...",
  "isHealthy": boolean,
  "confidence": integer_0_to_100,
  "severity": "none|mild|moderate|severe",
  "severityPercentage": integer_0_to_100,
  "symptoms": ["..."],
  "affectedAreas": "...",
  "treatment": {
    "immediate": ["..."],
    "preventive": ["..."],
    "products": [...]
  },
  "additionalNotes": "..."
}
```

### Prompt Generation Function / دالة توليد الـ Prompt

**File:** `lib/aiService.js`

```javascript
function generatePrompt(userNotes = '') {
  return `You are an expert plant pathologist AI...
  
  ## DATASET CONTEXT
  ${DISEASE_CLASSES_LIST}
  
  ## SUPPORTED CROPS
  ${CROP_TYPES.join(', ')}
  
  ## USER PROVIDED CONTEXT
  ${userNotes ? `User Notes: ${userNotes}` : 'No additional context provided.'}
  
  ## ANALYSIS INSTRUCTIONS
  ...
  
  ## REQUIRED OUTPUT FORMAT
  ...
  `;
}
```

### Why This Prompt Works / ليه الـ Prompt ده شغال كويس

1. **Clear Role Definition** / تعريف واضح للدور
   - The AI knows it's a plant pathologist expert
   - الذكاء الاصطناعي عارف إنه خبير في أمراض النباتات

2. **Structured Context** / سياق منظم
   - Complete disease list helps with classification
   - القائمة الكاملة للأمراض بتساعد في التصنيف

3. **Step-by-Step Instructions** / تعليمات خطوة بخطوة
   - Guides the AI through the analysis process
   - بيدل الـ AI في عملية التحليل

4. **Strict Output Format** / شكل محدد للمخرجات
   - Ensures consistent, parseable responses
   - بيضمن ردود متسقة وقابلة للتحليل

5. **User Context Integration** / دمج سياق المستخدم
   - Allows additional information to improve accuracy
   - بيسمح بمعلومات إضافية عشان تحسن الدقة

---

## 🔄 Data Flow / تدفق البيانات {#data-flow}

### Complete User Journey / رحلة المستخدم الكاملة

```
┌─────────────────────────────────────────────────────────────┐
│ 1. USER UPLOADS IMAGE                                       │
│    المستخدم بيفتح صورة                                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. FRONTEND: Image Processing                               │
│    الواجهة الأمامية: معالجة الصورة                          │
│                                                             │
│    - Validate file type & size                              │
│      التحقق من نوع وحجم الملف                               │
│    - Resize to max 1024x1024                                │
│      تصغير لأقصى 1024x1024                                  │
│    - Convert to Base64                                      │
│      تحويل لـ Base64                                        │
│    - Upload to Cloudinary (optional)                        │
│      رفع لـ Cloudinary (اختياري)                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. API REQUEST: POST /api/analyze                          │
│    طلب API: POST /api/analyze                              │
│                                                             │
│    Body: {                                                  │
│      imageBase64: "...",                                    │
│      mimeType: "image/jpeg",                                │
│      imageUrl: "https://...",                               │
│      imagePublicId: "...",                                   │
│      userNotes: "..."                                       │
│    }                                                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. BACKEND: Generate Prompt                                │
│    الخادم: توليد الـ Prompt                                 │
│                                                             │
│    - Load disease classes list                              │
│      تحميل قائمة أنواع الأمراض                              │
│    - Include user notes (if any)                            │
│      إضافة ملاحظات المستخدم (لو موجودة)                   │
│    - Generate structured prompt                             │
│      توليد الـ Prompt المنظم                                │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. AI SERVICE: Call OpenRouter                              │
│    خدمة الذكاء الاصطناعي: استدعاء OpenRouter                │
│                                                             │
│    - Create OpenAI client with OpenRouter base URL          │
│      إنشاء عميل OpenAI مع OpenRouter                       │
│    - Send image + prompt to GPT-4o-mini Vision              │
│      إرسال الصورة + الـ Prompt لـ GPT-4o-mini Vision        │
│    - Wait for JSON response                                 │
│      انتظار رد JSON                                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. AI RESPONSE: Parse JSON                                  │
│    رد الذكاء الاصطناعي: تحليل JSON                         │
│                                                             │
│    - Extract JSON from response                             │
│      استخراج JSON من الرد                                   │
│    - Validate structure                                     │
│      التحقق من الهيكل                                       │
│    - Sanitize data (arrays, objects)                        │
│      تنظيف البيانات (مصفوفات، كائنات)                      │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 7. DATABASE: Save Analysis                                 │
│    قاعدة البيانات: حفظ التحليل                              │
│                                                             │
│    - Connect to MongoDB                                     │
│      الاتصال بـ MongoDB                                    │
│    - Create PlantAnalysis document                          │
│      إنشاء مستند PlantAnalysis                              │
│    - Save with all fields                                   │
│      حفظ بكل الحقول                                         │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 8. RESPONSE: Return to Frontend                            │
│    الرد: إرجاع للواجهة الأمامية                             │
│                                                             │
│    - Return analysis data                                   │
│      إرجاع بيانات التحليل                                   │
│    - Include analysis ID                                    │
│      تضمين معرف التحليل                                     │
│    - Include timestamp                                      │
│      تضمين الطابع الزمني                                    │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 9. FRONTEND: Display Results                                │
│    الواجهة الأمامية: عرض النتائج                            │
│                                                             │
│    - Show disease name & crop type                          │
│      عرض اسم المرض ونوع المحصول                            │
│    - Display confidence & severity                          │
│      عرض الثقة والشدة                                       │
│    - Show symptoms & treatment                              │
│      عرض الأعراض والعلاج                                    │
│    - Render treatment tabs                                  │
│      عرض تبويبات العلاج                                     │
└─────────────────────────────────────────────────────────────┘
```

### Detailed Step-by-Step / خطوات مفصلة

#### Step 1: Image Upload / رفع الصورة

**File:** `app/analyze/page.js`

```javascript
const onDrop = useCallback((acceptedFiles) => {
  const file = acceptedFiles[0];
  
  // Validate file
  if (!isValidImageFile(file)) {
    setError('Please upload a valid image file');
    return;
  }
  
  // Check size (max 10MB)
  if (getFileSizeMB(file) > 10) {
    setError('Image size must be less than 10MB');
    return;
  }
  
  setSelectedImage(file);
  
  // Create preview
  const reader = new FileReader();
  reader.onload = (e) => setImagePreview(e.target.result);
  reader.readAsDataURL(file);
}, []);
```

#### Step 2: Image Processing / معالجة الصورة

**File:** `lib/imageUtils.js`

```javascript
export async function processImageForAI(file, options = {}) {
  const { maxWidth = 1024, maxHeight = 1024, quality = 0.85 } = options;
  
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        // Calculate new dimensions (maintain aspect ratio)
        let { width, height } = img;
        
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        
        // Create canvas and draw resized image
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        
        // Convert to base64
        const mimeType = 'image/jpeg';
        const base64Full = canvas.toDataURL(mimeType, quality);
        const base64 = base64Full.split(',')[1]; // Remove data URL prefix
        
        resolve({ base64, mimeType });
      };
      
      img.src = e.target.result;
    };
    
    reader.readAsDataURL(file);
  });
}
```

**Why resize?** / ليه بنصغر الصورة؟
- Reduces API costs (smaller images = less tokens)
- يقلل تكلفة الـ API (صور أصغر = tokens أقل)
- Faster processing
- معالجة أسرع
- GPT-4o-mini Vision works well with 1024x1024
- GPT-4o-mini Vision شغال كويس مع 1024x1024

#### Step 3: API Call / استدعاء API

**File:** `app/analyze/page.js`

```javascript
const analyzeImage = async () => {
  // Process image
  const { base64, mimeType } = await processImageForAI(selectedImage);
  
  // Upload to Cloudinary (optional storage)
  const cloudinaryResult = await uploadToCloudinary(base64, mimeType);
  
  // Send to analysis API
  const response = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      imageBase64: base64,
      mimeType,
      imageUrl: cloudinaryResult.url,
      imagePublicId: cloudinaryResult.publicId,
      userNotes,
    }),
  });
  
  const data = await response.json();
  setResult(data.data);
};
```

#### Step 4: Backend Processing / معالجة الخادم

**File:** `app/api/analyze/route.js`

```javascript
export async function POST(request) {
  const body = await request.json();
  const { imageBase64, mimeType, imageUrl, imagePublicId, userNotes } = body;
  
  // Analyze with AI
  const analysisResult = await analyzePlantImage(
    imageBase64, 
    mimeType || 'image/jpeg', 
    userNotes || ''
  );
  
  if (!analysisResult.success) {
    return NextResponse.json(
      { success: false, error: analysisResult.error },
      { status: 500 }
    );
  }
  
  const data = analysisResult.data;
  
  // Sanitize data
  const sanitizedTreatment = sanitizeTreatment(data.treatment);
  const sanitizedSymptoms = sanitizeSymptoms(data.symptoms);
  
  // Connect to database
  await dbConnect();
  
  // Save to database
  const plantAnalysis = new PlantAnalysis({
    imageUrl: imageUrl || '',
    imagePublicId: imagePublicId || '',
    userNotes: userNotes || '',
    cropType: String(data.cropType || 'Unknown'),
    disease: String(data.disease || 'Unknown'),
    isHealthy: Boolean(data.isHealthy),
    confidence: Number(data.confidence) || 0,
    severity: ['none', 'mild', 'moderate', 'severe'].includes(data.severity) 
      ? data.severity 
      : 'none',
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
}
```

---

## 🎨 Frontend Components / مكونات الواجهة الأمامية {#frontend-components}

### 1. Landing Page / الصفحة الرئيسية

**File:** `app/page.js`

**Purpose / الغرض:**
- Introduction to the application
- عرض التطبيق
- Key statistics (38 diseases, 14 crops, 92.8% accuracy)
- إحصائيات رئيسية
- Navigation to analyze and history pages
- التنقل لصفحات التحليل والتاريخ

**Features / المميزات:**
- Hero section with CTA buttons
- Features grid
- Supported crops list
- Responsive design

### 2. Analyze Page / صفحة التحليل

**File:** `app/analyze/page.js`

**Purpose / الغرض:**
- Main analysis interface
- واجهة التحليل الرئيسية
- Image upload and processing
- رفع ومعالجة الصور
- Display analysis results
- عرض نتائج التحليل

**Key Features / المميزات الرئيسية:**

#### Image Upload / رفع الصور
- Drag & drop support
- دعم السحب والإفلات
- File validation (type, size)
- التحقق من الملف
- Image preview
- معاينة الصورة

#### User Notes / ملاحظات المستخدم
- Optional text input for additional context
- حقل نص اختياري للسياق الإضافي
- Helps AI make better decisions
- بيساعد الذكاء الاصطناعي يقرر أكتر

#### Results Display / عرض النتائج
- Disease name and crop type
- اسم المرض ونوع المحصول
- Confidence percentage with visual bar
- نسبة الثقة مع شريط مرئي
- Severity assessment
- تقييم الشدة
- Symptoms list
- قائمة الأعراض
- Treatment recommendations (3 tabs):
  - Immediate actions / إجراءات فورية
  - Preventive measures / إجراءات وقائية
  - Product recommendations / توصيات المنتجات

### 3. History Page / صفحة التاريخ

**File:** `app/history/page.js`

**Purpose / الغرض:**
- View past analyses
- عرض التحليلات السابقة
- Filter by crop type
- التصفية حسب نوع المحصول
- Pagination support
- دعم التصفح

**Features / المميزات:**
- Grid layout of analysis cards
- Crop type filter dropdown
- Pagination controls
- Image thumbnails
- Quick view of disease, severity, confidence

---

## 🔌 API Endpoints / نقاط النهاية للـ API {#api-endpoints}

### 1. POST /api/analyze

**Purpose / الغرض:**
Analyze a plant image and return disease detection results.

**Request Body / جسم الطلب:**
```json
{
  "imageBase64": "base64_encoded_image_string",
  "mimeType": "image/jpeg",
  "imageUrl": "https://cloudinary.com/...",
  "imagePublicId": "plant-disease-detector/...",
  "userNotes": "Optional user notes"
}
```

**Response / الرد:**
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
    "modelUsed": "openai/gpt-4o-mini",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

**Error Response / رد الخطأ:**
```json
{
  "success": false,
  "error": "Error message"
}
```

**Status Codes / رموز الحالة:**
- `200` - Success / نجاح
- `400` - Bad request (missing image) / طلب خاطئ
- `500` - Server error / خطأ في الخادم

### 2. GET /api/history

**Purpose / الغرض:**
Retrieve analysis history with pagination and filtering.

**Query Parameters / معاملات الاستعلام:**
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page
- `cropType` (optional) - Filter by crop type

**Example Request / مثال على الطلب:**
```
GET /api/history?page=1&limit=12&cropType=Tomato
```

**Response / الرد:**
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

## 💾 Database Schema / هيكل قاعدة البيانات {#database-schema}

### PlantAnalysis Model / نموذج PlantAnalysis

**File:** `models/PlantAnalysis.js`

```javascript
{
  // Image Information / معلومات الصورة
  imageUrl: String,           // Cloudinary URL
  imagePublicId: String,      // Cloudinary public ID
  
  // User Context / سياق المستخدم
  userNotes: String,          // Optional user notes
  
  // AI Analysis Results / نتائج تحليل الذكاء الاصطناعي
  cropType: String,           // e.g., "Tomato"
  disease: String,            // e.g., "Late Blight"
  isHealthy: Boolean,         // true if healthy
  confidence: Number,         // 0-100
  
  // Severity Assessment / تقييم الشدة
  severity: String,           // "none" | "mild" | "moderate" | "severe"
  severityPercentage: Number, // 0-100
  
  // Symptoms & Details / الأعراض والتفاصيل
  symptoms: Array,            // ["symptom1", "symptom2"]
  affectedAreas: String,      // Description
  
  // Treatment / العلاج
  treatment: {
    immediate: Array,         // Immediate actions
    preventive: Array,         // Preventive measures
    products: Array            // Product recommendations
  },
  
  // Additional Info / معلومات إضافية
  additionalNotes: String,
  rawResponse: Object,        // Full AI response for debugging
  
  // Metadata / البيانات الوصفية
  analysisTime: Number,       // Milliseconds
  modelUsed: String,          // "openai/gpt-4o-mini"
  createdAt: Date,            // Auto-generated
  updatedAt: Date             // Auto-generated
}
```

### Indexes / الفهارس

For efficient queries, we create indexes:

عشان الاستعلامات تكون سريعة، بنعمل indexes:

```javascript
PlantAnalysisSchema.index({ createdAt: -1 });  // Sort by date
PlantAnalysisSchema.index({ cropType: 1 });    // Filter by crop
PlantAnalysisSchema.index({ disease: 1 });      // Filter by disease
```

### MongoDB Connection / اتصال MongoDB

**File:** `lib/mongodb.js`

```javascript
// Connection caching to prevent multiple connections
// تخزين الاتصال عشان منعملش اتصالات كتير

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    return cached.conn;  // Reuse existing connection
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

**Why caching?** / ليه بنستخدم caching؟
- Next.js API routes can be called multiple times
- Next.js API routes ممكن تتنادى أكتر من مرة
- Without caching, we'd create many connections
- من غير caching، هنعمل اتصالات كتير
- This prevents connection exhaustion
- ده بيمنع استنفاد الاتصالات

---

## 🖼️ Image Processing / معالجة الصور {#image-processing}

### Image Processing Pipeline / خط معالجة الصور

```
Original Image
الصورة الأصلية
    │
    ▼
1. File Validation
   التحقق من الملف
    │
    ├─► Check file type (JPEG, PNG, WebP)
    │   التحقق من نوع الملف
    │
    └─► Check file size (< 10MB)
        التحقق من حجم الملف
    │
    ▼
2. Load into Image Object
   تحميل في كائن Image
    │
    ▼
3. Calculate Dimensions
   حساب الأبعاد
    │
    ├─► If width > 1024 or height > 1024
    │   لو العرض أو الطول أكبر من 1024
    │   │
    │   └─► Calculate ratio to fit 1024x1024
    │       حساب النسبة عشان تتناسب مع 1024x1024
    │
    └─► Maintain aspect ratio
        الحفاظ على نسبة العرض للطول
    │
    ▼
4. Draw on Canvas
   الرسم على Canvas
    │
    ├─► Create canvas element
    │   إنشاء عنصر canvas
    │
    ├─► Set dimensions
    │   تحديد الأبعاد
    │
    └─► Draw resized image
        رسم الصورة المصغرة
    │
    ▼
5. Convert to Base64
   التحويل لـ Base64
    │
    ├─► Use canvas.toDataURL()
    │   استخدام canvas.toDataURL()
    │
    ├─► Quality: 0.85 (85%)
    │   الجودة: 0.85 (85%)
    │
    └─► Remove data URL prefix
        إزالة بادئة data URL
    │
    ▼
6. Upload to Cloudinary (Optional)
   الرفع لـ Cloudinary (اختياري)
    │
    ├─► Create FormData
    │   إنشاء FormData
    │
    ├─► Send to Cloudinary API
    │   الإرسال لـ Cloudinary API
    │
    └─► Get URL and public ID
        الحصول على URL و public ID
    │
    ▼
7. Send to Analysis API
   الإرسال لـ API التحليل
```

### Functions / الدوال

**File:** `lib/imageUtils.js`

#### `processImageForAI(file, options)`

Processes an image file for AI analysis.

```javascript
const { base64, mimeType } = await processImageForAI(file, {
  maxWidth: 1024,
  maxHeight: 1024,
  quality: 0.85
});
```

**Parameters / المعاملات:**
- `file` - File object from input
- `options.maxWidth` - Maximum width (default: 1024)
- `options.maxHeight` - Maximum height (default: 1024)
- `options.quality` - JPEG quality 0-1 (default: 0.85)

**Returns / الإرجاع:**
- `{ base64: string, mimeType: string }`

#### `uploadToCloudinary(base64, mimeType)`

Uploads image to Cloudinary for storage.

```javascript
const { url, publicId } = await uploadToCloudinary(base64, 'image/jpeg');
```

**Returns / الإرجاع:**
- `{ url: string, publicId: string }`
- Returns empty strings if Cloudinary not configured
- بيرجع strings فاضية لو Cloudinary مش متكون

#### `isValidImageFile(file)`

Validates that file is a supported image type.

```javascript
if (!isValidImageFile(file)) {
  // Show error
}
```

**Supported Types / الأنواع المدعومة:**
- `image/jpeg`
- `image/png`
- `image/webp`
- `image/jpg`

#### `getFileSizeMB(file)`

Gets file size in megabytes.

```javascript
const sizeMB = getFileSizeMB(file);
if (sizeMB > 10) {
  // File too large
}
```

---

## 🔐 Environment Variables / المتغيرات البيئية {#environment-variables}

### Required Variables / المتغيرات المطلوبة

Create a `.env.local` file in the project root:

اعمل ملف `.env.local` في جذر المشروع:

```bash
# MongoDB Connection String
# سلسلة اتصال MongoDB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database?retryWrites=true&w=majority

# OpenRouter API Key (for AI analysis)
# مفتاح API لـ OpenRouter (للتحليل بالذكاء الاصطناعي)
OPENROUTER_API_KEY=sk-or-v1-your-api-key-here

# Cloudinary Configuration (for image storage)
# إعدادات Cloudinary (لتخزين الصور)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your-upload-preset
```

### Variable Descriptions / وصف المتغيرات

#### `MONGODB_URI`
- **Purpose / الغرض:** MongoDB connection string
- **Format / الشكل:** `mongodb+srv://user:pass@cluster.mongodb.net/db?options`
- **Required / مطلوب:** Yes / نعم
- **Used in / مستخدم في:** `lib/mongodb.js`

#### `OPENROUTER_API_KEY`
- **Purpose / الغرض:** API key for OpenRouter service
- **Format / الشكل:** `sk-or-v1-...`
- **Required / مطلوب:** Yes / نعم
- **Used in / مستخدم في:** `lib/aiService.js`
- **How to get / إزاي تحصل عليه:**
  1. Sign up at https://openrouter.ai
  2. Go to Keys section
  3. Create new key
  4. Copy the key

#### `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- **Purpose / الغرض:** Cloudinary cloud name
- **Required / مطلوب:** No (optional) / لا (اختياري)
- **Used in / مستخدم في:** `lib/imageUtils.js`
- **Note / ملاحظة:** `NEXT_PUBLIC_` prefix makes it available in browser
- البادئة `NEXT_PUBLIC_` بتخليه متاح في المتصفح

#### `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
- **Purpose / الغرض:** Cloudinary upload preset name
- **Required / مطلوب:** No (optional) / لا (اختياري)
- **Used in / مستخدم في:** `lib/imageUtils.js`

### Environment Setup / إعداد البيئة

1. **Development / التطوير:**
   - Create `.env.local` file
   - Add all required variables
   - Restart dev server

2. **Production / الإنتاج (Vercel):**
   - Go to Vercel project settings
   - Navigate to Environment Variables
   - Add each variable
   - Redeploy

---

## 🛠️ Technical Stack / التقنيات المستخدمة {#technical-stack}

### Frontend / الواجهة الأمامية

- **Next.js 14** - React framework with App Router
- **React 18** - UI library
- **React Dropzone** - File upload component
- **CSS Modules** - Styling

### Backend / الخادم

- **Next.js API Routes** - Serverless API endpoints
- **MongoDB** - Database (via Mongoose)
- **OpenRouter** - AI model gateway
- **Cloudinary** - Image storage (optional)

### AI / الذكاء الاصطناعي

- **OpenRouter** - API gateway
- **GPT-4o-mini Vision** - Vision model for image analysis
- **Temperature: 0.3** - Lower temperature for consistent results

### Development Tools / أدوات التطوير

- **Node.js** - Runtime
- **npm** - Package manager
- **ESLint** - Code linting

---

## 🔧 Key Technical Decisions / القرارات التقنية الرئيسية

### 1. Why OpenRouter? / ليه OpenRouter؟

- **Unified API** - Access multiple AI models through one API
- **Cost Effective** - Often cheaper than direct OpenAI
- **Easy Switching** - Can switch models easily
- **Reliable** - Good uptime and support

### 2. Why GPT-4o-mini Vision? / ليه GPT-4o-mini Vision؟

- **Good Balance** - Good accuracy at lower cost
- **Fast** - Faster than GPT-4 Vision
- **Vision Capable** - Can analyze images
- **JSON Output** - Can be prompted for structured output

### 3. Why MongoDB? / ليه MongoDB？

- **Flexible Schema** - Easy to store varied AI responses
- **NoSQL** - Good for document-based data
- **Easy Integration** - Works well with Next.js
- **Free Tier** - MongoDB Atlas has free tier

### 4. Why Cloudinary? / ليه Cloudinary؟

- **Image Optimization** - Automatic optimization
- **CDN** - Fast image delivery
- **Free Tier** - Generous free tier
- **Easy Integration** - Simple API

### 5. Why Base64? / ليه Base64؟

- **Direct API Support** - OpenRouter accepts base64 images
- **No Temporary Storage** - Don't need to store files
- **Simple** - Easy to send in JSON
- **Standard** - Common format for image APIs

---

## 📊 Performance Considerations / اعتبارات الأداء

### Image Optimization / تحسين الصور

- **Resize to 1024x1024** - Reduces API costs and processing time
- **Quality 0.85** - Good balance between quality and size
- **JPEG Format** - Smaller than PNG for photos

### Database Optimization / تحسين قاعدة البيانات

- **Indexes** - Created on frequently queried fields
- **Connection Caching** - Reuse MongoDB connections
- **Pagination** - Limit results per page

### API Optimization / تحسين API

- **Max Duration** - Set to 60 seconds for AI analysis
- **Error Handling** - Proper error messages
- **Data Sanitization** - Clean data before saving

---

## 🐛 Error Handling / معالجة الأخطاء

### Frontend Errors / أخطاء الواجهة الأمامية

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

### Backend Errors / أخطاء الخادم

```javascript
try {
  // ... processing ...
} catch (error) {
  console.error('Analysis API error:', error);
  return NextResponse.json(
    { success: false, error: error.message || 'Internal server error' },
    { status: 500 }
  );
}
```

### AI Response Parsing / تحليل رد الذكاء الاصطناعي

```javascript
// Try to extract JSON from response
const jsonMatch = content.match(/\{[\s\S]*\}/);
if (jsonMatch) {
  analysisResult = JSON.parse(jsonMatch[0]);
} else {
  throw new Error('No JSON found in response');
}
```

---

## 🚀 Deployment / النشر

### Vercel Deployment / النشر على Vercel

1. **Connect Repository** - Link GitHub repo to Vercel
2. **Configure Environment Variables** - Add all required vars
3. **Deploy** - Vercel auto-deploys on push to main
4. **Monitor** - Check deployment logs

### Environment Variables in Vercel / المتغيرات البيئية في Vercel

- Go to Project Settings → Environment Variables
- Add each variable
- Select environment (Production, Preview, Development)
- Redeploy after adding variables

---

## 📝 Conclusion / الخلاصة

This application demonstrates a complete AI-powered plant disease detection system using:

التطبيق ده بيوضح نظام كامل لكشف أمراض النباتات بالذكاء الاصطناعي باستخدام:

- **Modern Web Stack** - Next.js, React, MongoDB
- **AI Integration** - OpenRouter + GPT-4o-mini Vision
- **Image Processing** - Client-side optimization
- **Data Persistence** - MongoDB for history
- **User Experience** - Intuitive interface with detailed results

### Key Takeaways / النقاط الرئيسية

1. **Prompt Engineering Matters** - Well-structured prompts = better results
   هندسة الـ Prompts مهمة - الـ Prompts المنظمة = نتائج أفضل

2. **Image Optimization** - Resize before sending to reduce costs
   تحسين الصور - تصغير قبل الإرسال عشان نقلل التكلفة

3. **Error Handling** - Always handle errors gracefully
   معالجة الأخطاء - دايماً تعامل مع الأخطاء بطريقة مناسبة

4. **Data Sanitization** - Clean AI responses before saving
   تنظيف البيانات - نظف ردود الذكاء الاصطناعي قبل الحفظ

5. **User Context** - Allow users to provide additional info
   سياق المستخدم - اسمح للمستخدمين يدوا معلومات إضافية

---

## 📚 Additional Resources / موارد إضافية

- **PlantVillage Dataset:** https://www.kaggle.com/datasets/abdallahalidev/plantvillage-dataset
- **OpenRouter Docs:** https://openrouter.ai/docs
- **Next.js Docs:** https://nextjs.org/docs
- **MongoDB Atlas:** https://www.mongodb.com/cloud/atlas
- **Cloudinary Docs:** https://cloudinary.com/documentation

---

**Document Version / إصدار المستند:** 1.0  
**Last Updated / آخر تحديث:** 2024  
**Author / المؤلف:** Plant Disease Detector Team
