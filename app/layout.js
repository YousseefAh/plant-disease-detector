import './globals.css';

export const metadata = {
  title: 'Plant Disease Detector - Plant Health Analysis',
  description: 'Detect plant diseases instantly. Upload a leaf image and get accurate disease identification, severity assessment, and treatment recommendations. Based on PlantVillage dataset with 38 disease classes.',
  keywords: 'plant disease detection, leaf disease, plant health, PlantVillage, agriculture, farming',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              if ('serviceWorker' in navigator) {
                navigator.serviceWorker.getRegistrations().then(function(registrations) {
                  for (let registration of registrations) {
                    registration.unregister();
                  }
                });
              }
              if ('caches' in window) {
                caches.keys().then(function(names) {
                  for (let name of names) caches.delete(name);
                });
              }
            `,
          }}
        />
      </body>
    </html>
  );
}
