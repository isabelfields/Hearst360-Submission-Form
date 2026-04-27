import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Hearst360 Submission Portal',
  description: 'Submit your story for the Hearst360 Annual Report',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
