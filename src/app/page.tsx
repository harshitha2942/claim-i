import React from 'react';
import { LandingHero } from '@/components/landing/LandingHero';
import { HowItWorks } from '@/components/landing/HowItWorks';
import { FeaturesSection } from '@/components/landing/FeaturesSection';
import { AiCapabilities } from '@/components/landing/AiCapabilities';
import { RolesSection } from '@/components/landing/RolesSection';
import { SecuritySection } from '@/components/landing/SecuritySection';

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <LandingHero />
      <HowItWorks />
      <FeaturesSection />
      <AiCapabilities />
      <RolesSection />
      <SecuritySection />
    </div>
  );
}

