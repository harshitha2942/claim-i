import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { ClaimsProvider } from '@/context/ClaimsContext';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { QuickRoleSwitcher } from '@/components/common/QuickRoleSwitcher';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'ClaimSense AI - Healthcare Insurance Claim Assessment & Verification',
  description: 'AI-Powered Healthcare Insurance Claim Assessment and Verification Platform connecting Patients, Hospitals and Insurance Companies.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex flex-col min-h-screen">
        <AuthProvider>
          <ClaimsProvider>
            <QuickRoleSwitcher />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </ClaimsProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

