import './globals.css';

export const metadata = {
  title: 'Plant Disease Detector - AI-Powered Plant Health Analysis',
  description: 'Detect plant diseases instantly using AI. Upload a leaf image and get accurate disease identification, severity assessment, and treatment recommendations. Based on PlantVillage dataset with 38 disease classes.',
  keywords: 'plant disease detection, leaf disease, plant health, AI analysis, PlantVillage, agriculture, farming',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
