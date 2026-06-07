import type {Metadata} from 'next';
import { Space_Grotesk, JetBrains_Mono, Playfair_Display } from 'next/font/google';
import './globals.css'; // Global styles

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Rajasthan Mandi Intelligence | Research Portal',
  description: 'Regional commodity price dispersion, seasonality analysis, and market co-movements across Jaipur, Jodhpur, Kota, and Alwar grain markets.',
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} ${playfairDisplay.variable}`}>
      <body suppressHydrationWarning className="bg-[#050505] text-[#e0e0e0] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
