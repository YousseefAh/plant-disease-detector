// PlantVillage Dataset - 38 Disease Classes
// This configuration is based on the Kaggle PlantVillage dataset

export const PLANT_DISEASES = {
  // Apple (4 classes)
  'Apple___Apple_scab': {
    crop: 'Apple',
    disease: 'Apple Scab',
    scientificName: 'Venturia inaequalis',
    isHealthy: false,
  },
  'Apple___Black_rot': {
    crop: 'Apple',
    disease: 'Black Rot',
    scientificName: 'Botryosphaeria obtusa',
    isHealthy: false,
  },
  'Apple___Cedar_apple_rust': {
    crop: 'Apple',
    disease: 'Cedar Apple Rust',
    scientificName: 'Gymnosporangium juniperi-virginianae',
    isHealthy: false,
  },
  'Apple___healthy': {
    crop: 'Apple',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Blueberry (1 class)
  'Blueberry___healthy': {
    crop: 'Blueberry',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Cherry (2 classes)
  'Cherry_(including_sour)___Powdery_mildew': {
    crop: 'Cherry',
    disease: 'Powdery Mildew',
    scientificName: 'Podosphaera clandestina',
    isHealthy: false,
  },
  'Cherry_(including_sour)___healthy': {
    crop: 'Cherry',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Corn/Maize (4 classes)
  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot': {
    crop: 'Corn (Maize)',
    disease: 'Cercospora Leaf Spot / Gray Leaf Spot',
    scientificName: 'Cercospora zeae-maydis',
    isHealthy: false,
  },
  'Corn_(maize)___Common_rust_': {
    crop: 'Corn (Maize)',
    disease: 'Common Rust',
    scientificName: 'Puccinia sorghi',
    isHealthy: false,
  },
  'Corn_(maize)___Northern_Leaf_Blight': {
    crop: 'Corn (Maize)',
    disease: 'Northern Leaf Blight',
    scientificName: 'Exserohilum turcicum',
    isHealthy: false,
  },
  'Corn_(maize)___healthy': {
    crop: 'Corn (Maize)',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Grape (4 classes)
  'Grape___Black_rot': {
    crop: 'Grape',
    disease: 'Black Rot',
    scientificName: 'Guignardia bidwellii',
    isHealthy: false,
  },
  'Grape___Esca_(Black_Measles)': {
    crop: 'Grape',
    disease: 'Esca (Black Measles)',
    scientificName: 'Phaeomoniella chlamydospora',
    isHealthy: false,
  },
  'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)': {
    crop: 'Grape',
    disease: 'Leaf Blight (Isariopsis Leaf Spot)',
    scientificName: 'Pseudocercospora vitis',
    isHealthy: false,
  },
  'Grape___healthy': {
    crop: 'Grape',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Orange (1 class)
  'Orange___Haunglongbing_(Citrus_greening)': {
    crop: 'Orange',
    disease: 'Huanglongbing (Citrus Greening)',
    scientificName: 'Candidatus Liberibacter',
    isHealthy: false,
  },

  // Peach (2 classes)
  'Peach___Bacterial_spot': {
    crop: 'Peach',
    disease: 'Bacterial Spot',
    scientificName: 'Xanthomonas campestris pv. pruni',
    isHealthy: false,
  },
  'Peach___healthy': {
    crop: 'Peach',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Pepper Bell (2 classes)
  'Pepper,_bell___Bacterial_spot': {
    crop: 'Bell Pepper',
    disease: 'Bacterial Spot',
    scientificName: 'Xanthomonas campestris pv. vesicatoria',
    isHealthy: false,
  },
  'Pepper,_bell___healthy': {
    crop: 'Bell Pepper',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Potato (3 classes)
  'Potato___Early_blight': {
    crop: 'Potato',
    disease: 'Early Blight',
    scientificName: 'Alternaria solani',
    isHealthy: false,
  },
  'Potato___Late_blight': {
    crop: 'Potato',
    disease: 'Late Blight',
    scientificName: 'Phytophthora infestans',
    isHealthy: false,
  },
  'Potato___healthy': {
    crop: 'Potato',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Raspberry (1 class)
  'Raspberry___healthy': {
    crop: 'Raspberry',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Soybean (1 class)
  'Soybean___healthy': {
    crop: 'Soybean',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Squash (1 class)
  'Squash___Powdery_mildew': {
    crop: 'Squash',
    disease: 'Powdery Mildew',
    scientificName: 'Erysiphe cichoracearum',
    isHealthy: false,
  },

  // Strawberry (2 classes)
  'Strawberry___Leaf_scorch': {
    crop: 'Strawberry',
    disease: 'Leaf Scorch',
    scientificName: 'Diplocarpon earlianum',
    isHealthy: false,
  },
  'Strawberry___healthy': {
    crop: 'Strawberry',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },

  // Tomato (10 classes)
  'Tomato___Bacterial_spot': {
    crop: 'Tomato',
    disease: 'Bacterial Spot',
    scientificName: 'Xanthomonas campestris pv. vesicatoria',
    isHealthy: false,
  },
  'Tomato___Early_blight': {
    crop: 'Tomato',
    disease: 'Early Blight',
    scientificName: 'Alternaria solani',
    isHealthy: false,
  },
  'Tomato___Late_blight': {
    crop: 'Tomato',
    disease: 'Late Blight',
    scientificName: 'Phytophthora infestans',
    isHealthy: false,
  },
  'Tomato___Leaf_Mold': {
    crop: 'Tomato',
    disease: 'Leaf Mold',
    scientificName: 'Passalora fulva',
    isHealthy: false,
  },
  'Tomato___Septoria_leaf_spot': {
    crop: 'Tomato',
    disease: 'Septoria Leaf Spot',
    scientificName: 'Septoria lycopersici',
    isHealthy: false,
  },
  'Tomato___Spider_mites Two-spotted_spider_mite': {
    crop: 'Tomato',
    disease: 'Spider Mites (Two-spotted Spider Mite)',
    scientificName: 'Tetranychus urticae',
    isHealthy: false,
  },
  'Tomato___Target_Spot': {
    crop: 'Tomato',
    disease: 'Target Spot',
    scientificName: 'Corynespora cassiicola',
    isHealthy: false,
  },
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus': {
    crop: 'Tomato',
    disease: 'Yellow Leaf Curl Virus',
    scientificName: 'TYLCV',
    isHealthy: false,
  },
  'Tomato___Tomato_mosaic_virus': {
    crop: 'Tomato',
    disease: 'Mosaic Virus',
    scientificName: 'ToMV',
    isHealthy: false,
  },
  'Tomato___healthy': {
    crop: 'Tomato',
    disease: 'Healthy',
    scientificName: null,
    isHealthy: true,
  },
};

// Get list of all disease classes for analysis prompt
export const DISEASE_CLASSES_LIST = Object.keys(PLANT_DISEASES).map(key => {
  const info = PLANT_DISEASES[key];
  return `${info.crop} - ${info.disease}${info.scientificName ? ` (${info.scientificName})` : ''}`;
}).join('\n');

// Get unique crop types
export const CROP_TYPES = [...new Set(Object.values(PLANT_DISEASES).map(d => d.crop))];

// Get diseases by crop
export function getDiseasesByCrop(crop) {
  return Object.entries(PLANT_DISEASES)
    .filter(([_, info]) => info.crop === crop)
    .map(([key, info]) => ({ key, ...info }));
}

// Count statistics
export const DATASET_STATS = {
  totalClasses: 38,
  totalImages: 54303,
  cropTypes: 14,
  healthyClasses: Object.values(PLANT_DISEASES).filter(d => d.isHealthy).length,
  diseaseClasses: Object.values(PLANT_DISEASES).filter(d => !d.isHealthy).length,
};
