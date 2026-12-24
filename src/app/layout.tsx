import type { Metadata } from 'next';
import { Inter, JetBrains_Mono, Space_Grotesk } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const space = Space_Grotesk({ subsets: ['latin'], variable: '--font-space' });
const mono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono' });

export const metadata: Metadata = {
  title: 'Faridpur Tri-Model Architectural Studio (v11.0) · V1 Monsoon Wave, V2 Faridpur Pavilion & V3 Courtyard Verdant C-Frame',
  description:
    'Interactive PBR 3D studio, White CAD blueprints (A-101–A-106, ft / m), photorealistic renders, Dag 3727 soil-calibrated foundation & BNBC Zone 2 engineering comparing V1 (Monsoon Wave), V2 (The Faridpur Pavilion) and V3 (West-Spine Courtyard Gallery Verdant C-Frame Villa).',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${space.variable} ${mono.variable}`}>
      <body className="min-h-screen bg-[#090b10] font-sans text-slate-100 antialiased selection:bg-amber-500/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
