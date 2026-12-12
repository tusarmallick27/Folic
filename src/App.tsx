import React from 'react';
import { Navbar } from './components/layout/Navbar';
import { HeroFoundation } from './components/sections/HeroFoundation';
import { ArchitectureBlueprint } from './components/sections/ArchitectureBlueprint';
import { Footer } from './components/layout/Footer';

export default function App() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F0E6] text-[#242722]">
      <Navbar />
      <main className="flex-1">
        <HeroFoundation />
        <ArchitectureBlueprint />
      </main>
      <Footer />
    </div>
  );
}
