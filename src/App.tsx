import React from 'react';
import { MotionConfig } from 'motion/react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { NavAuthModal } from './components/layout/NavAuthModal';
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

function AppShell() {
  const { currentRoute } = useAuth();
  const isDashboardView = currentRoute === '/dashboard';

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#242722]">
      <Navbar />
      <main className="flex-1 flex flex-col">
        {isDashboardView ? (
          <WorkspaceSection isDedicatedDashboard />
        ) : (
          <>
            <HeroFoundation />
            <IntelligencePanel />
            <CapabilityCardsSection />
            <HowItWorksSection />
            <WorkspaceSection />
            <UseCasesSection />
            <WhyFolicSection />
            <ArchitectureBlueprint />
            <FinalCtaSection />
          </>
        )}
      </main>
      <Footer />
      <NavAuthModal />
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </MotionConfig>
  );
}
