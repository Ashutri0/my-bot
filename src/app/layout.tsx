import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeContext';

export const metadata: Metadata = {
  title: 'Jaggu-Dada | AI Portfolio Assistant – Ashutosh Tripathi',
  description:
    'Meet Jaggu-Dada, the intelligent AI portfolio assistant for Ashutosh Tripathi — a Frontend Developer specialising in React, Next.js, and AI-powered interfaces.',
  keywords: [
    'Ashutosh Tripathi',
    'Frontend Developer',
    'AI Portfolio',
    'React Developer',
    'Next.js',
    'Portfolio Assistant',
  ],
  openGraph: {
    title: 'Jaggu-Dada | AI Portfolio Assistant',
    description: "Ashutosh Tripathi's professional AI portfolio assistant.",
    type: 'website',
  },
};

interface RootLayoutProps {
  readonly children: React.ReactNode;
}

export default function RootLayout(props: Readonly<RootLayoutProps>) {
  const { children } = props;
  
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
