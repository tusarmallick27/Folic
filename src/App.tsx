import React from 'react';
import { MotionConfig } from 'motion/react';
import { Navbar } from './components/layout/Navbar';
import { HeroFoundation } from './components/sections/HeroFoundation';
import { IntelligencePanel } from './components/sections/IntelligencePanel';
import { CapabilityCardsSection } from './components/sections/CapabilityCardsSection';
import { HowItWorksSection } from './components/sections/HowItWorksSection';
import { WorkspaceSection } from './components/workspace/WorkspaceSection';
import { UseCasesSection } from './components/sections/UseCasesSection';
import { WhyFolicSection } from './components/sections/WhyFolicSection';
import { ArchitectureBlueprint } from './components/sections/ArchitectureBlueprint';
import { FinalCtaSection } from './components/sections/FinalCtaSection';
import { Footer } from './components/layout/Footer';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#242722]">
        <Navbar />
        <main className="flex-1">
          <HeroFoundation />
          <IntelligencePanel />
          <CapabilityCardsSection />
          <HowItWorksSection />
          <WorkspaceSection />
          <UseCasesSection />
          <WhyFolicSection />
          <ArchitectureBlueprint />
          <FinalCtaSection />
        </main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
